// Script para probar la conexión a Clever Cloud
// Ejecutar con: node test_clever_connection.js

import pool from './src/database.js';

async function testConnection() {
    try {
        console.log('🔄 Probando conexión a Clever Cloud...');
        
        // Probar conexión básica
        const client = await pool.connect();
        console.log('✅ Conexión establecida correctamente');
        
        // Probar una consulta simple
        const result = await client.query('SELECT NOW() as current_time, version() as postgres_version');
        console.log('⏰ Tiempo actual:', result.rows[0].current_time);
        console.log('🗄️ Versión PostgreSQL:', result.rows[0].postgres_version);
        
        // Verificar que las tablas existen
        const tablesResult = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name
        `);
        
        console.log('\n📋 Tablas encontradas:');
        if (tablesResult.rows.length === 0) {
            console.log('⚠️ No se encontraron tablas. Ejecuta el script init_clever_cloud.sql primero.');
        } else {
            tablesResult.rows.forEach(row => {
                console.log(`  • ${row.table_name}`);
            });
        }
        
        client.release();
        console.log('\n🎉 ¡Conexión probada exitosamente!');
        
    } catch (error) {
        console.error('❌ Error de conexión:', error.message);
        console.error('\n🔧 Verifica que:');
        console.error('  1. Las credenciales en .env sean correctas');
        console.error('  2. El host y puerto estén bien configurados');
        console.error('  3. La base de datos esté activa en Clever Cloud');
    } finally {
        await pool.end();
    }
}

testConnection();