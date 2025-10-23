#!/usr/bin/env node

/**
 * CLI específico para migraciones de asientos - VuelaVuela Project
 * Solo ejecuta las migraciones relacionadas con asientos JSON
 */

import { runAsientosMigrations, checkAsientosStatus } from './src/utils/asientosMigrations.js';

const command = process.argv[2];

async function main() {
  try {
    switch (command) {
      case 'run':
        console.log('🎯 Ejecutando migraciones específicas de asientos...');
        const success = await runAsientosMigrations();
        if (success) {
          console.log('🎉 ¡Migraciones de asientos completadas exitosamente!');
          console.log('✅ Sistema de asientos JSON está activo');
        } else {
          console.log('⚠️ Migraciones completadas con advertencias');
        }
        process.exit(success ? 0 : 1);
        break;

      case 'status':
        console.log('📋 Estado de migraciones de asientos:');
        const status = await checkAsientosStatus();
        if (status) {
          console.log(`Estado: ${status.executed ? '✅ Ejecutadas' : '⏳ Pendientes'}`);
          console.log('\nArchivos requeridos:');
          status.migrations.forEach(migration => {
            const existsIcon = migration.exists ? '📄' : '❌';
            const statusIcon = migration.executed ? '✅' : '⏳';
            console.log(`${existsIcon} ${statusIcon} ${migration.filename}`);
          });
        }
        break;

      case 'help':
      default:
        console.log(`
🎯 Migraciones de Asientos JSON - VuelaVuela Project

Comandos disponibles:
  run     - Ejecutar migraciones de asientos (asientos_json_migration.sql + asientos_internacionales.sql)
  status  - Ver el estado de las migraciones de asientos
  help    - Mostrar esta ayuda

Ejemplos:
  node migrate-asientos.js run
  node migrate-asientos.js status

Archivos que se ejecutarán:
  • asientos_json_migration.sql
  • asientos_internacionales.sql
        `);
        break;
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();