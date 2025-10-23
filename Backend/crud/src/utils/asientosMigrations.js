/**
 * Sistema de Migraciones Selectivo - Solo Asientos JSON
 * Ejecuta únicamente las migraciones específicas de asientos
 */

import fs from 'fs';
import path from 'path';
import pool from '../database.js';

const MIGRATIONS_DIR = path.join(process.cwd(), 'src', 'migrations');

// Lista específica de migraciones que queremos ejecutar
const ALLOWED_MIGRATIONS = [
  'asientos_json_migration.sql',
  'asientos_internacionales.sql'
];

/**
 * Verificar si una migración ya fue ejecutada
 */
async function isMigrationExecuted(migrationName) {
  try {
    // Verificar si la tabla tiene la columna asientos (indica que ya se ejecutó)
    const result = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'vuelo' 
      AND column_name = 'asientos'
    `);
    
    return result.rows.length > 0;
  } catch (error) {
    console.log('⚠️ No se pudo verificar el estado de migraciones, continuando...');
    return false;
  }
}

/**
 * Ejecutar migración específica
 */
async function executeMigration(filePath, filename) {
  try {
    console.log(`🔄 Ejecutando migración: ${filename}`);
    
    const sqlContent = fs.readFileSync(filePath, 'utf8');
    
    // Ejecutar el SQL
    await pool.query(sqlContent);
    
    console.log(`✅ Migración ejecutada exitosamente: ${filename}`);
    return true;
  } catch (error) {
    console.error(`❌ Error ejecutando migración ${filename}:`, error.message);
    return false;
  }
}

/**
 * Ejecutar migraciones de asientos
 */
export async function runAsientosMigrations() {
  try {
    console.log('🎯 Iniciando migraciones específicas de asientos...');
    
    // Verificar si ya fueron ejecutadas
    const alreadyExecuted = await isMigrationExecuted();
    if (alreadyExecuted) {
      console.log('✅ Las migraciones de asientos ya fueron ejecutadas anteriormente');
      return true;
    }
    
    let successCount = 0;
    
    // Ejecutar las migraciones en orden específico
    for (const migrationFile of ALLOWED_MIGRATIONS) {
      const filePath = path.join(MIGRATIONS_DIR, migrationFile);
      
      // Verificar que el archivo existe
      if (!fs.existsSync(filePath)) {
        console.warn(`⚠️ Archivo de migración no encontrado: ${migrationFile}`);
        continue;
      }
      
      const success = await executeMigration(filePath, migrationFile);
      if (success) {
        successCount++;
      } else {
        console.error(`❌ Falló la migración: ${migrationFile}`);
        // No detener el proceso, continuar con la siguiente
      }
    }
    
    console.log(`🎉 Migraciones de asientos completadas: ${successCount}/${ALLOWED_MIGRATIONS.length} exitosas`);
    
    if (successCount === ALLOWED_MIGRATIONS.length) {
      console.log('✅ Sistema de asientos JSON activado correctamente');
      return true;
    } else {
      console.warn('⚠️ Algunas migraciones fallaron, pero el sistema puede continuar');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Error en migraciones de asientos:', error);
    return false;
  }
}

/**
 * Verificar estado de las migraciones de asientos
 */
export async function checkAsientosStatus() {
  try {
    const hasAsientosColumn = await isMigrationExecuted();
    
    const status = {
      executed: hasAsientosColumn,
      pending: !hasAsientosColumn,
      migrations: ALLOWED_MIGRATIONS.map(file => ({
        filename: file,
        exists: fs.existsSync(path.join(MIGRATIONS_DIR, file)),
        executed: hasAsientosColumn
      }))
    };
    
    return status;
  } catch (error) {
    console.error('❌ Error verificando estado de migraciones:', error);
    return null;
  }
}