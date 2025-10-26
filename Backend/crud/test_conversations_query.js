import pool from './src/database.js';

async function testConversationsQuery() {
  try {
    console.log('🧪 Probando query de conversaciones...');
    
    const query = `
      SELECT 
        cc.id as conversation_id,
        cc.client_id,
        cc.admin_id,
        cc.status,
        cc.priority,
        cc.category,
        cc.subject,
        cc.created_at,
        cc.updated_at,
        cc.closed_at,
        cc.client_satisfaction_rating,
        cc.admin_notes,
        c.nombre as client_name,
        c.apellido as client_lastname,
        c.correo as client_email,
        a.nombre as admin_name,
        a.apellido as admin_lastname,
        COALESCE(cmv.total_messages, 0) as total_messages,
        COALESCE(cmv.unread_client_messages, 0) as unread_client_messages,
        cmv.last_message_at
      FROM chat_conversations cc
      LEFT JOIN cliente c ON cc.client_id = c.idcliente
      LEFT JOIN administrador a ON cc.admin_id = a.idadmin
      LEFT JOIN chat_messages_view cmv ON cc.id = cmv.conversation_id
      WHERE cc.status != 'closed'
      ORDER BY cc.priority DESC, cc.updated_at DESC
    `;

    const result = await pool.query(query);
    
    console.log('📊 Resultados encontrados:', result.rows.length);
    result.rows.forEach((conv, index) => {
      console.log(`\n${index + 1}. Conversación:`, {
        conversation_id: conv.conversation_id,
        client_name: conv.client_name,
        client_lastname: conv.client_lastname,
        status: conv.status,
        priority: conv.priority,
        subject: conv.subject,
        total_messages: conv.total_messages
      });
    });
    
  } catch (error) {
    console.error('❌ Error en query:', error);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

testConversationsQuery();