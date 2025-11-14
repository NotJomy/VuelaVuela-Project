import pool from './src/database.js';

async function checkReservaStructure() {
  try {
    console.log('🔍 Verificando estructura de tabla reserva...');
    
    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'reserva' 
      ORDER BY ordinal_position
    `);
    
    console.log('\n📋 Estructura de tabla RESERVA:');
    if (result.rows.length === 0) {
      console.log('❌ La tabla "reserva" no existe');
    } else {
      result.rows.forEach(row => {
        const hasIdvuelo = row.column_name === 'idvuelo';
        const prefix = hasIdvuelo ? '✅' : '  ';
        console.log(`${prefix} - ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
      });
      
      // Verificar si existe la columna idvuelo
      const hasIdvuelo = result.rows.some(row => row.column_name === 'idvuelo');
      if (!hasIdvuelo) {
        console.log('\n⚠️  La tabla reserva NO tiene la columna idvuelo');
        console.log('🔧 Se necesita agregar esta columna para el correcto funcionamiento');
      } else {
        console.log('\n✅ La tabla reserva tiene la columna idvuelo');
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkReservaStructure();