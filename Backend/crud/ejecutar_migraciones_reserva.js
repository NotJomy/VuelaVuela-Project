import pkg from 'pg';
const { Pool } = pkg;
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configuración de conexión a PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '123456',
  database: process.env.DB_NAME || 'lab_db',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

const migraciones = [
  'add_totalreserva_field.sql',
  'update_reserva_estado_constraint.sql'
];

async function ejecutarMigraciones() {
  console.log('🔧 Iniciando migraciones de base de datos...\n');
  
  const client = await pool.connect();
  
  try {
    for (const archivo of migraciones) {
      const rutaArchivo = path.join(__dirname, archivo);
      
      if (!fs.existsSync(rutaArchivo)) {
        console.log(`⚠️  Archivo no encontrado: ${archivo}`);
        continue;
      }
      
      console.log(`📄 Ejecutando migración: ${archivo}`);
      const sql = fs.readFileSync(rutaArchivo, 'utf8');
      
      await client.query(sql);
      console.log(`✅ Migración completada: ${archivo}\n`);
    }
    
    console.log('🎉 Todas las migraciones se ejecutaron correctamente');
  } catch (error) {
    console.error('❌ Error ejecutando migraciones:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Ejecutar migraciones
ejecutarMigraciones().catch(error => {
  console.error('Error fatal:', error);
  process.exit(1);
});
