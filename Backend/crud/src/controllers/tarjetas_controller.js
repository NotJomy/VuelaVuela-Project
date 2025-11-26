import { Pool } from 'pg';
import crypto from 'crypto';

// Configuración de la base de datos PostgreSQL
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});

// Clave de encriptación para el CVV
const CVV_ENCRYPTION_KEY = process.env.CVV_ENCRYPTION_KEY || 'vuelavuela_secure_key_2025_change_in_production';

class TarjetasController {
    
    // Crear nueva tarjeta
    static async crearTarjeta(req, res) {
        const { 
            idcliente, 
            nombre_tarjeta,
            numerotarjeta, 
            fechavencimiento, 
            titular, 
            banco, 
            cvv, 
            estilo_tarjeta 
        } = req.body;
        
        const client = await pool.connect();
        
        try {
            // Validaciones básicas
            if (!idcliente || !numerotarjeta || !titular || !cvv) {
                return res.status(400).json({ 
                    success: false,
                    error: 'Faltan campos requeridos' 
                });
            }

            // Validar que el banco sea válido
            if (!['Mastercard', 'Visa'].includes(banco)) {
                return res.status(400).json({ 
                    success: false,
                    error: 'Banco debe ser Mastercard o Visa' 
                });
            }
            
            // Validar que el estilo sea válido  
            if (!['clasico', 'neon', 'minimalista', 'degradado'].includes(estilo_tarjeta)) {
                return res.status(400).json({ 
                    success: false,
                    error: 'Estilo de tarjeta inválido' 
                });
            }
            
            // Validar que el primer dígito coincida con el tipo de tarjeta
            const numeroLimpio = numerotarjeta.replace(/\s/g, '');
            const primerDigito = numeroLimpio[0];
            
            if (banco === 'Visa' && primerDigito !== '4') {
                return res.status(400).json({ 
                    success: false,
                    error: 'Las tarjetas Visa deben comenzar con 4' 
                });
            }
            if (banco === 'Mastercard' && primerDigito !== '5') {
                return res.status(400).json({ 
                    success: false,
                    error: 'Las tarjetas Mastercard deben comenzar con 5' 
                });
            }

            // Verificar si ya existe una tarjeta con el mismo número
            const existeQuery = `
                SELECT idmetodo FROM metodopago 
                WHERE numerotarjeta = $1 AND idcliente = $2
            `;
            const existeResult = await client.query(existeQuery, [numeroLimpio, idcliente]);
            
            if (existeResult.rows.length > 0) {
                return res.status(409).json({ 
                    success: false,
                    error: 'Ya tienes una tarjeta registrada con este número' 
                });
            }
            
            // Convertir fecha de MM/YY a formato de base de datos
            const [mes, año] = fechavencimiento.split('/');
            const fechaCompleta = `20${año}-${mes.padStart(2, '0')}-01`;
            
            // Insertar la nueva tarjeta usando la función de encriptación de PostgreSQL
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
                ) VALUES ($1, $2, $3, $4, $5::banco_enum, $6, encrypt_cvv($7, $8), $9::estilo_tarjeta_enum)
                RETURNING idmetodo, nombre_tarjeta
            `;
            
            const result = await client.query(query, [
                idcliente,
                numeroLimpio,
                fechaCompleta,
                titular.toUpperCase(),
                banco,
                nombre_tarjeta || 'Mi Tarjeta',
                cvv,
                CVV_ENCRYPTION_KEY,
                estilo_tarjeta || 'clasico'
            ]);
            
            res.status(201).json({
                success: true,
                message: 'Tarjeta agregada exitosamente',
                data: {
                    idmetodo: result.rows[0].idmetodo,
                    nombre_tarjeta: result.rows[0].nombre_tarjeta
                }
            });
            
        } catch (error) {
            console.error('Error creando tarjeta:', error);
            
            // Manejar errores específicos de PostgreSQL
            if (error.code === '23505') { // Duplicate key
                res.status(409).json({ 
                    success: false,
                    error: 'Ya existe una tarjeta con este número' 
                });
            } else if (error.message.includes('Las tarjetas')) {
                res.status(400).json({ 
                    success: false,
                    error: error.message 
                });
            } else {
                res.status(500).json({ 
                    success: false,
                    error: 'Error interno del servidor' 
                });
            }
        } finally {
            client.release();
        }
    }
    
    // Obtener tarjetas de un cliente (con números completos)
    static async obtenerTarjetas(req, res) {
        const { idcliente } = req.params;
        
        const client = await pool.connect();
        
        try {
            // Consulta directa para obtener números completos (no enmascarados)
            const query = `
                SELECT 
                    idmetodo,
                    nombre_tarjeta,
                    numerotarjeta,
                    titular,
                    banco,
                    estilo_tarjeta,
                    fechavencimiento,
                    saldo
                FROM metodopago 
                WHERE idcliente = $1
                ORDER BY idmetodo DESC
            `;
            const result = await client.query(query, [idcliente]);
            
            // LOG DETALLADO PARA DEBUG
            console.log('🔍 CONTROLLER DEBUG - Cliente ID:', idcliente);
            console.log('🔍 CONTROLLER DEBUG - Resultado SQL:', result.rows);
            console.log('🔍 CONTROLLER DEBUG - Primer registro:', result.rows[0]);
            
            res.json({
                success: true,
                data: result.rows
            });
            
        } catch (error) {
            console.error('Error obteniendo tarjetas:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        } finally {
            client.release();
        }
    }
    
    // Eliminar tarjeta
    static async eliminarTarjeta(req, res) {
        const { idmetodo } = req.params;
        
        const client = await pool.connect();
        
        try {
            const query = `DELETE FROM metodopago WHERE idmetodo = $1`;
            const result = await client.query(query, [idmetodo]);
            
            if (result.rowCount === 0) {
                return res.status(404).json({ 
                    success: false,
                    error: 'Tarjeta no encontrada' 
                });
            }
            
            res.json({
                success: true,
                message: 'Tarjeta eliminada exitosamente'
            });
            
        } catch (error) {
            console.error('Error eliminando tarjeta:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        } finally {
            client.release();
        }
    }
    
    // Obtener saldo de una tarjeta específica
    static async obtenerSaldoTarjeta(req, res) {
        const { idmetodo } = req.params;
        
        const client = await pool.connect();
        
        try {
            const query = `SELECT get_tarjeta_saldo($1) as saldo`;
            const result = await client.query(query, [idmetodo]);
            
            res.json({
                success: true,
                saldo: parseFloat(result.rows[0].saldo) || 0
            });
            
        } catch (error) {
            console.error('Error obteniendo saldo de tarjeta:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        } finally {
            client.release();
        }
    }
    
    // Actualizar saldo de una tarjeta
    static async actualizarSaldoTarjeta(req, res) {
        const { idmetodo } = req.params;
        const { saldo } = req.body;
        
        const client = await pool.connect();
        
        try {
            // Validar que el saldo sea un número válido
            const nuevoSaldo = parseFloat(saldo);
            if (isNaN(nuevoSaldo) || nuevoSaldo < 0) {
                return res.status(400).json({ 
                    success: false,
                    error: 'El saldo debe ser un número positivo' 
                });
            }
            
            const query = `SELECT update_tarjeta_saldo($1, $2) as updated`;
            const result = await client.query(query, [idmetodo, nuevoSaldo]);
            
            if (result.rows[0].updated) {
                res.json({
                    success: true,
                    message: 'Saldo actualizado exitosamente',
                    saldo: nuevoSaldo
                });
            } else {
                res.status(404).json({ 
                    success: false,
                    error: 'Tarjeta no encontrada' 
                });
            }
            
        } catch (error) {
            console.error('Error actualizando saldo de tarjeta:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        } finally {
            client.release();
        }
    }
    
    // Agregar saldo a una tarjeta (permite montos positivos y negativos para compras/recargas)
    static async agregarSaldoTarjeta(req, res) {
        const { idmetodo } = req.params;
        const { monto } = req.body;
        
        console.log('=== AGREGAR SALDO DEBUG ===');
        console.log('URL params idmetodo:', idmetodo);
        console.log('Request body:', req.body);
        console.log('Monto original:', monto);
        console.log('Tipo de monto:', typeof monto);
        
        const client = await pool.connect();
        
        try {
            // Validar que el monto sea un número válido (permite positivos y negativos)
            const montoAgregar = parseFloat(monto);
            console.log('Monto parseado:', montoAgregar);
            console.log('isNaN check:', isNaN(montoAgregar));
            console.log('Is valid number:', !isNaN(montoAgregar) && isFinite(montoAgregar));
            
            if (isNaN(montoAgregar) || !isFinite(montoAgregar)) {
                console.log('ERROR: Validación falló - monto no es un número válido');
                return res.status(400).json({ 
                    success: false,
                    error: 'El monto debe ser un número válido' 
                });
            }
            
            // Validar que el monto no sea cero
            if (montoAgregar === 0) {
                console.log('ERROR: Validación falló - monto es cero');
                return res.status(400).json({ 
                    success: false,
                    error: 'El monto no puede ser cero' 
                });
            }
            
            // Verificar que la tarjeta existe y obtener el saldo actual
            console.log('Verificando tarjeta con ID:', idmetodo);
            const checkQuery = 'SELECT saldo FROM metodopago WHERE idmetodo = $1';
            const checkResult = await client.query(checkQuery, [idmetodo]);
            
            if (checkResult.rowCount === 0) {
                return res.status(404).json({ 
                    success: false,
                    error: 'Tarjeta no encontrada' 
                });
            }
            
            const saldoActual = parseFloat(checkResult.rows[0].saldo) || 0;
            console.log('Saldo actual:', saldoActual);
            
            // Calcular el nuevo saldo
            const nuevoSaldo = saldoActual + montoAgregar;
            console.log('Nuevo saldo calculado:', nuevoSaldo);
            
            // Validar que el saldo no quede negativo después de una deducción
            if (montoAgregar < 0 && nuevoSaldo < 0) {
                console.log('ERROR: Saldo insuficiente para la deducción');
                return res.status(400).json({ 
                    success: false,
                    error: `Saldo insuficiente. Saldo actual: $${saldoActual.toLocaleString('es-CO')}, intento de deducción: $${Math.abs(montoAgregar).toLocaleString('es-CO')}` 
                });
            }
            
            // Actualizar el saldo en la base de datos
            const updateQuery = 'UPDATE metodopago SET saldo = $1 WHERE idmetodo = $2 RETURNING saldo';
            const updateResult = await client.query(updateQuery, [nuevoSaldo, idmetodo]);
            
            console.log('Resultado de actualización:', updateResult.rows);
            
            // Mensaje descriptivo según el tipo de operación
            const operationType = montoAgregar > 0 ? 'recarga' : 'deducción';
            const operationMessage = montoAgregar > 0 
                ? `Saldo agregado exitosamente: +$${montoAgregar.toLocaleString('es-CO')}`
                : `Pago procesado exitosamente: -$${Math.abs(montoAgregar).toLocaleString('es-CO')}`;
            
            res.json({
                success: true,
                message: operationMessage,
                tipo_operacion: operationType,
                monto_operacion: montoAgregar,
                saldo_anterior: saldoActual,
                saldo_actual: nuevoSaldo
            });
            
        } catch (error) {
            console.error('Error agregando saldo a tarjeta:', error);
            res.status(500).json({ 
                success: false,
                error: 'Error interno del servidor' 
            });
        } finally {
            client.release();
        }
    }
}

export default TarjetasController;