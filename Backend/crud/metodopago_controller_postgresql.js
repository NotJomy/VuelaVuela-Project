// =====================================================
// EJEMPLO DE IMPLEMENTACIÓN EN NODE.JS para PostgreSQL
// Archivo: metodopago_controller_postgresql.js
// =====================================================

const crypto = require('crypto');
const { Pool } = require('pg'); // Para PostgreSQL

// Configuración de la base de datos PostgreSQL
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});

// Clave de encriptación (debe estar en variables de entorno)
const ENCRYPTION_KEY = process.env.CVV_ENCRYPTION_KEY || 'tu_clave_secreta_muy_segura_32_caracteres';

class MetodoPagoController {
    
    // Función para encriptar CVV usando Node.js crypto (compatible con pgcrypto)
    static encryptCVV(cvv) {
        const algorithm = 'aes-256-cbc';
        const key = crypto.scryptSync(ENCRYPTION_KEY, 'salt', 32);
        const iv = crypto.randomBytes(16);
        
        const cipher = crypto.createCipher(algorithm, key);
        let encrypted = cipher.update(cvv, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        
        return Buffer.from(iv.toString('hex') + ':' + encrypted).toString('base64');
    }
    
    // Función para desencriptar CVV
    static decryptCVV(encryptedCVV) {
        try {
            const algorithm = 'aes-256-cbc';
            const key = crypto.scryptSync(ENCRYPTION_KEY, 'salt', 32);
            
            const decodedData = Buffer.from(encryptedCVV, 'base64').toString('utf8');
            const textParts = decodedData.split(':');
            const iv = Buffer.from(textParts.shift(), 'hex');
            const encryptedText = textParts.join(':');
            
            const decipher = crypto.createDecipher(algorithm, key);
            let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            
            return decrypted;
        } catch (error) {
            console.error('Error desencriptando CVV:', error);
            return null;
        }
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
        
        const client = await pool.connect();
        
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
            
            // Usar la función de encriptación de PostgreSQL o Node.js
            // Opción 1: Usar función de PostgreSQL (recomendado)
            const queryWithPGEncrypt = `
                INSERT INTO metodopago (
                    idcliente, 
                    numerotarjeta, 
                    fechavencimiento, 
                    titular, 
                    banco, 
                    nombre_tarjeta, 
                    cvv, 
                    estilo_tarjeta
                ) VALUES ($1, $2, $3, $4, $5::banco_enum, $6, encrypt_cvv($7, $8), $9::estilo_tarjeta_enum)
                RETURNING idmetodo
            `;
            
            const result = await client.query(queryWithPGEncrypt, [
                idcliente,
                numerotarjeta,
                fechavencimiento,
                titular,
                banco,
                nombre_tarjeta || 'Mi Tarjeta',
                cvv,
                ENCRYPTION_KEY,
                estilo_tarjeta || 'clasico'
            ]);
            
            res.status(201).json({
                message: 'Método de pago creado exitosamente',
                id: result.rows[0].idmetodo
            });
            
        } catch (error) {
            console.error('Error creando método de pago:', error);
            
            // Manejar errores específicos de PostgreSQL
            if (error.code === '23505') { // Duplicate key
                res.status(409).json({ 
                    error: 'Ya existe una tarjeta con este número' 
                });
            } else if (error.message.includes('Las tarjetas')) {
                res.status(400).json({ 
                    error: error.message 
                });
            } else {
                res.status(500).json({ 
                    error: 'Error interno del servidor' 
                });
            }
        } finally {
            client.release();
        }
    }
    
    // Obtener métodos de pago de un cliente usando la función auxiliar
    static async obtenerMetodosPago(req, res) {
        const { idcliente } = req.params;
        
        const client = await pool.connect();
        
        try {
            // Usar la función auxiliar creada en PostgreSQL
            const query = `SELECT * FROM get_masked_payment_methods($1)`;
            const result = await client.query(query, [idcliente]);
            
            res.json(result.rows);
            
        } catch (error) {
            console.error('Error obteniendo métodos de pago:', error);
            res.status(500).json({ 
                error: 'Error interno del servidor' 
            });
        } finally {
            client.release();
        }
    }
    
    // Obtener método de pago específico con CVV desencriptado (solo para admins)
    static async obtenerMetodoPagoCompleto(req, res) {
        const { idmetodo } = req.params;
        const { isAdmin } = req.user; // Asumiendo que tienes middleware de autenticación
        
        if (!isAdmin) {
            return res.status(403).json({ 
                error: 'No autorizado para ver datos completos' 
            });
        }
        
        const client = await pool.connect();
        
        try {
            const query = `
                SELECT 
                    idmetodo,
                    nombre_tarjeta,
                    numerotarjeta,
                    titular,
                    banco,
                    estilo_tarjeta,
                    fechavencimiento,
                    decrypt_cvv(cvv, $2) as cvv_plain
                FROM metodopago 
                WHERE idmetodo = $1
            `;
            
            const result = await client.query(query, [idmetodo, ENCRYPTION_KEY]);
            
            if (result.rows.length === 0) {
                return res.status(404).json({ 
                    error: 'Método de pago no encontrado' 
                });
            }
            
            res.json(result.rows[0]);
            
        } catch (error) {
            console.error('Error obteniendo método de pago completo:', error);
            res.status(500).json({ 
                error: 'Error interno del servidor' 
            });
        } finally {
            client.release();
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
        
        const client = await pool.connect();
        
        try {
            let query = `
                UPDATE metodopago 
                SET nombre_tarjeta = $1, estilo_tarjeta = $2::estilo_tarjeta_enum
            `;
            let params = [nombre_tarjeta, estilo_tarjeta];
            
            // Si se proporciona CVV, actualizarlo también
            if (cvv) {
                query += `, cvv = encrypt_cvv($3, $4)`;
                params.push(cvv, ENCRYPTION_KEY);
                query += ` WHERE idmetodo = $5`;
                params.push(idmetodo);
            } else {
                query += ` WHERE idmetodo = $3`;
                params.push(idmetodo);
            }
            
            const result = await client.query(query, params);
            
            if (result.rowCount === 0) {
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
        } finally {
            client.release();
        }
    }
    
    // Eliminar método de pago
    static async eliminarMetodoPago(req, res) {
        const { idmetodo } = req.params;
        
        const client = await pool.connect();
        
        try {
            const query = `DELETE FROM metodopago WHERE idmetodo = $1`;
            const result = await client.query(query, [idmetodo]);
            
            if (result.rowCount === 0) {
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
        } finally {
            client.release();
        }
    }
    
    // Validar método de pago antes de procesar pago
    static async validarMetodoPago(req, res) {
        const { idmetodo, cvv_input } = req.body;
        
        const client = await pool.connect();
        
        try {
            const query = `
                SELECT 
                    idmetodo,
                    nombre_tarjeta,
                    banco,
                    decrypt_cvv(cvv, $2) as cvv_stored
                FROM metodopago 
                WHERE idmetodo = $1
            `;
            
            const result = await client.query(query, [idmetodo, ENCRYPTION_KEY]);
            
            if (result.rows.length === 0) {
                return res.status(404).json({ 
                    error: 'Método de pago no encontrado' 
                });
            }
            
            const metodo = result.rows[0];
            const cvvValido = metodo.cvv_stored === cvv_input;
            
            res.json({
                valido: cvvValido,
                nombre_tarjeta: metodo.nombre_tarjeta,
                banco: metodo.banco
            });
            
        } catch (error) {
            console.error('Error validando método de pago:', error);
            res.status(500).json({ 
                error: 'Error interno del servidor' 
            });
        } finally {
            client.release();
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
const MetodoPagoController = require('../controllers/metodopago_controller_postgresql');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Crear método de pago
router.post('/', authenticateToken, MetodoPagoController.crearMetodoPago);

// Obtener métodos de pago de un cliente (enmascarados)
router.get('/cliente/:idcliente', authenticateToken, MetodoPagoController.obtenerMetodosPago);

// Obtener método de pago completo (solo admins)
router.get('/:idmetodo/completo', authenticateToken, requireAdmin, MetodoPagoController.obtenerMetodoPagoCompleto);

// Actualizar método de pago
router.put('/:idmetodo', authenticateToken, MetodoPagoController.actualizarMetodoPago);

// Eliminar método de pago
router.delete('/:idmetodo', authenticateToken, MetodoPagoController.eliminarMetodoPago);

// Validar método de pago para procesamiento
router.post('/validar', authenticateToken, MetodoPagoController.validarMetodoPago);

module.exports = router;
*/

// =====================================================
// CONFIGURACIÓN DE VARIABLES DE ENTORNO (.env)
// =====================================================
/*
DB_HOST=localhost
DB_PORT=5432
DB_NAME=vuelavuela
DB_USER=tu_usuario
DB_PASSWORD=tu_password
CVV_ENCRYPTION_KEY=tu_clave_secreta_muy_segura_de_32_caracteres_exactos
*/