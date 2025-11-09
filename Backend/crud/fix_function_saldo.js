// Script simplificado para actualizar solo la función necesaria
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST, 
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});

const client = await pool.connect();

try {
    console.log('📝 Actualizando función get_masked_payment_methods para incluir saldo...');
    
    await client.query(`
        CREATE OR REPLACE FUNCTION get_masked_payment_methods(cliente_id INTEGER)
        RETURNS TABLE(
            idmetodo INTEGER,
            nombre_tarjeta VARCHAR(100),
            numero_enmascarado TEXT,
            titular VARCHAR(100),
            banco banco_enum,
            estilo_tarjeta estilo_tarjeta_enum,
            fechavencimiento DATE,
            saldo DECIMAL(10,2)
        ) AS $$
        BEGIN
            RETURN QUERY
            SELECT 
                mp.idmetodo,
                mp.nombre_tarjeta,
                CONCAT(
                    LEFT(mp.numerotarjeta, 4), 
                    ' **** **** ', 
                    RIGHT(mp.numerotarjeta, 4)
                ) AS numero_enmascarado,
                mp.titular,
                mp.banco,
                mp.estilo_tarjeta,
                mp.fechavencimiento,
                COALESCE(mp.saldo, 0.00) AS saldo
            FROM metodopago mp
            WHERE mp.idcliente = cliente_id
            ORDER BY mp.idmetodo DESC;
        END;
        $$ LANGUAGE plpgsql;
    `);
    
    console.log('✅ Función actualizada exitosamente');
    
    // Verificar que funciona
    const test = await client.query('SELECT * FROM get_masked_payment_methods(14)');
    console.log('🧪 Prueba:', test.rows.length > 0 ? '✅ FUNCIONA' : '⚠️ Sin datos');
    
    if (test.rows.length > 0) {
        console.log('Primer registro:', {
            nombre: test.rows[0].nombre_tarjeta,
            saldo: test.rows[0].saldo
        });
    }
    
} catch (error) {
    console.error('❌ Error:', error.message);
} finally {
    client.release();
}

process.exit();