/**
 * Sistema de Migraciones Automáticas - VuelaVuela Project
 * Ejecuta migraciones SQL automáticamente al iniciar el servidor
 */

import fs from 'fs';
import path from 'path';
import pool from '../database.js';

const MIGRATIONS_DIR = path.join(process.cwd(), 'src', 'migrations');
const MIGRATION_TABLE = 'migrations_history';

/**
 * Crear tabla de historial de migraciones si no existe
 */
async function createMigrationTable() {
  const query = `
    CREATE TABLE IF NOT EXISTS ${MIGRATION_TABLE} (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) UNIQUE NOT NULL,
      executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      success BOOLEAN DEFAULT true
    );
  `;
  
  try {
    await pool.query(query);
    console.log('✅ Tabla de migraciones creada/verificada');
  } catch (error) {
    console.error('❌ Error creando tabla de migraciones:', error);
    throw error;
  }
}

/**
 * Obtener migraciones ya ejecutadas
 */
async function getExecutedMigrations() {
  try {
    const result = await pool.query(`SELECT filename FROM ${MIGRATION_TABLE} WHERE success = true`);
    return result.rows.map(row => row.filename);
  } catch (error) {
    console.error('❌ Error obteniendo migraciones ejecutadas:', error);
    return [];
  }
}

/**
 * Registrar migración ejecutada
 */
async function recordMigration(filename, success = true) {
  try {
    await pool.query(
      `INSERT INTO ${MIGRATION_TABLE} (filename, success) VALUES ($1, $2) 
       ON CONFLICT (filename) DO UPDATE SET executed_at = CURRENT_TIMESTAMP, success = $2`,
      [filename, success]
    );
  } catch (error) {
    console.error(`❌ Error registrando migración ${filename}:`, error);
  }
}

/**
 * Ejecutar un archivo de migración SQL
 */
async function executeMigration(filePath, filename) {
  try {
    console.log(`🔄 Ejecutando migración: ${filename}`);
    
    const sqlContent = fs.readFileSync(filePath, 'utf8');
    
    // Ejecutar el SQL (sin transacciones para compatibilidad con diferentes tipos de statements)
    await pool.query(sqlContent);
    
    await recordMigration(filename, true);
    console.log(`✅ Migración ejecutada exitosamente: ${filename}`);
    
    return true;
  } catch (error) {
    console.error(`❌ Error ejecutando migración ${filename}:`, error);
    await recordMigration(filename, false);
    return false;
  }
}

/**
 * Ejecutar todas las migraciones pendientes
 */
export async function runMigrations() {
  try {
    console.log('🚀 Iniciando sistema de migraciones...');
    
    // Crear tabla de migraciones
    await createMigrationTable();
    
    // Obtener archivos de migración
    const migrationFiles = fs.readdirSync(MIGRATIONS_DIR)
      .filter(file => file.endsWith('.sql'))
      .sort(); // Ordenar alfabéticamente
    
    if (migrationFiles.length === 0) {
      console.log('ℹ️ No se encontraron archivos de migración');
      return;
    }
    
    // Obtener migraciones ya ejecutadas
    const executedMigrations = await getExecutedMigrations();
    
    // Filtrar migraciones pendientes
    const pendingMigrations = migrationFiles.filter(file => 
      !executedMigrations.includes(file)
    );
    
    if (pendingMigrations.length === 0) {
      console.log('✅ Todas las migraciones están actualizadas');
      return;
    }
    
    console.log(`📋 Migraciones pendientes: ${pendingMigrations.length}`);
    
    // Ejecutar migraciones pendientes
    let successCount = 0;
    for (const filename of pendingMigrations) {
      const filePath = path.join(MIGRATIONS_DIR, filename);
      const success = await executeMigration(filePath, filename);
      if (success) successCount++;
    }
    
    console.log(`🎉 Migraciones completadas: ${successCount}/${pendingMigrations.length} exitosas`);
    
    if (successCount < pendingMigrations.length) {
      console.warn('⚠️ Algunas migraciones fallaron. Revisa los logs para más detalles.');
    }
    
  } catch (error) {
    console.error('❌ Error en sistema de migraciones:', error);
    throw error;
  }
}

/**
 * Crear nueva migración
 */
export function createMigration(name) {
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0];
  const filename = `${timestamp}_${name}.sql`;
  const filePath = path.join(MIGRATIONS_DIR, filename);
  
  const template = `-- =====================================================================================
-- MIGRACIÓN: ${name}
-- Fecha: ${new Date().toLocaleDateString()}
-- Descripción: [Agregar descripción aquí]
-- =====================================================================================

-- Agregar statements SQL aquí

-- Mensaje de confirmación
SELECT 'Migración ${name} completada exitosamente' AS status;
`;
  
  fs.writeFileSync(filePath, template);
  console.log(`✅ Migración creada: ${filename}`);
  return filename;
}

/**
 * Verificar estado de migraciones
 */
export async function getMigrationStatus() {
  try {
    await createMigrationTable();
    
    const migrationFiles = fs.readdirSync(MIGRATIONS_DIR)
      .filter(file => file.endsWith('.sql'))
      .sort();
    
    const executedMigrations = await getExecutedMigrations();
    
    const status = migrationFiles.map(file => ({
      filename: file,
      executed: executedMigrations.includes(file),
      pending: !executedMigrations.includes(file)
    }));
    
    return {
      total: migrationFiles.length,
      executed: executedMigrations.length,
      pending: migrationFiles.length - executedMigrations.length,
      migrations: status
    };
  } catch (error) {
    console.error('❌ Error obteniendo estado de migraciones:', error);
    throw error;
  }
}