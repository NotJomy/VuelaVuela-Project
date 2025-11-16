// Script para consultar restricciones de la tabla compra
import pool from './src/database.js';

console.log('🔍 Consultando restricciones de la tabla compra...');

async function consultarRestricciones() {
  try {
    // Consultar restricciones CHECK
    const result = await pool.query(`
      SELECT 
        conname, 
        pg_get_constraintdef(oid) as definition
      FROM pg_constraint 
      WHERE conrelid = 'compra'::regclass 
      AND contype = 'c'
    `);

    console.log('📋 Restricciones CHECK encontradas:');
    result.rows.forEach(row => {
      console.log(`- ${row.conname}: ${row.definition}`);
    });

    // También consultar la estructura de la tabla
    const estructuraResult = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'compra' 
      ORDER BY ordinal_position
    `);

    console.log('\n📊 Estructura de la tabla compra:');
    estructuraResult.rows.forEach(row => {
      console.log(`- ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    process.exit(0);
  }
}

consultarRestricciones();