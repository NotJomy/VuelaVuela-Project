import pool from './src/database.js';

async function checkReservaStructure() {
  try {
    // Verificar estructura de la tabla reserva
    const structureResult = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'reserva' 
      ORDER BY ordinal_position
    `);
    
    console.log('🔍 Estructura de tabla reserva:');
    structureResult.rows.forEach(row => {
      console.log(`- ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'}) default: ${row.column_default || 'none'}`);
    });

    // Verificar algunas reservas existentes para ver cómo se almacenan las fechas
    const dataResult = await pool.query(`
      SELECT idreserva, fechareserva, fechaexpiracion, codigoreserva, estado
      FROM reserva 
      ORDER BY idreserva DESC 
      LIMIT 5
    `);

    console.log('\n📋 Últimas 5 reservas:');
    dataResult.rows.forEach(row => {
      console.log(`ID: ${row.idreserva}, Código: ${row.codigoreserva}`);
      console.log(`  Fecha reserva: ${row.fechareserva}`);
      console.log(`  Fecha expiración: ${row.fechaexpiracion}`);
      console.log(`  Estado: ${row.estado}\n`);
    });

    // Verificar zona horaria del servidor de base de datos
    const timezoneResult = await pool.query('SHOW timezone;');
    console.log(`🌍 Zona horaria del servidor DB: ${timezoneResult.rows[0].TimeZone}`);

    // Verificar hora actual del servidor
    const currentTimeResult = await pool.query('SELECT NOW() as server_time, CURRENT_TIMESTAMP as current_timestamp;');
    console.log(`⏰ Hora actual del servidor DB: ${currentTimeResult.rows[0].server_time}`);
    console.log(`⏰ Current timestamp: ${currentTimeResult.rows[0].current_timestamp}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkReservaStructure();