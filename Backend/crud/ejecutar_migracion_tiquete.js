import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
});

async function ejecutarMigracion() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Iniciando migración de tabla tiquete...\n');

    // Leer el archivo SQL
    const sqlFile = join(__dirname, 'add_maleta_remove_estado_tiquete.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    // Ejecutar las sentencias SQL
    console.log('📝 Agregando columna maleta (boolean)...');
    await client.query('ALTER TABLE tiquete ADD COLUMN IF NOT EXISTS maleta BOOLEAN DEFAULT false');
    console.log('✅ Columna maleta agregada exitosamente\n');
    
    console.log('🗑️  Eliminando columna estado...');
    await client.query('ALTER TABLE tiquete DROP COLUMN IF EXISTS estado');
    console.log('✅ Columna estado eliminada exitosamente\n');
    
    // Verificar la estructura actualizada
    console.log('🔍 Verificando estructura actualizada de la tabla tiquete:\n');
    const result = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'tiquete'
      ORDER BY ordinal_position
    `);
    
    console.log('Columnas de la tabla tiquete:');
    console.table(result.rows);
    
    console.log('\n✅ Migración completada exitosamente!');
    
  } catch (error) {
    console.error('❌ Error ejecutando migración:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    client.release();
    await pool.end();
  }
}

ejecutarMigracion();
