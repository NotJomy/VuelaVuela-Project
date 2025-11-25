// Script simple para verificar la estructura de la tabla vuelo
import { createConnection } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

async function checkVueloTable() {
  const connection = createConnection({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    await connection.connect();
    console.log('✅ Conectado a la base de datos');

    // Verificar columnas de la tabla vuelo
    console.log('\n📋 Columnas de la tabla VUELO:');
    const columns = await connection.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'vuelo' 
      ORDER BY ordinal_position;
    `);
    
    console.table(columns.rows);

    // Mostrar un registro de ejemplo
    console.log('\n📄 Ejemplo de registro de vuelo:');
    const sample = await connection.query('SELECT * FROM vuelo LIMIT 1');
    if (sample.rows.length > 0) {
      console.log(JSON.stringify(sample.rows[0], null, 2));
    } else {
      console.log('No hay registros en la tabla vuelo');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await connection.end();
  }
}

checkVueloTable();