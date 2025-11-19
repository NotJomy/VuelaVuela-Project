import pool from './src/database.js';

async function testCorrectDates() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('🧪 Probando creación de reserva con fechas correctas...\n');
    
    // Verificar fecha actual del servidor
    const timeResult = await client.query('SELECT CURRENT_TIMESTAMP as current_time;');
    console.log(`⏰ Fecha/hora actual del servidor DB: ${timeResult.rows[0].current_time}`);
    
    // Crear reserva de prueba usando timestamps del servidor
    const testCode = `TEST-${Date.now()}`;
    const reservaResult = await client.query(`
      INSERT INTO reserva (idcliente, idvuelo, fechareserva, fechaexpiracion, estado, codigoreserva, totalreserva, vigencia)
      VALUES ($1, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '24 hours', $3, $4, $5, $6)
      RETURNING idreserva, fechareserva, fechaexpiracion, codigoreserva
    `, [1, 1, 'activa', testCode, 100, 24]);

    const reserva = reservaResult.rows[0];
    console.log(`\n✅ Reserva creada exitosamente:`);
    console.log(`   ID: ${reserva.idreserva}`);
    console.log(`   Código: ${reserva.codigoreserva}`);
    console.log(`   Fecha reserva: ${reserva.fechareserva}`);
    console.log(`   Fecha expiración: ${reserva.fechaexpiracion}`);
    
    // Verificar que las fechas son correctas
    const now = new Date();
    const reservaDate = new Date(reserva.fechareserva);
    const diffMinutes = Math.abs((now.getTime() - reservaDate.getTime()) / (1000 * 60));
    
    console.log(`\n📊 Verificación temporal:`);
    console.log(`   Diferencia con hora local: ${diffMinutes.toFixed(2)} minutos`);
    console.log(`   ✅ Fecha ${diffMinutes < 5 ? 'CORRECTA' : 'INCORRECTA'} (debe ser < 5 min)`);
    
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

testCorrectDates();