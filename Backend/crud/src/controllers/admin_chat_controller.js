import pool from '../database.js';

// Obtener conversaciones activas para administradores
const getActiveConversations = async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = `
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
      WHERE 1=1
    `;

    const queryParams = [];

    // Filtrar por estado si se especifica
    if (status && ['waiting', 'active', 'closed'].includes(status)) {
      query += ' AND cc.status = $' + (queryParams.length + 1);
      queryParams.push(status);
    } else {
      // Por defecto, no mostrar conversaciones cerradas
      query += ' AND cc.status != $' + (queryParams.length + 1);
      queryParams.push('closed');
    }

    query += ' ORDER BY cc.priority DESC, cc.updated_at DESC';

    const result = await pool.query(query, queryParams);

    res.json(result.rows);
  } catch (error) {
    console.error('❌ Error obteniendo conversaciones activas:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

// Obtener estadísticas del chat para administradores
const getChatStatistics = async (req, res) => {
  try {
    // Usar una sola consulta combinada para reducir conexiones
    const result = await pool.query(`
      SELECT 
        COUNT(CASE WHEN status = 'waiting' THEN 1 END) as conversations_waiting,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as conversations_active,
        COUNT(CASE WHEN status = 'closed' AND DATE(updated_at) = CURRENT_DATE THEN 1 END) as conversations_closed_today,
        COUNT(CASE WHEN DATE(created_at) = CURRENT_DATE THEN client_id END) as total_clients_today,
        AVG(CASE WHEN client_satisfaction_rating IS NOT NULL AND DATE(updated_at) >= CURRENT_DATE - INTERVAL '30 days' THEN client_satisfaction_rating END) as avg_satisfaction_rating,
        COUNT(*) as total_conversations
      FROM chat_conversations
    `);

    // Consulta separada para administradores activos (más compleja)
    const adminActiveResult = await pool.query(`
      SELECT COUNT(DISTINCT sender_id) as count 
      FROM chat_messages 
      WHERE sender_type = 'admin' 
      AND DATE(created_at) = CURRENT_DATE
    `);

    const row = result.rows[0];
    const stats = {
      conversations_waiting: parseInt(row.conversations_waiting || 0),
      conversations_active: parseInt(row.conversations_active || 0),
      conversations_closed_today: parseInt(row.conversations_closed_today || 0),
      total_clients_today: parseInt(row.total_clients_today || 0),
      total_conversations: parseInt(row.total_conversations || 0),
      admins_active_today: parseInt(adminActiveResult.rows[0]?.count || 0),
      avg_satisfaction_rating: row.avg_satisfaction_rating ? 
        parseFloat(row.avg_satisfaction_rating) : null
    };

    res.json(stats);
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas del chat:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

// Obtener historial detallado de una conversación
const getConversationHistory = async (req, res) => {
  try {
    const { conversationId } = req.params;

    // Verificar que la conversación existe
    const conversationQuery = `
      SELECT 
        cc.*,
        c.nombre as client_name,
        c.apellido as client_lastname,
        c.correo as client_email,
        a.nombre as admin_name,
        a.apellido as admin_lastname
      FROM chat_conversations cc
      LEFT JOIN cliente c ON cc.client_id = c.id
      LEFT JOIN admin a ON cc.admin_id = a.id
      WHERE cc.id = $1
    `;

    const conversationResult = await pool.query(conversationQuery, [conversationId]);

    if (conversationResult.rows.length === 0) {
      return res.status(404).json({ error: 'Conversación no encontrada' });
    }

    // Obtener todos los mensajes de la conversación
    const messagesQuery = `
      SELECT 
        cm.*,
        CASE 
          WHEN cm.sender_type = 'client' THEN CONCAT(c.nombre, ' ', c.apellido)
          WHEN cm.sender_type = 'admin' THEN CONCAT(a.nombre, ' ', a.apellido)
          ELSE 'Sistema'
        END as sender_name
      FROM chat_messages cm
      LEFT JOIN cliente c ON cm.sender_type = 'client' AND cm.sender_id = c.id
      LEFT JOIN admin a ON cm.sender_type = 'admin' AND cm.sender_id = a.id
      WHERE cm.conversation_id = $1
      ORDER BY cm.created_at ASC
    `;

    const messagesResult = await pool.query(messagesQuery, [conversationId]);

    res.json({
      conversation: conversationResult.rows[0],
      messages: messagesResult.rows
    });
  } catch (error) {
    console.error('❌ Error obteniendo historial de conversación:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

// Asignar conversación a un administrador
const assignConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const adminId = req.user.idadmin; // Del token JWT

    // Verificar que la conversación existe y está disponible
    const checkQuery = `
      SELECT * FROM chat_conversations 
      WHERE id = $1 AND (status = 'waiting' OR admin_id IS NULL)
    `;
    
    const checkResult = await pool.query(checkQuery, [conversationId]);

    if (checkResult.rows.length === 0) {
      return res.status(400).json({ 
        error: 'Conversación no disponible o ya asignada' 
      });
    }

    // Asignar conversación al administrador
    const updateQuery = `
      UPDATE chat_conversations 
      SET admin_id = $1, status = 'active', updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `;

    const result = await pool.query(updateQuery, [adminId, conversationId]);

    // Registrar mensaje del sistema
    const systemMessageQuery = `
      INSERT INTO chat_messages (conversation_id, sender_type, sender_id, message, message_type)
      VALUES ($1, 'system', NULL, $2, 'system')
    `;

    await pool.query(systemMessageQuery, [
      conversationId,
      `Administrador asignado a la conversación`
    ]);

    res.json({
      success: true,
      conversation: result.rows[0],
      message: 'Conversación asignada correctamente'
    });
  } catch (error) {
    console.error('❌ Error asignando conversación:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

// Cerrar conversación con notas del administrador
const closeConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { adminNotes, satisfactionRating } = req.body;
    const adminId = req.user.idadmin;

    // Verificar que la conversación existe y el admin tiene permisos
    const checkQuery = `
      SELECT * FROM chat_conversations 
      WHERE id = $1 AND (admin_id = $2 OR admin_id IS NULL)
    `;
    
    const checkResult = await pool.query(checkQuery, [conversationId, adminId]);

    if (checkResult.rows.length === 0) {
      return res.status(403).json({ 
        error: 'No tienes permisos para cerrar esta conversación' 
      });
    }

    // Cerrar conversación
    const updateQuery = `
      UPDATE chat_conversations 
      SET 
        status = 'closed',
        admin_notes = $1,
        client_satisfaction_rating = $2,
        updated_at = NOW(),
        admin_id = COALESCE(admin_id, $3)
      WHERE id = $4
      RETURNING *
    `;

    const result = await pool.query(updateQuery, [
      adminNotes, 
      satisfactionRating, 
      adminId, 
      conversationId
    ]);

    // Registrar mensaje del sistema
    const systemMessageQuery = `
      INSERT INTO chat_messages (conversation_id, sender_type, sender_id, message, message_type)
      VALUES ($1, 'system', NULL, $2, 'system')
    `;

    const closeMessage = adminNotes 
      ? `Conversación cerrada por el administrador. Notas: ${adminNotes}`
      : 'Conversación cerrada por el administrador';

    await pool.query(systemMessageQuery, [conversationId, closeMessage]);

    res.json({
      success: true,
      conversation: result.rows[0],
      message: 'Conversación cerrada correctamente'
    });
  } catch (error) {
    console.error('❌ Error cerrando conversación:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

// Obtener métricas avanzadas
const getAdvancedMetrics = async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
    let dateFilter = '';
    switch (period) {
      case '1d':
        dateFilter = "DATE(created_at) = CURRENT_DATE";
        break;
      case '7d':
        dateFilter = "created_at >= CURRENT_DATE - INTERVAL '7 days'";
        break;
      case '30d':
        dateFilter = "created_at >= CURRENT_DATE - INTERVAL '30 days'";
        break;
      default:
        dateFilter = "created_at >= CURRENT_DATE - INTERVAL '7 days'";
    }

    const metricsQueries = [
      // Tiempo promedio de respuesta
      pool.query(`
        SELECT 
          AVG(EXTRACT(EPOCH FROM (first_admin_response - cc_created_at))) as avg_response_time_seconds
        FROM (
          SELECT 
            cc.id,
            cc.created_at as cc_created_at,
            MIN(cm.created_at) as first_admin_response
          FROM chat_conversations cc
          LEFT JOIN chat_messages cm ON cc.id = cm.conversation_id 
            AND cm.sender_type = 'admin'
          WHERE ${dateFilter.replace('created_at', 'cc.created_at')}
          GROUP BY cc.id, cc.created_at
          HAVING MIN(cm.created_at) IS NOT NULL
        ) response_times
      `),
      
      // Distribución por categorías
      pool.query(`
        SELECT 
          category,
          COUNT(*) as count,
          ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) as percentage
        FROM chat_conversations cc
        WHERE ${dateFilter.replace('created_at', 'cc.created_at')}
        GROUP BY category
        ORDER BY count DESC
      `),
      
      // Horarios más activos
      pool.query(`
        SELECT 
          EXTRACT(HOUR FROM cc.created_at) as hour,
          COUNT(*) as conversations_count
        FROM chat_conversations cc
        WHERE ${dateFilter.replace('created_at', 'cc.created_at')}
        GROUP BY EXTRACT(HOUR FROM cc.created_at)
        ORDER BY hour
      `),
      
      // Eficiencia de administradores
      pool.query(`
        SELECT 
          a.nombre,
          a.apellido,
          COUNT(cc.id) as conversations_handled,
          AVG(cc.client_satisfaction_rating) as avg_rating,
          COUNT(cm.id) as messages_sent
        FROM administrador a
        LEFT JOIN chat_conversations cc ON a.idadmin = cc.admin_id AND ${dateFilter.replace('created_at', 'cc.created_at')}
        LEFT JOIN chat_messages cm ON a.idadmin = cm.sender_id AND cm.sender_type = 'admin' 
          AND ${dateFilter.replace('created_at', 'cm.created_at')}
        GROUP BY a.idadmin, a.nombre, a.apellido
        HAVING COUNT(cc.id) > 0
        ORDER BY conversations_handled DESC
      `)
    ];

    const results = await Promise.all(metricsQueries);

    const metrics = {
      avg_response_time_minutes: results[0].rows[0]?.avg_response_time_seconds 
        ? Math.round(results[0].rows[0].avg_response_time_seconds / 60) 
        : null,
      category_distribution: results[1].rows,
      hourly_activity: results[2].rows,
      admin_performance: results[3].rows
    };

    res.json(metrics);
  } catch (error) {
    console.error('❌ Error obteniendo métricas avanzadas:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      details: error.message 
    });
  }
};

export {
  getActiveConversations,
  getChatStatistics,
  getConversationHistory,
  assignConversation,
  closeConversation,
  getAdvancedMetrics
};
