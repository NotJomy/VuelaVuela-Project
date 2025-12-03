import pool from '../database.js';
import { executeQuery, executeMultipleQueries } from '../utils/dbUtils.js';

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
        c.imagen as client_image,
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

    const result = await executeQuery(query, queryParams, 'getActiveConversations');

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
    // Preparar consultas para ejecutar en batch
    const queries = [
      {
        text: `
          SELECT 
            COUNT(CASE WHEN status = 'waiting' THEN 1 END) as conversations_waiting,
            COUNT(CASE WHEN status = 'active' THEN 1 END) as conversations_active,
            COUNT(CASE WHEN status = 'closed' AND DATE(updated_at) = CURRENT_DATE THEN 1 END) as conversations_closed_today,
            COUNT(CASE WHEN DATE(created_at) = CURRENT_DATE THEN client_id END) as total_clients_today,
            AVG(CASE WHEN client_satisfaction_rating IS NOT NULL AND DATE(updated_at) >= CURRENT_DATE - INTERVAL '30 days' THEN client_satisfaction_rating END) as avg_satisfaction_rating,
            COUNT(*) as total_conversations
          FROM chat_conversations
        `,
        params: [],
        name: 'getChatStatistics-main'
      },
      {
        text: `
          SELECT COUNT(DISTINCT sender_id) as count 
          FROM chat_messages 
          WHERE sender_type = 'admin' 
          AND DATE(created_at) = CURRENT_DATE
        `,
        params: [],
        name: 'getChatStatistics-admins'
      }
    ];

    const results = await executeMultipleQueries(queries);
    
    const row = results[0].rows[0];
    const adminActiveResult = results[1];
    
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

    // Preparar consultas para ejecutar en batch
    const queries = [
      {
        text: `
          SELECT 
            cc.*,
            c.nombre as client_name,
            c.apellido as client_lastname,
            c.correo as client_email,
            c.imagen as client_image,
            a.nombre as admin_name,
            a.apellido as admin_lastname
          FROM chat_conversations cc
          LEFT JOIN cliente c ON cc.client_id = c.idcliente
          LEFT JOIN administrador a ON cc.admin_id = a.idadmin
          WHERE cc.id = $1
        `,
        params: [conversationId],
        name: 'getConversationHistory-conversation'
      },
      {
        text: `
          SELECT 
            cm.*,
            CASE 
              WHEN cm.sender_type = 'client' THEN CONCAT(c.nombre, ' ', c.apellido)
              WHEN cm.sender_type = 'admin' THEN CONCAT(a.nombre, ' ', a.apellido)
              ELSE 'Sistema'
            END as sender_name
          FROM chat_messages cm
          LEFT JOIN cliente c ON cm.sender_type = 'client' AND cm.sender_id = c.idcliente
          LEFT JOIN administrador a ON cm.sender_type = 'admin' AND cm.sender_id = a.idadmin
          WHERE cm.conversation_id = $1
          ORDER BY cm.created_at ASC
        `,
        params: [conversationId],
        name: 'getConversationHistory-messages'
      }
    ];

    const results = await executeMultipleQueries(queries);
    
    if (results[0].rows.length === 0) {
      return res.status(404).json({ error: 'Conversación no encontrada' });
    }

    res.json({
      conversation: results[0].rows[0],
      messages: results[1].rows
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

    // Preparar consultas para ejecutar en batch usando transacción
    const queries = [
      {
        text: `
          SELECT * FROM chat_conversations 
          WHERE id = $1 AND (status = 'waiting' OR admin_id IS NULL)
        `,
        params: [conversationId],
        name: 'assignConversation-check'
      },
      {
        text: `
          UPDATE chat_conversations 
          SET admin_id = $1, status = 'active', updated_at = NOW()
          WHERE id = $2
          RETURNING *
        `,
        params: [adminId, conversationId],
        name: 'assignConversation-update'
      },
      {
        text: `
          INSERT INTO chat_messages (conversation_id, sender_type, sender_id, message, message_type)
          VALUES ($1, 'system', NULL, $2, 'system')
        `,
        params: [conversationId, `Administrador asignado a la conversación`],
        name: 'assignConversation-message'
      }
    ];

    const results = await executeMultipleQueries(queries);
    
    if (results[0].rows.length === 0) {
      return res.status(400).json({ 
        error: 'Conversación no disponible o ya asignada' 
      });
    }

    res.json({
      success: true,
      conversation: results[1].rows[0],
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

    const closeMessage = adminNotes 
      ? `Conversación cerrada por el administrador. Notas: ${adminNotes}`
      : 'Conversación cerrada por el administrador';

    // Preparar consultas para ejecutar en batch usando transacción
    const queries = [
      {
        text: `
          SELECT * FROM chat_conversations 
          WHERE id = $1 AND (admin_id = $2 OR admin_id IS NULL)
        `,
        params: [conversationId, adminId],
        name: 'closeConversation-check'
      },
      {
        text: `
          UPDATE chat_conversations 
          SET 
            status = 'closed',
            admin_notes = $1,
            client_satisfaction_rating = $2,
            updated_at = NOW(),
            admin_id = COALESCE(admin_id, $3)
          WHERE id = $4
          RETURNING *
        `,
        params: [adminNotes, satisfactionRating, adminId, conversationId],
        name: 'closeConversation-update'
      },
      {
        text: `
          INSERT INTO chat_messages (conversation_id, sender_type, sender_id, message, message_type)
          VALUES ($1, 'system', NULL, $2, 'system')
        `,
        params: [conversationId, closeMessage],
        name: 'closeConversation-message'
      }
    ];

    const results = await executeMultipleQueries(queries);

    if (results[0].rows.length === 0) {
      return res.status(403).json({ 
        error: 'No tienes permisos para cerrar esta conversación' 
      });
    }

    res.json({
      success: true,
      conversation: results[1].rows[0],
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

    // Preparar todas las consultas para ejecutar en batch
    const queries = [
      // Tiempo promedio de respuesta
      {
        text: `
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
        `,
        params: [],
        name: 'getAdvancedMetrics-response-time'
      },
      
      // Distribución por categorías
      {
        text: `
          SELECT 
            category,
            COUNT(*) as count,
            ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) as percentage
          FROM chat_conversations cc
          WHERE ${dateFilter.replace('created_at', 'cc.created_at')}
          GROUP BY category
          ORDER BY count DESC
        `,
        params: [],
        name: 'getAdvancedMetrics-categories'
      },
      
      // Horarios más activos
      {
        text: `
          SELECT 
            EXTRACT(HOUR FROM cc.created_at) as hour,
            COUNT(*) as conversations_count
          FROM chat_conversations cc
          WHERE ${dateFilter.replace('created_at', 'cc.created_at')}
          GROUP BY EXTRACT(HOUR FROM cc.created_at)
          ORDER BY hour
        `,
        params: [],
        name: 'getAdvancedMetrics-hourly'
      },
      
      // Eficiencia de administradores
      {
        text: `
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
        `,
        params: [],
        name: 'getAdvancedMetrics-admin-performance'
      }
    ];

    const results = await executeMultipleQueries(queries);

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

// Marcar mensajes como leídos por el admin
const markMessagesAsRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const adminId = req.user.idadmin;

    if (!conversationId) {
      return res.status(400).json({ error: 'ID de conversación requerido' });
    }

    // Marcar como leídos todos los mensajes de clientes en esta conversación
    const updateQuery = `
      UPDATE chat_messages
      SET is_read = true
      WHERE conversation_id = $1 
        AND sender_type = 'client'
        AND is_read = false
    `;

    const result = await executeQuery(updateQuery, [conversationId]);

    console.log(`✅ Mensajes marcados como leídos en conversación ${conversationId} por admin ${adminId}`);

    res.json({ 
      success: true,
      messagesMarked: result.rowCount 
    });

  } catch (error) {
    console.error('❌ Error marcando mensajes como leídos:', error);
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
  getAdvancedMetrics,
  markMessagesAsRead
};
