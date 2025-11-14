import pool from './src/database.js';

async function fixDefaultIdvuelo() {
  try {
    console.log('🔧 Verificando y corrigiendo el valor por defecto de idvuelo...');
    
    // Verificar si hay vuelos en la base de datos
    const vuelosResult = await pool.query('SELECT idvuelo FROM vuelo LIMIT 5');
    console.log(`📊 Vuelos encontrados: ${vuelosResult.rows.length}`);
    
    if (vuelosResult.rows.length > 0) {
      console.log('✅ Hay vuelos disponibles en la base de datos');
      vuelosResult.rows.forEach((row, index) => {
        console.log(`  - Vuelo ${index + 1}: ID ${row.idvuelo}`);
      });
    }
    
    // Verificar si hay compras con idvuelo = 0
    const comprasConCeroResult = await pool.query('SELECT COUNT(*) as total FROM compra WHERE idvuelo = 0');
    const comprasConCero = parseInt(comprasConCeroResult.rows[0].total);
    
    console.log(`📋 Compras con idvuelo = 0: ${comprasConCero}`);
    
    if (comprasConCero > 0) {
      console.log('⚠️  Hay compras con idvuelo = 0, esto puede causar problemas en las foreign keys');
      console.log('💡 Recomendación: Si estas compras son de prueba, considere eliminarlas o asignarles un vuelo válido');
    }
    
    // Cambiar el valor por defecto a NULL para evitar problemas futuros
    await pool.query('ALTER TABLE compra ALTER COLUMN idvuelo DROP DEFAULT');
    console.log('✅ Valor por defecto de idvuelo eliminado (ahora es requerido especificar un valor válido)');
    
    // Verificar la estructura final
    console.log('\n📋 Estructura final de la columna idvuelo:');
    const columnResult = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'compra' AND column_name = 'idvuelo'
    `);
    
    if (columnResult.rows.length > 0) {
      const col = columnResult.rows[0];
      console.log(`  - ${col.column_name}: ${col.data_type}`);
      console.log(`  - Nullable: ${col.is_nullable}`);
      console.log(`  - Default: ${col.column_default || 'NULL'}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

fixDefaultIdvuelo();