// Controladores REST para el sistema de chat
import pool from '../database.js';
import { executeQuery, executeMultipleQueries } from '../utils/dbUtils.js';

// Obtener conversaciones activas (para admins)
export const getActiveConversations = async (req, res) => {
  try {
    const result = await executeQuery(`
      SELECT * FROM chat_active_conversations_view
      ORDER BY priority DESC, updated_at DESC
    `, [], 'getActiveConversations');
    
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Error obteniendo conversaciones activas:', error);
    res.status(500).json({ error: 'Error al obtener conversaciones' });
  }
};

// Obtener historial de mensajes de una conversación
export const getConversationMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    
    const result = await executeQuery(`
      SELECT 
        cm.*,
        CASE 
          WHEN cm.sender_type = 'client' THEN c.nombre || ' ' || c.apellido
          WHEN cm.sender_type = 'admin' THEN a.nombre || ' ' || a.apellido
          ELSE 'Sistema'
        END as sender_name
      FROM chat_messages cm
      LEFT JOIN cliente c ON cm.sender_type = 'client' AND cm.sender_id = c.idcliente
      LEFT JOIN administrador a ON cm.sender_type = 'admin' AND cm.sender_id = a.idadmin
      WHERE cm.conversation_id = $1
      ORDER BY cm.created_at ASC
    `, [conversationId], `getConversationMessages(${conversationId})`);
    
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Error obteniendo mensajes:', error);
    res.status(500).json({ error: 'Error al obtener mensajes' });
  }
};

// Obtener respuestas automáticas
export const getAutomatedResponses = async (req, res) => {
  try {
    const result = await executeQuery(`
      SELECT id, category, question, response, menu_order
      FROM chat_automated_responses 
      WHERE is_active = true AND show_in_menu = true
      ORDER BY menu_order ASC
    `, [], 'getAutomatedResponses');
    
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Error obteniendo respuestas automáticas:', error);
    res.status(500).json({ error: 'Error al obtener respuestas automáticas' });
  }
};

// Obtener estadísticas del chat (para admins)
export const getChatStatistics = async (req, res) => {
  try {
    const result = await executeQuery('SELECT * FROM chat_statistics_view', [], 'getChatStatistics');
    
    res.json(result.rows[0] || {
      conversations_waiting: 0,
      conversations_active: 0,
      conversations_closed_today: 0,
      total_clients_today: 0,
      admins_active_today: 0,
      avg_satisfaction_rating: null
    });
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
};

// Obtener conversación activa de un cliente
export const getClientActiveConversation = async (req, res) => {
  try {
    const { clientId } = req.params;
    
    const result = await pool.query(`
      SELECT cc.*, 
             a.nombre as admin_nombre, 
             a.apellido as admin_apellido
      FROM chat_conversations cc
      LEFT JOIN administrador a ON cc.admin_id = a.idadmin
      WHERE cc.client_id = $1 AND cc.status IN ('waiting', 'active')
      ORDER BY cc.created_at DESC
      LIMIT 1
    `, [clientId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'No hay conversación activa' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('❌ Error obteniendo conversación del cliente:', error);
    res.status(500).json({ error: 'Error al obtener conversación' });
  }
};

// Crear nueva conversación (REST fallback)
export const createConversation = async (req, res) => {
  try {
    const { clientId, category = 'general', subject = null, priority = 'normal' } = req.body;
    
    // Verificar si ya tiene una conversación activa
    const existingResult = await pool.query(`
      SELECT id FROM chat_conversations 
      WHERE client_id = $1 AND status IN ('waiting', 'active')
    `, [clientId]);
    
    if (existingResult.rows.length > 0) {
      return res.status(400).json({ 
        error: 'Ya tienes una conversación activa',
        conversationId: existingResult.rows[0].id
      });
    }
    
    // Crear nueva conversación
    const result = await pool.query(`
      INSERT INTO chat_conversations (client_id, category, subject, priority, status)
      VALUES ($1, $2, $3, $4, 'waiting')
      RETURNING *
    `, [clientId, category, subject, priority]);
    
    res.status(201).json({
      conversation: result.rows[0],
      message: 'Conversación creada exitosamente'
    });
  } catch (error) {
    console.error('❌ Error creando conversación:', error);
    res.status(500).json({ error: 'Error al crear conversación' });
  }
};

// Cerrar conversación
export const closeConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { adminId, adminNotes, clientSatisfactionRating } = req.body;
    
    const result = await pool.query(`
      UPDATE chat_conversations 
      SET status = 'closed', 
          admin_notes = $1, 
          client_satisfaction_rating = $2,
          closed_at = NOW(), 
          updated_at = NOW()
      WHERE id = $3 AND (admin_id = $4 OR $4 IS NULL)
      RETURNING *
    `, [adminNotes, clientSatisfactionRating, conversationId, adminId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Conversación no encontrada o sin permisos' });
    }
    
    res.json({
      conversation: result.rows[0],
      message: 'Conversación cerrada exitosamente'
    });
  } catch (error) {
    console.error('❌ Error cerrando conversación:', error);
    res.status(500).json({ error: 'Error al cerrar conversación' });
  }
};

// Obtener usuarios online (para admins)
export const getOnlineUsers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        cou.*,
        CASE 
          WHEN cou.user_type = 'client' THEN c.nombre || ' ' || c.apellido
          WHEN cou.user_type = 'admin' THEN a.nombre || ' ' || a.apellido
        END as user_name,
        CASE 
          WHEN cou.user_type = 'client' THEN c.correo
          WHEN cou.user_type = 'admin' THEN a.correo
        END as user_email
      FROM chat_online_users cou
      LEFT JOIN cliente c ON cou.user_type = 'client' AND cou.user_id = c.idcliente
      LEFT JOIN administrador a ON cou.user_type = 'admin' AND cou.user_id = a.idadmin
      WHERE cou.last_seen > NOW() - INTERVAL '5 minutes'
      ORDER BY cou.last_seen DESC
    `);
    
    const stats = {
      total: result.rows.length,
      clients: result.rows.filter(u => u.user_type === 'client').length,
      admins: result.rows.filter(u => u.user_type === 'admin').length,
      users: result.rows
    };
    
    res.json(stats);
  } catch (error) {
    console.error('❌ Error obteniendo usuarios online:', error);
    res.status(500).json({ error: 'Error al obtener usuarios online' });
  }
};

// Búsqueda inteligente de respuestas automáticas
export const searchAutomatedResponses = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query || query.length < 3) {
      return res.status(400).json({ error: 'La consulta debe tener al menos 3 caracteres' });
    }
    
    const result = await pool.query(`
      SELECT id, category, question, response, menu_order,
             ts_rank(to_tsvector('spanish', question || ' ' || response), 
                     plainto_tsquery('spanish', $1)) as rank
      FROM chat_automated_responses 
      WHERE is_active = true 
      AND (
        to_tsvector('spanish', question || ' ' || response) @@ plainto_tsquery('spanish', $1)
        OR question ILIKE '%' || $1 || '%'
        OR response ILIKE '%' || $1 || '%'
        OR EXISTS (
          SELECT 1 FROM unnest(keywords) as keyword 
          WHERE keyword ILIKE '%' || $1 || '%'
        )
      )
      ORDER BY rank DESC, menu_order ASC
      LIMIT 5
    `, [query]);
    
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Error buscando respuestas automáticas:', error);
    res.status(500).json({ error: 'Error en la búsqueda' });
  }
};

// Gestión de respuestas automáticas (CRUD para admins)
export const createAutomatedResponse = async (req, res) => {
  try {
    const { 
      category, 
      question, 
      keywords, 
      response, 
      showInMenu = true, 
      menuOrder = 0,
      requiresAdminFollowup = false,
      createdBy 
    } = req.body;
    
    const result = await pool.query(`
      INSERT INTO chat_automated_responses 
      (category, question, keywords, response, show_in_menu, menu_order, requires_admin_followup, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [category, question, keywords, response, showInMenu, menuOrder, requiresAdminFollowup, createdBy]);
    
    res.status(201).json({
      response: result.rows[0],
      message: 'Respuesta automática creada exitosamente'
    });
  } catch (error) {
    console.error('❌ Error creando respuesta automática:', error);
    res.status(500).json({ error: 'Error al crear respuesta automática' });
  }
};

export const updateAutomatedResponse = async (req, res) => {
  try {
    const { responseId } = req.params;
    const { 
      category, 
      question, 
      keywords, 
      response, 
      showInMenu, 
      menuOrder,
      requiresAdminFollowup,
      isActive
    } = req.body;
    
    const result = await pool.query(`
      UPDATE chat_automated_responses 
      SET category = COALESCE($1, category),
          question = COALESCE($2, question),
          keywords = COALESCE($3, keywords),
          response = COALESCE($4, response),
          show_in_menu = COALESCE($5, show_in_menu),
          menu_order = COALESCE($6, menu_order),
          requires_admin_followup = COALESCE($7, requires_admin_followup),
          is_active = COALESCE($8, is_active),
          updated_at = NOW()
      WHERE id = $9
      RETURNING *
    `, [category, question, keywords, response, showInMenu, menuOrder, requiresAdminFollowup, isActive, responseId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Respuesta automática no encontrada' });
    }
    
    res.json({
      response: result.rows[0],
      message: 'Respuesta automática actualizada exitosamente'
    });
  } catch (error) {
    console.error('❌ Error actualizando respuesta automática:', error);
    res.status(500).json({ error: 'Error al actualizar respuesta automática' });
  }
};

export const deleteAutomatedResponse = async (req, res) => {
  try {
    const { responseId } = req.params;
    
    const result = await pool.query(`
      UPDATE chat_automated_responses 
      SET is_active = false, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `, [responseId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Respuesta automática no encontrada' });
    }
    
    res.json({
      response: result.rows[0],
      message: 'Respuesta automática desactivada exitosamente'
    });
  } catch (error) {
    console.error('❌ Error desactivando respuesta automática:', error);
    res.status(500).json({ error: 'Error al desactivar respuesta automática' });
  }
};