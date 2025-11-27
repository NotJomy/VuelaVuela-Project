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

async function verificarEstructura() {
  try {
    console.log('🔍 Verificando estructura de tablas relacionadas con check-in:\n');
    
    // Tabla cliente
    console.log('📋 Tabla CLIENTE:');
    const cliente = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'cliente'
      ORDER BY ordinal_position
    `);
    console.table(cliente.rows);
    
    // Tabla compra
    console.log('\n📋 Tabla COMPRA:');
    const compra = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'compra'
      ORDER BY ordinal_position
    `);
    console.table(compra.rows);
    
    // Tabla reserva
    console.log('\n📋 Tabla RESERVA:');
    const reserva = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'reserva'
      ORDER BY ordinal_position
    `);
    console.table(reserva.rows);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

verificarEstructura();
