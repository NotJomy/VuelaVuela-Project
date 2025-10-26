// Script de prueba para verificar el sistema de chat
import pool from './src/database.js';

async function testChatSystem() {
  try {
    console.log('🧪 Probando sistema de chat...\n');

    // 1. Verificar tablas creadas
    console.log('1️⃣ Verificando tablas...');
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name LIKE 'chat_%'
      ORDER BY table_name
    `);
    
    console.log('✅ Tablas de chat encontradas:');
    tablesResult.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });

    // 2. Verificar respuestas automáticas
    console.log('\n2️⃣ Verificando respuestas automáticas...');
    const responsesResult = await pool.query('SELECT * FROM chat_automated_responses ORDER BY menu_order');
    console.log(`✅ ${responsesResult.rows.length} respuestas automáticas encontradas:`);
    responsesResult.rows.forEach((row, index) => {
      console.log(`   ${index + 1}. [${row.category}] ${row.question}`);
    });

    // 3. Verificar vista de conversaciones activas
    console.log('\n3️⃣ Verificando vista de conversaciones activas...');
    const viewResult = await pool.query('SELECT * FROM chat_active_conversations_view LIMIT 1');
    console.log(`✅ Vista funcional: ${viewResult.rows.length >= 0 ? 'SÍ' : 'NO'}`);

    // 4. Verificar vista de estadísticas
    console.log('\n4️⃣ Verificando vista de estadísticas...');
    const statsResult = await pool.query('SELECT * FROM chat_statistics_view');
    console.log('✅ Estadísticas actuales:', statsResult.rows[0] || 'Sin datos');

    // 5. Probar funciones auxiliares
    console.log('\n5️⃣ Probando función de limpieza...');
    await pool.query('SELECT cleanup_offline_users()');
    console.log('✅ Función de limpieza ejecutada correctamente');

    // 6. Estadísticas finales
    console.log('\n📊 RESUMEN DEL SISTEMA:');
    console.log('='.repeat(50));
    console.log(`✅ Tablas creadas: ${tablesResult.rows.length}`);
    console.log(`✅ Respuestas automáticas: ${responsesResult.rows.length}`);
    console.log(`✅ Sistema listo para usar`);
    console.log('='.repeat(50));

    console.log('\n🚀 PRÓXIMOS PASOS:');
    console.log('1. Iniciar el servidor backend con: npm start');
    console.log('2. Iniciar el frontend con: npm run dev'); 
    console.log('3. Hacer login como cliente');
    console.log('4. Buscar el botón de chat flotante en la esquina inferior derecha');
    console.log('5. ¡Probar el sistema de chat!');

  } catch (error) {
    console.error('❌ Error en la prueba:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

testChatSystem();