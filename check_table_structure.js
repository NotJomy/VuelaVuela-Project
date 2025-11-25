// Script para verificar la estructura de las tablas
import pool from './Backend/crud/src/database.js';

async function checkTableStructure() {
  try {
    console.log('🔍 === VERIFICANDO ESTRUCTURA DE TABLAS ===');

    // Verificar tabla reserva
    console.log('\n📋 Estructura de tabla RESERVA:');
    const reservaColumns = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'reserva' 
      ORDER BY ordinal_position;
    `);
    console.table(reservaColumns.rows);

    // Verificar tabla compra
    console.log('\n📋 Estructura de tabla COMPRA:');
    const compraColumns = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'compra' 
      ORDER BY ordinal_position;
    `);
    console.table(compraColumns.rows);

    // Verificar tabla vuelo
    console.log('\n📋 Estructura de tabla VUELO:');
    const vueloColumns = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'vuelo' 
      ORDER BY ordinal_position;
    `);
    console.table(vueloColumns.rows);

    // Verificar tabla cliente
    console.log('\n📋 Estructura de tabla CLIENTE:');
    const clienteColumns = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'cliente' 
      ORDER BY ordinal_position;
    `);
    console.table(clienteColumns.rows);

    // Probar una consulta simple de reserva
    console.log('\n🧪 Probando consulta simple de reserva:');
    const testReserva = await pool.query('SELECT * FROM reserva LIMIT 1');
    console.log('Ejemplo de reserva:', testReserva.rows[0]);

    // Probar una consulta simple de compra
    console.log('\n🧪 Probando consulta simple de compra:');
    const testCompra = await pool.query('SELECT * FROM compra LIMIT 1');
    console.log('Ejemplo de compra:', testCompra.rows[0]);

  } catch (error) {
    console.error('❌ Error verificando estructura:', error);
  } finally {
    await pool.end();
  }
}

checkTableStructure();