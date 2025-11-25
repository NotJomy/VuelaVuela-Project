const { Client } = require('pg');
require('dotenv').config();

async function checkTableStructure() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'vuelavuela'
  });

  try {
    await client.connect();
    console.log('🔌 Conectado a PostgreSQL');

    // Verificar estructura de tabla compra
    console.log('\n📊 Estructura de tabla COMPRA:');
    const compraColumns = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'compra'
      ORDER BY ordinal_position
    `);
    
    if (compraColumns.rows.length > 0) {
      compraColumns.rows.forEach(row => {
        console.log(`- ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable}, default: ${row.column_default})`);
      });
    } else {
      console.log('❌ Tabla compra no encontrada');
    }

    // Verificar estructura de tabla reserva
    console.log('\n📋 Estructura de tabla RESERVA:');
    const reservaColumns = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'reserva'
      ORDER BY ordinal_position
    `);
    
    if (reservaColumns.rows.length > 0) {
      reservaColumns.rows.forEach(row => {
        console.log(`- ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable}, default: ${row.column_default})`);
      });
    } else {
      console.log('❌ Tabla reserva no encontrada');
    }

    // Verificar estructura de tabla vuelo
    console.log('\n✈️ Estructura de tabla VUELO:');
    const vueloColumns = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'vuelo'
      ORDER BY ordinal_position
    `);
    
    if (vueloColumns.rows.length > 0) {
      vueloColumns.rows.forEach(row => {
        console.log(`- ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable}, default: ${row.column_default})`);
      });
    } else {
      console.log('❌ Tabla vuelo no encontrada');
    }

    // Verificar estructura de tabla cliente
    console.log('\n👥 Estructura de tabla CLIENTE:');
    const clienteColumns = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'cliente'
      ORDER BY ordinal_position
    `);
    
    if (clienteColumns.rows.length > 0) {
      clienteColumns.rows.forEach(row => {
        console.log(`- ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable}, default: ${row.column_default})`);
      });
    } else {
      console.log('❌ Tabla cliente no encontrada');
    }

    // Listar todas las tablas disponibles
    console.log('\n🗂️ Todas las tablas disponibles:');
    const allTables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    if (allTables.rows.length > 0) {
      allTables.rows.forEach(row => {
        console.log(`- ${row.table_name}`);
      });
    } else {
      console.log('❌ No se encontraron tablas');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
    console.log('\n🔚 Conexión cerrada');
  }
}

checkTableStructure();