import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
});

async function verificarViajerosTablas() {
  try {
    console.log('🔍 Verificando estructura de tablas de viajeros:\n');
    
    // Tabla viajeros_compra
    console.log('📋 Tabla VIAJEROS_COMPRA:');
    const viajerosCompra = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'viajeros_compra'
      ORDER BY ordinal_position
    `);
    console.table(viajerosCompra.rows);
    
    // Tabla viajeros_reserva
    console.log('\n📋 Tabla VIAJEROS_RESERVA:');
    const viajerosReserva = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'viajeros_reserva'
      ORDER BY ordinal_position
    `);
    console.table(viajerosReserva.rows);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

verificarViajerosTablas();
