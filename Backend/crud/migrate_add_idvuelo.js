import pool from './src/database.js';
import fs from 'fs';
import path from 'path';

async function addIdvueloToCompra() {
  try {
    console.log('🚀 Iniciando migración: Agregar idvuelo a tabla compra...');
    
    // Leer el archivo SQL
    const sqlPath = path.join(process.cwd(), 'add_idvuelo_to_compra.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    // Ejecutar la migración
    await pool.query(sql);
    
    console.log('✅ Migración completada exitosamente');
    
    // Verificar la estructura actualizada
    console.log('\n🔍 Verificando estructura actualizada...');
    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'compra' 
      ORDER BY ordinal_position
    `);
    
    console.log('\n📋 Nueva estructura de tabla COMPRA:');
    result.rows.forEach(row => {
      const isNew = row.column_name === 'idvuelo';
      const prefix = isNew ? '🆕' : '  ';
      console.log(`${prefix} - ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
    });
    
    // Verificar las foreign keys
    console.log('\n🔗 Verificando foreign keys:');
    const fkResult = await pool.query(`
      SELECT 
        constraint_name,
        table_name,
        column_name,
        foreign_table_name,
        foreign_column_name
      FROM (
        SELECT 
          tc.constraint_name,
          tc.table_name,
          kcu.column_name,
          ccu.table_name AS foreign_table_name,
          ccu.column_name AS foreign_column_name
        FROM information_schema.table_constraints AS tc
        JOIN information_schema.key_column_usage AS kcu
          ON tc.constraint_name = kcu.constraint_name
        JOIN information_schema.constraint_column_usage AS ccu
          ON ccu.constraint_name = tc.constraint_name
        WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_name = 'compra'
      ) AS fk_info
    `);
    
    if (fkResult.rows.length > 0) {
      fkResult.rows.forEach(row => {
        const isNew = row.constraint_name === 'fk_compra_vuelo';
        const prefix = isNew ? '🆕' : '  ';
        console.log(`${prefix} - ${row.constraint_name}: ${row.column_name} -> ${row.foreign_table_name}.${row.foreign_column_name}`);
      });
    } else {
      console.log('  No se encontraron foreign keys para la tabla compra');
    }
    
  } catch (error) {
    console.error('❌ Error en la migración:', error.message);
    console.error('📋 Detalles:', error);
  } finally {
    await pool.end();
  }
}

addIdvueloToCompra();