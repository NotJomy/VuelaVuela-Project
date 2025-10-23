#!/usr/bin/env node

/**
 * CLI para gestión de migraciones - VuelaVuela Project
 * Uso: node migrate.js [comando] [argumentos]
 */

import { runMigrations, getMigrationStatus, createMigration } from './src/utils/migrationRunner.js';

const command = process.argv[2];
const args = process.argv.slice(3);

async function main() {
  try {
    switch (command) {
      case 'run':
        console.log('🚀 Ejecutando migraciones...');
        await runMigrations();
        break;

      case 'status':
        console.log('📋 Estado de migraciones:');
        const status = await getMigrationStatus();
        console.log(`Total: ${status.total}`);
        console.log(`Ejecutadas: ${status.executed}`);
        console.log(`Pendientes: ${status.pending}`);
        console.log('\nDetalle:');
        status.migrations.forEach(migration => {
          const icon = migration.executed ? '✅' : '⏳';
          console.log(`${icon} ${migration.filename}`);
        });
        break;

      case 'create':
        if (!args[0]) {
          console.error('❌ Error: Debes proporcionar un nombre para la migración');
          console.log('Uso: node migrate.js create nombre_de_migracion');
          process.exit(1);
        }
        const filename = createMigration(args[0]);
        console.log(`✅ Migración creada: ${filename}`);
        break;

      case 'help':
      default:
        console.log(`
📚 Sistema de Migraciones - VuelaVuela Project

Comandos disponibles:
  run     - Ejecutar todas las migraciones pendientes
  status  - Ver el estado de las migraciones
  create  - Crear una nueva migración
  help    - Mostrar esta ayuda

Ejemplos:
  node migrate.js run
  node migrate.js status
  node migrate.js create add_new_table
        `);
        break;
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();