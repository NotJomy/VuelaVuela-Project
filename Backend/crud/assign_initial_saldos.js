// Script para asignar saldo inicial a tarjetas existentes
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
    console.log('💰 Asignando saldos iniciales a tarjetas...');
    
    // Asignar saldo aleatorio entre 100,000 y 1,000,000 a tarjetas que tengan saldo 0
    await client.query(`
        UPDATE metodopago 
        SET saldo = (RANDOM() * 900000 + 100000)::DECIMAL(10,2)
        WHERE saldo = 0.00 OR saldo IS NULL
    `);
    
    console.log('✅ Saldos asignados');
    
    // Mostrar las tarjetas con sus nuevos saldos
    const result = await client.query(`
        SELECT idmetodo, nombre_tarjeta, titular, saldo 
        FROM metodopago 
        ORDER BY idmetodo DESC 
        LIMIT 5
    `);
    
    console.log('\n📋 Tarjetas actualizadas:');
    console.table(result.rows);
    
} catch (error) {
    console.error('❌ Error:', error.message);
} finally {
    client.release();
}

process.exit();