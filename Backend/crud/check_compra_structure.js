import pool from './src/database.js';

async function checkCompraStructure() {
  try {
    // Verificar estructura de la tabla compra
    console.log('🔍 Verificando estructura de tabla compra...');
    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'compra' 
      ORDER BY ordinal_position
    `);
    
    console.log('\n📋 Estructura de tabla COMPRA:');
    if (result.rows.length === 0) {
      console.log('❌ La tabla "compra" no existe');
    } else {
      result.rows.forEach(row => {
        console.log(`  - ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
      });
    }

    // Verificar si hay datos en la tabla
    const countResult = await pool.query('SELECT COUNT(*) as total FROM compra');
    console.log(`\n📊 Total de registros en compra: ${countResult.rows[0].total}`);

    // Mostrar algunos registros de ejemplo
    if (countResult.rows[0].total > 0) {
      console.log('\n📝 Ejemplos de registros:');
      const sampleResult = await pool.query('SELECT * FROM compra LIMIT 3');
      sampleResult.rows.forEach((row, index) => {
        console.log(`  Registro ${index + 1}:`, row);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkCompraStructure();