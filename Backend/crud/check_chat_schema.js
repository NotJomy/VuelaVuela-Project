import pool from './src/database.js';

async function checkChatViews() {
  try {
    console.log('🔍 Verificando vistas del sistema de chat...\n');
    
    // Verificar si las vistas existen
    const views = ['chat_messages_view', 'chat_conversations_view'];
    
    for (const view of views) {
      const result = await pool.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.views 
          WHERE table_schema = 'public' AND table_name = $1
        );
      `, [view]);
      
      if (result.rows[0].exists) {
        console.log(`✅ Vista ${view} existe`);
        
        // Mostrar estructura de la vista
        const structure = await pool.query(`
          SELECT column_name, data_type 
          FROM information_schema.columns 
          WHERE table_name = $1 
          ORDER BY ordinal_position
        `, [view]);
        
        console.log(`   Columnas: ${structure.rows.map(r => r.column_name).join(', ')}`);
      } else {
        console.log(`❌ Vista ${view} NO existe`);
        
        if (view === 'chat_messages_view') {
          console.log('   Creando vista chat_messages_view...');
          await pool.query(`
            CREATE OR REPLACE VIEW chat_messages_view AS
            SELECT 
              conversation_id,
              COUNT(*) as total_messages,
              COUNT(CASE WHEN sender_type = 'client' AND is_read = false THEN 1 END) as unread_client_messages,
              MAX(created_at) as last_message_at
            FROM chat_messages
            GROUP BY conversation_id;
          `);
          console.log('   ✅ Vista chat_messages_view creada');
        }
      }
    }
    
    // Verificar también las tablas principales
    console.log('\n🔍 Verificando tablas del sistema de chat...');
    const tables = ['chat_conversations', 'chat_messages', 'chat_automated_responses'];
    
    for (const table of tables) {
      const result = await pool.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' AND table_name = $1
        );
      `, [table]);
      
      if (result.rows[0].exists) {
        const count = await pool.query(`SELECT COUNT(*) FROM ${table}`);
        console.log(`✅ Tabla ${table} existe (${count.rows[0].count} registros)`);
      } else {
        console.log(`❌ Tabla ${table} NO existe`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkChatViews();