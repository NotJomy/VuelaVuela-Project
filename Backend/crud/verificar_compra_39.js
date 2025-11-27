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

async function verificarCompra39() {
  try {
    console.log('🔍 Verificando compra ID 39:\n');
    
    // Ver datos de la compra
    console.log('📋 COMPRA:');
    const compra = await pool.query('SELECT * FROM compra WHERE idcompra = 39');
    console.table(compra.rows);
    
    // Ver viajeros de la compra
    console.log('\n👥 VIAJEROS_COMPRA:');
    const viajeros = await pool.query('SELECT * FROM viajeros_compra WHERE idcompra = 39');
    console.log(`Total viajeros: ${viajeros.rows.length}`);
    if (viajeros.rows.length > 0) {
      console.table(viajeros.rows);
    } else {
      console.log('❌ No hay viajeros registrados para esta compra');
    }
    
    // Ver tiquetes existentes para esta compra
    console.log('\n🎫 TIQUETES:');
    const tiquetes = await pool.query('SELECT * FROM tiquete WHERE idcompra = 39');
    console.log(`Total tiquetes: ${tiquetes.rows.length}`);
    if (tiquetes.rows.length > 0) {
      console.table(tiquetes.rows);
    }
    
    // Ver todas las compras del cliente 14
    console.log('\n📦 TODAS LAS COMPRAS DEL CLIENTE 14:');
    const comprasCliente = await pool.query(`
      SELECT c.idcompra, c.codigocompra, c.fechacompra, c.estado, 
             v.codigovuelo, v.origen, v.destino
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      WHERE c.idcliente = 14
      ORDER BY c.fechacompra DESC
    `);
    console.table(comprasCliente.rows);
    
    // Ver viajeros de todas las compras del cliente 14
    console.log('\n👥 VIAJEROS DE TODAS LAS COMPRAS DEL CLIENTE 14:');
    const todosViajeros = await pool.query(`
      SELECT vc.*, c.idcompra, c.codigocompra
      FROM viajeros_compra vc
      INNER JOIN compra c ON vc.idcompra = c.idcompra
      WHERE c.idcliente = 14
      ORDER BY vc.idcompra DESC
    `);
    console.log(`Total viajeros encontrados: ${todosViajeros.rows.length}`);
    if (todosViajeros.rows.length > 0) {
      console.table(todosViajeros.rows);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

verificarCompra39();
