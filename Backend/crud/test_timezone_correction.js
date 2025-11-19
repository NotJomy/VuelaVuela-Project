import pool from './src/database.js';

async function testTimeZoneCorrection() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('🕐 Probando corrección de zona horaria...\n');
    
    // Verificar diferentes timestamps
    const timeResult = await client.query(`
      SELECT 
        CURRENT_TIMESTAMP as server_current,
        NOW() as server_now,
        NOW() AT TIME ZONE 'America/Bogota' as colombia_time,
        EXTRACT(HOUR FROM NOW()) as current_hour,
        EXTRACT(HOUR FROM NOW() AT TIME ZONE 'America/Bogota') as colombia_hour
    `);
    
    const times = timeResult.rows[0];
    console.log('⏰ Comparación de tiempos:');
    console.log(`   Servidor CURRENT_TIMESTAMP: ${times.server_current}`);
    console.log(`   Servidor NOW(): ${times.server_now}`);
    console.log(`   Colombia (NOW() AT TIME ZONE): ${times.colombia_time}`);
    console.log(`   Hora actual servidor: ${times.current_hour}:xx`);
    console.log(`   Hora Colombia: ${times.colombia_hour}:xx\n`);
    
    // Crear reserva de prueba usando zona horaria de Colombia
    const testCode = `TZ-${Date.now().toString().slice(-8)}`;
    const reservaResult = await client.query(`
      INSERT INTO reserva (idcliente, idvuelo, fechareserva, fechaexpiracion, estado, codigoreserva, totalreserva, vigencia)
      VALUES ($1, $2, NOW() AT TIME ZONE 'America/Bogota', NOW() AT TIME ZONE 'America/Bogota' + INTERVAL '24 hours', $3, $4, $5, $6)
      RETURNING idreserva, fechareserva, fechaexpiracion, codigoreserva
    `, [1, 1, 'activa', testCode, 100, 24]);

    const reserva = reservaResult.rows[0];
    console.log(`✅ Reserva de prueba creada:`);
    console.log(`   ID: ${reserva.idreserva}`);
    console.log(`   Código: ${reserva.codigoreserva}`);
    console.log(`   Fecha reserva: ${reserva.fechareserva}`);
    console.log(`   Fecha expiración: ${reserva.fechaexpiracion}`);
    
    // Verificar la hora extraída
    const hourCheck = await client.query(`
      SELECT 
        EXTRACT(HOUR FROM fechareserva) as hora_reserva,
        EXTRACT(MINUTE FROM fechareserva) as minuto_reserva
      FROM reserva 
      WHERE codigoreserva = $1
    `, [testCode]);
    
    console.log(`\n📊 Verificación de hora:`);
    console.log(`   Hora de la reserva: ${hourCheck.rows[0].hora_reserva}:${String(hourCheck.rows[0].minuto_reserva).padStart(2, '0')}`);
    
    // Limpiar datos de prueba
    await client.query('DELETE FROM reserva WHERE codigoreserva = $1', [testCode]);
    console.log(`\n🧹 Reserva de prueba eliminada`);
    
    await client.query('COMMIT');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error en la prueba:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

testTimeZoneCorrection();