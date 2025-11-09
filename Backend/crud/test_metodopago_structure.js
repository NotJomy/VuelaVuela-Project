// Script para probar qué datos retorna la función get_masked_payment_methods
import { Pool } from 'pg';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST, 
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT || 5432,
});

async function testGetMaskedPaymentMethods() {
    const client = await pool.connect();
    
    try {
        // Verificar estructura de metodopago
        console.log('\n=== ESTRUCTURA DE METODOPAGO ===');
        const structureQuery = `
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns 
            WHERE table_name = 'metodopago' 
            ORDER BY ordinal_position
        `;
        const structure = await client.query(structureQuery);
        console.table(structure.rows);

        // Verificar datos de ejemplo
        console.log('\n=== DATOS DE EJEMPLO ===');
        const dataQuery = `SELECT * FROM metodopago LIMIT 3`;
        const data = await client.query(dataQuery);
        console.table(data.rows);

        // Probar función get_masked_payment_methods si existe
        console.log('\n=== FUNCIÓN get_masked_payment_methods ===');
        try {
            const functionQuery = `SELECT * FROM get_masked_payment_methods(1)`;
            const funcResult = await client.query(functionQuery);
            console.log('Resultado de función:');
            console.table(funcResult.rows);
        } catch (error) {
            console.log('Error ejecutando función:', error.message);
        }

        // Verificar si existe columna saldo
        console.log('\n=== ¿EXISTE COLUMNA SALDO? ===');
        const saldoCheck = structure.rows.find(row => row.column_name === 'saldo');
        console.log('Columna saldo:', saldoCheck ? 'SÍ EXISTE' : 'NO EXISTE');
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        client.release();
        process.exit();
    }
}

testGetMaskedPaymentMethods();