// =====================================================
// EJEMPLO DE IMPLEMENTACIÓN EN NODE.JS
// Archivo: metodopago_controller.js
// =====================================================

const crypto = require('crypto');
const mysql = require('mysql2/promise');

// Clave de encriptación (debe estar en variables de entorno)
const ENCRYPTION_KEY = process.env.CVV_ENCRYPTION_KEY || 'tu_clave_secreta_muy_segura_32_caracteres';

class MetodoPagoController {
    
    // Función para encriptar CVV
    static encryptCVV(cvv) {
        const algorithm = 'aes-256-cbc';
        const key = crypto.scryptSync(ENCRYPTION_KEY, 'salt', 32);
        const iv = crypto.randomBytes(16);
        
        const cipher = crypto.createCipher(algorithm, key);
        let encrypted = cipher.update(cvv, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        
        return iv.toString('hex') + ':' + encrypted;
    }
    
    // Función para desencriptar CVV
    static decryptCVV(encryptedCVV) {
        const algorithm = 'aes-256-cbc';
        const key = crypto.scryptSync(ENCRYPTION_KEY, 'salt', 32);
        
        const textParts = encryptedCVV.split(':');
        const iv = Buffer.from(textParts.shift(), 'hex');
        const encryptedText = textParts.join(':');
        
        const decipher = crypto.createDecipher(algorithm, key);
        let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        
        return decrypted;
    }
    
    // Crear nuevo método de pago
    static async crearMetodoPago(req, res) {
        const { 
            idcliente, 
            numerotarjeta, 
            fechavencimiento, 
            titular, 
            banco, 
            nombre_tarjeta, 
            cvv, 
            estilo_tarjeta 
        } = req.body;
        
        try {
            // Validaciones
            if (!['Mastercard', 'Visa'].includes(banco)) {
                return res.status(400).json({ 
                    error: 'Banco debe ser Mastercard o Visa' 
                });
            }
            
            if (!['clasico', 'neon', 'minimalista', 'degradado'].includes(estilo_tarjeta)) {
                return res.status(400).json({ 
                    error: 'Estilo de tarjeta inválido' 
                });
            }
            
            // Validar que el primer dígito coincida con el tipo de tarjeta
            const primerDigito = numerotarjeta.replace(/\s/g, '')[0];
            if (banco === 'Visa' && primerDigito !== '4') {
                return res.status(400).json({ 
                    error: 'Las tarjetas Visa deben comenzar con 4' 
                });
            }
            if (banco === 'Mastercard' && primerDigito !== '5') {
                return res.status(400).json({ 
                    error: 'Las tarjetas Mastercard deben comenzar con 5' 
                });
            }
            
            // Encriptar CVV
            const cvvEncriptado = this.encryptCVV(cvv);
            
            const connection = await mysql.createConnection({
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                database: process.env.DB_NAME
            });
            
            const query = `
                INSERT INTO metodopago (
                    idcliente, 
                    numerotarjeta, 
                    fechavencimiento, 
                    titular, 
                    banco, 
                    nombre_tarjeta, 
                    cvv, 
                    estilo_tarjeta
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            const [result] = await connection.execute(query, [
                idcliente,
                numerotarjeta,
                fechavencimiento,
                titular,
                banco,
                nombre_tarjeta || 'Mi Tarjeta',
                cvvEncriptado,
                estilo_tarjeta || 'clasico'
            ]);
            
            await connection.end();
            
            res.status(201).json({
                message: 'Método de pago creado exitosamente',
                id: result.insertId
            });
            
        } catch (error) {
            console.error('Error creando método de pago:', error);
            res.status(500).json({ 
                error: 'Error interno del servidor' 
            });
        }
    }
    
    // Obtener métodos de pago de un cliente
    static async obtenerMetodosPago(req, res) {
        const { idcliente } = req.params;
        
        try {
            const connection = await mysql.createConnection({
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                database: process.env.DB_NAME
            });
            
            const query = `
                SELECT 
                    idmetodo,
                    nombre_tarjeta,
                    CONCAT(
                        LEFT(numerotarjeta, 4), 
                        ' **** **** ', 
                        RIGHT(numerotarjeta, 4)
                    ) AS numero_enmascarado,
                    titular,
                    banco,
                    estilo_tarjeta,
                    fechavencimiento
                FROM metodopago 
                WHERE idcliente = ?
                ORDER BY idmetodo DESC
            `;
            
            const [rows] = await connection.execute(query, [idcliente]);
            await connection.end();
            
            res.json(rows);
            
        } catch (error) {
            console.error('Error obteniendo métodos de pago:', error);
            res.status(500).json({ 
                error: 'Error interno del servidor' 
            });
        }
    }
    
    // Actualizar método de pago
    static async actualizarMetodoPago(req, res) {
        const { idmetodo } = req.params;
        const { 
            nombre_tarjeta, 
            estilo_tarjeta,
            cvv // Solo si se quiere actualizar
        } = req.body;
        
        try {
            const connection = await mysql.createConnection({
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                database: process.env.DB_NAME
            });
            
            let query = `
                UPDATE metodopago 
                SET nombre_tarjeta = ?, estilo_tarjeta = ?
            `;
            let params = [nombre_tarjeta, estilo_tarjeta];
            
            // Si se proporciona CVV, actualizarlo también
            if (cvv) {
                const cvvEncriptado = this.encryptCVV(cvv);
                query += `, cvv = ?`;
                params.push(cvvEncriptado);
            }
            
            query += ` WHERE idmetodo = ?`;
            params.push(idmetodo);
            
            const [result] = await connection.execute(query, params);
            await connection.end();
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ 
                    error: 'Método de pago no encontrado' 
                });
            }
            
            res.json({
                message: 'Método de pago actualizado exitosamente'
            });
            
        } catch (error) {
            console.error('Error actualizando método de pago:', error);
            res.status(500).json({ 
                error: 'Error interno del servidor' 
            });
        }
    }
    
    // Eliminar método de pago
    static async eliminarMetodoPago(req, res) {
        const { idmetodo } = req.params;
        
        try {
            const connection = await mysql.createConnection({
                host: process.env.DB_HOST,
                user: process.env.DB_USER,
                password: process.env.DB_PASSWORD,
                database: process.env.DB_NAME
            });
            
            const query = `DELETE FROM metodopago WHERE idmetodo = ?`;
            const [result] = await connection.execute(query, [idmetodo]);
            await connection.end();
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ 
                    error: 'Método de pago no encontrado' 
                });
            }
            
            res.json({
                message: 'Método de pago eliminado exitosamente'
            });
            
        } catch (error) {
            console.error('Error eliminando método de pago:', error);
            res.status(500).json({ 
                error: 'Error interno del servidor' 
            });
        }
    }
}

module.exports = MetodoPagoController;

// =====================================================
// EJEMPLO DE RUTAS (routes/metodopago.js)
// =====================================================
/*
const express = require('express');
const router = express.Router();
const MetodoPagoController = require('../controllers/metodopago_controller');

// Crear método de pago
router.post('/', MetodoPagoController.crearMetodoPago);

// Obtener métodos de pago de un cliente
router.get('/cliente/:idcliente', MetodoPagoController.obtenerMetodosPago);

// Actualizar método de pago
router.put('/:idmetodo', MetodoPagoController.actualizarMetodoPago);

// Eliminar método de pago
router.delete('/:idmetodo', MetodoPagoController.eliminarMetodoPago);

module.exports = router;
*/