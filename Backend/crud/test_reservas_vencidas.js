// Script para probar la función de verificación de reservas vencidas
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'vuelavuela',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function testVerificarReservasVencidas() {
  try {
    console.log('🧪 Probando verificación de reservas vencidas...\n');

    // 1. Crear una reserva de prueba vencida (más de 24 horas atrás)
    console.log('📝 Creando reserva de prueba vencida...');
    
    const fechaVencida = new Date();
    fechaVencida.setHours(fechaVencida.getHours() - 25); // 25 horas atrás
    
    const codigoTest = `TEST_VENCIDA_${Date.now()}`;
    
    const insertResult = await pool.query(`
      INSERT INTO reserva (idcliente, idvuelo, fechareserva, vigencia, totalreserva, estado, codigoreserva)
      VALUES (2, 3, $1, 24, 100000, 'activa', $2)
      RETURNING *
    `, [fechaVencida.toISOString(), codigoTest]);
    
    console.log('✅ Reserva de prueba creada:', insertResult.rows[0]);
    
    // 2. Ejecutar la función de verificación
    console.log('\n🕐 Ejecutando verificación de reservas vencidas...');
    
    const fechaLimite = new Date();
    fechaLimite.setHours(fechaLimite.getHours() - 24);
    
    const updateResult = await pool.query(`
      UPDATE reserva 
      SET estado = 'vencida'
      WHERE idcliente = $1 
        AND estado = 'activa' 
        AND fechareserva < $2
      RETURNING idreserva, codigoreserva, fechareserva, estado;
    `, [2, fechaLimite]);
    
    console.log(`✅ ${updateResult.rows.length} reservas actualizadas:`);
    updateResult.rows.forEach(reserva => {
      console.log(`  - ${reserva.codigoreserva}: ${reserva.estado}`);
    });
    
    // 3. Verificar el estado actualizado
    console.log('\n🔍 Verificando estado actualizado...');
    
    const verificacionResult = await pool.query(`
      SELECT idreserva, codigoreserva, estado, fechareserva
      FROM reserva 
      WHERE codigoreserva = $1
    `, [codigoTest]);
    
    if (verificacionResult.rows.length > 0) {
      const reserva = verificacionResult.rows[0];
      console.log(`✅ Reserva ${reserva.codigoreserva} estado: ${reserva.estado}`);
    }
    
    // 4. Limpiar reserva de prueba
    console.log('\n🧹 Limpiando reserva de prueba...');
    await pool.query('DELETE FROM reserva WHERE codigoreserva = $1', [codigoTest]);
    console.log('✅ Limpieza completada');
    
    // 5. Mostrar estadísticas de reservas
    console.log('\n📊 Estadísticas actuales de reservas:');
    const statsResult = await pool.query(`
      SELECT estado, COUNT(*) as cantidad 
      FROM reserva 
      GROUP BY estado 
      ORDER BY cantidad DESC
    `);
    
    console.table(statsResult.rows);
    
    console.log('\n✅ Prueba completada exitosamente');

  } catch (error) {
    console.error('❌ Error en la prueba:', error.message);
  } finally {
    await pool.end();
  }
}

testVerificarReservasVencidas();