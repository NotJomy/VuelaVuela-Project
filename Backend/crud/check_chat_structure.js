import pool from './src/database.js';

async function checkChatTables() {
  try {
    console.log('🔍 Verificando estructura de tablas de chat...\n');
    
    // Verificar columnas de chat_conversations
    console.log('📋 Columnas en chat_conversations:');
    const conversations = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'chat_conversations' 
      ORDER BY ordinal_position
    `);
    
    conversations.rows.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
    });
    
    console.log('\n📋 Columnas en chat_messages:');
    const messages = await pool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'chat_messages' 
      ORDER BY ordinal_position
    `);
    
    messages.rows.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
    });
    
    // Contar registros
    console.log('\n📊 Conteo de registros:');
    const convCount = await pool.query('SELECT COUNT(*) FROM chat_conversations');
    const msgCount = await pool.query('SELECT COUNT(*) FROM chat_messages');
    console.log(`   - chat_conversations: ${convCount.rows[0].count} registros`);
    console.log(`   - chat_messages: ${msgCount.rows[0].count} registros`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkChatTables();