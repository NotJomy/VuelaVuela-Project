import pool from './src/database.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  try {
    console.log('🚀 Ejecutando migración de tabla checkin_realizado...');
    
    const sqlPath = path.join(__dirname, 'src', 'migrations', 'create_checkin_table.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    await pool.query(sql);
    
    console.log('✅ Tabla checkin_realizado creada exitosamente');
    
    // Verificar que la tabla existe
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'checkin_realizado'
    `);
    
    if (result.rows.length > 0) {
      console.log('✅ Verificación exitosa: tabla checkin_realizado existe');
    } else {
      console.log('❌ Error: tabla checkin_realizado no fue creada');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error ejecutando migración:', error);
    process.exit(1);
  }
}

runMigration();
