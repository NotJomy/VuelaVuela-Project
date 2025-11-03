// Socket.io handlers para el sistema de chat
import jwt from 'jsonwebtoken';
import pool from '../database.js';
import { executeQuery, executeMultipleQueries } from '../utils/dbUtils.js';
import { v4 as uuidv4 } from 'uuid';

// Almacenar usuarios conectados en memoria (en producción usar Redis)
const connectedUsers = new Map();
const adminUsers = new Map();

export function setupSocketHandlers(io) {
  console.log('🔌 Configurando handlers de Socket.io para chat...');

  // Middleware de autenticación
  io.use(async (socket, next) => {
    try {
      console.log('🔐 Nuevo intento de conexión Socket.io:', socket.id);
      const token = socket.handshake.auth.token;
      
      if (!token) {
        console.log('❌ Token no proporcionado en handshake.auth.token');
        console.log('📋 Handshake completo:', socket.handshake);
        return next(new Error('Token de autenticación requerido'));
      }

      console.log('🔑 Token recibido:', token ? `${token.substring(0, 50)}...` : 'NULO');
      console.log('🔑 JWT_SECRET disponible:', process.env.JWT_SECRET ? 'SÍ' : 'NO');
      
      // Verificar JWT
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('✅ Token verificado para usuario:', decoded);
      
      // Mapear el rol del JWT a userType
      let userType;
      if (decoded.rol === 'admin' || decoded.rol === 'root') {
        userType = 'admin';
      } else if (decoded.tabla === 'cliente') {
        userType = 'client';
      } else {
        console.log('❌ Tipo de usuario no válido en token:', decoded);
        return next(new Error('Tipo de usuario no válido'));
      }
      
      console.log(`🔍 Buscando usuario con ID: ${decoded.id}, tipo: ${userType}, tabla: ${decoded.tabla}`);
      
      // Obtener información del usuario
      const userInfo = await getUserInfo(decoded.id, userType);
      
      if (!userInfo) {
        console.log('❌ Usuario no encontrado en base de datos');
        console.log('📋 Datos del token decodificado:', decoded);
        return next(new Error('Usuario no encontrado'));
      }

      // Agregar información del usuario al socket
      socket.userId = decoded.id;
      socket.userType = userType; // 'client' o 'admin'
      socket.userInfo = userInfo;
      
      console.log(`✅ Usuario autenticado: ${userInfo.nombre} (${userType})`);
      next();
    } catch (error) {
      console.error('❌ Error de autenticación Socket.io:', error.message);
      console.error('❌ Tipo de error:', error.name);
      console.error('❌ Stack trace:', error.stack);
      
      // Proporcionar error más específico
      if (error.name === 'TokenExpiredError') {
        return next(new Error('Token expirado'));
      } else if (error.name === 'JsonWebTokenError') {
        return next(new Error('Token malformado'));
      } else if (error.name === 'NotBeforeError') {
        return next(new Error('Token no es válido todavía'));
      } else {
        return next(new Error('Token inválido'));
      }
    }
  });

  // Manejar conexiones
  io.on('connection', (socket) => {
    console.log(`🔗 Usuario conectado: ${socket.userInfo.nombre} (${socket.userType}) - Socket: ${socket.id}`);
    
    // Registrar usuario conectado
    registerConnectedUser(socket);
    
    // Enviar lista de usuarios online a los admins
    broadcastOnlineUsers();

    // Handlers de eventos del chat
    setupChatHandlers(socket, io);
    
    // Manejar desconexión
    socket.on('disconnect', () => {
      console.log(`🔌 Usuario desconectado: ${socket.userInfo.nombre} (${socket.userType})`);
      unregisterConnectedUser(socket);
      broadcastOnlineUsers();
    });
  });

  // Limpiar usuarios desconectados cada 5 minutos
  setInterval(() => {
    cleanupOfflineUsers();
  }, 5 * 60 * 1000);
}

function setupChatHandlers(socket, io) {
  // Cliente inicia una conversación
  socket.on('client:start_conversation', async (data) => {
    try {
      console.log(`💬 Cliente ${socket.userInfo.nombre} inicia conversación:`, data);
      
      // Verificar si ya tiene una conversación activa
      const existingConversation = await getActiveConversation(socket.userId);
      
      if (existingConversation) {
        // Unirse a la conversación existente
        socket.join(`conversation_${existingConversation.id}`);
        socket.emit('conversation:joined', {
          conversationId: existingConversation.id,
          status: existingConversation.status,
          messages: await getConversationMessages(existingConversation.id)
        });
        return;
      }

      // Crear nueva conversación
      const conversation = await createConversation({
        clientId: socket.userId,
        category: data.category || 'general',
        subject: data.subject || null,
        priority: data.priority || 'normal'
      });

      // Unirse a la sala de conversación
      socket.join(`conversation_${conversation.id}`);
      
      // Notificar al cliente
      socket.emit('conversation:created', {
        conversationId: conversation.id,
        status: 'waiting',
        message: 'Conversación iniciada. Un agente se conectará pronto.'
      });

      // Notificar a todos los admins online
      socket.to('admins_room').emit('conversation:new', {
        conversationId: conversation.id,
        client: socket.userInfo,
        category: data.category,
        subject: data.subject,
        priority: data.priority,
        createdAt: new Date()
      });

      console.log(`✅ Conversación ${conversation.id} creada para cliente ${socket.userInfo.nombre}`);
    } catch (error) {
      console.error('❌ Error creando conversación:', error);
      socket.emit('error', { message: 'Error al iniciar conversación' });
    }
  });

  // Admin se une a una conversación
  socket.on('admin:join_conversation', async (data) => {
    try {
      const { conversationId } = data;
      
      if (socket.userType !== 'admin') {
        socket.emit('error', { message: 'Solo los administradores pueden unirse a conversaciones' });
        return;
      }

      console.log(`👨‍💼 Admin ${socket.userInfo.nombre} se une a conversación ${conversationId}`);

      // Actualizar conversación
      await assignAdminToConversation(conversationId, socket.userId);
      
      // Unirse a la sala
      socket.join(`conversation_${conversationId}`);
      
      // Obtener mensajes de la conversación
      const messages = await getConversationMessages(conversationId);
      
      // Notificar al admin
      socket.emit('conversation:joined', {
        conversationId,
        status: 'active',
        messages
      });

      // Notificar al cliente que un admin se unió
      socket.to(`conversation_${conversationId}`).emit('admin:joined', {
        admin: {
          nombre: socket.userInfo.nombre,
          apellido: socket.userInfo.apellido
        },
        message: `${socket.userInfo.nombre} se ha unido a la conversación`
      });

      console.log(`✅ Admin ${socket.userInfo.nombre} asignado a conversación ${conversationId}`);
    } catch (error) {
      console.error('❌ Error uniendo admin a conversación:', error);
      socket.emit('error', { message: 'Error al unirse a la conversación' });
    }
  });

  // Enviar mensaje
  socket.on('message:send', async (data) => {
    try {
      const { conversationId, message, messageType = 'text' } = data;
      
      console.log(`📤 ${socket.userType} ${socket.userInfo.nombre} envía mensaje en conversación ${conversationId}`);

      // Guardar mensaje en la base de datos
      const savedMessage = await saveMessage({
        conversationId,
        senderType: socket.userType,
        senderId: socket.userId,
        message,
        messageType
      });

      // Preparar datos del mensaje para enviar
      const messageData = {
        id: savedMessage.id,
        conversationId,
        senderType: socket.userType,
        senderId: socket.userId,
        senderName: `${socket.userInfo.nombre} ${socket.userInfo.apellido}`,
        message,
        messageType,
        createdAt: savedMessage.created_at,
        isRead: false
      };

      // Enviar mensaje a todos en la conversación
      io.to(`conversation_${conversationId}`).emit('message:received', messageData);

      // Marcar mensaje como entregado
      socket.emit('message:sent', {
        messageId: savedMessage.id,
        conversationId,
        status: 'sent'
      });

      console.log(`✅ Mensaje ${savedMessage.id} enviado en conversación ${conversationId}`);
    } catch (error) {
      console.error('❌ Error enviando mensaje:', error);
      socket.emit('error', { message: 'Error al enviar mensaje' });
    }
  });

  // Marcar mensajes como leídos
  socket.on('message:mark_read', async (data) => {
    try {
      const { conversationId, messageIds } = data;
      
      await markMessagesAsRead(messageIds, socket.userId);
      
      // Notificar a otros usuarios en la conversación
      socket.to(`conversation_${conversationId}`).emit('messages:read', {
        messageIds,
        readBy: socket.userId,
        readByName: `${socket.userInfo.nombre} ${socket.userInfo.apellido}`
      });

      console.log(`✅ Mensajes marcados como leídos por ${socket.userInfo.nombre}`);
    } catch (error) {
      console.error('❌ Error marcando mensajes como leídos:', error);
    }
  });

  // Admin cierra conversación
  socket.on('admin:close_conversation', async (data) => {
    try {
      const { conversationId, adminNotes } = data;
      
      if (socket.userType !== 'admin') {
        socket.emit('error', { message: 'Solo los administradores pueden cerrar conversaciones' });
        return;
      }

      await closeConversation(conversationId, socket.userId, adminNotes);
      
      // Notificar a todos en la conversación
      io.to(`conversation_${conversationId}`).emit('conversation:closed', {
        conversationId,
        closedBy: `${socket.userInfo.nombre} ${socket.userInfo.apellido}`,
        adminNotes
      });

      console.log(`✅ Conversación ${conversationId} cerrada por ${socket.userInfo.nombre}`);
    } catch (error) {
      console.error('❌ Error cerrando conversación:', error);
      socket.emit('error', { message: 'Error al cerrar conversación' });
    }
  });

  // Admin solicita lista de conversaciones
  socket.on('admin:get_conversations', async () => {
    try {
      if (socket.userType !== 'admin') {
        socket.emit('error', { message: 'Solo los administradores pueden ver conversaciones' });
        return;
      }

      const conversations = await getActiveConversations();
      
      socket.emit('conversations:list', conversations);
      
      console.log(`✅ Lista de conversaciones enviada a admin ${socket.userInfo.nombre}`);
    } catch (error) {
      console.error('❌ Error obteniendo conversaciones:', error);
      socket.emit('error', { message: 'Error al obtener conversaciones' });
    }
  });

  // Solicitar respuestas automáticas
  socket.on('client:get_automated_responses', async () => {
    try {
      const responses = await getAutomatedResponses();
      socket.emit('automated_responses:list', responses);
    } catch (error) {
      console.error('❌ Error obteniendo respuestas automáticas:', error);
      socket.emit('error', { message: 'Error al obtener respuestas automáticas' });
    }
  });

  // Enviar respuesta automática
  socket.on('client:send_automated_response', async (data) => {
    try {
      const { responseId } = data;
      
      // Obtener la respuesta automática
      const response = await getAutomatedResponseById(responseId);
      
      if (!response) {
        socket.emit('error', { message: 'Respuesta automática no encontrada' });
        return;
      }

      // Buscar o crear conversación
      let conversation = await getActiveConversation(socket.userId);
      
      if (!conversation) {
        conversation = await createConversation({
          clientId: socket.userId,
          category: response.category,
          subject: response.question,
          priority: 'normal'
        });
        
        socket.join(`conversation_${conversation.id}`);
      }

      // Guardar la pregunta del cliente
      await saveMessage({
        conversationId: conversation.id,
        senderType: 'client',
        senderId: socket.userId,
        message: response.question,
        messageType: 'text'
      });

      // Guardar la respuesta automática
      const savedResponse = await saveMessage({
        conversationId: conversation.id,
        senderType: 'system',
        senderId: 0, // Sistema
        message: response.response,
        messageType: 'automated',
        isAutomated: true
      });

      // Incrementar contador de uso
      await incrementResponseUsage(responseId);

      // Enviar mensajes al cliente
      socket.emit('message:received', {
        id: savedResponse.id,
        conversationId: conversation.id,
        senderType: 'system',
        senderName: 'VuelaVuela Bot',
        message: response.response,
        messageType: 'automated',
        createdAt: savedResponse.created_at,
        isRead: false
      });

      // Si requiere seguimiento de admin, notificar
      if (response.requires_admin_followup) {
        socket.to('admins_room').emit('conversation:needs_attention', {
          conversationId: conversation.id,
          client: socket.userInfo,
          reason: 'Respuesta automática requiere seguimiento'
        });
      }

      console.log(`🤖 Respuesta automática enviada: ${response.question}`);
    } catch (error) {
      console.error('❌ Error enviando respuesta automática:', error);
      socket.emit('error', { message: 'Error al enviar respuesta automática' });
    }
  });

  // Admins se unen a la sala de administradores
  if (socket.userType === 'admin') {
    socket.join('admins_room');
    console.log(`👨‍💼 Admin ${socket.userInfo.nombre} unido a sala de administradores`);
  }
}

// Funciones auxiliares
async function getUserInfo(userId, userType) {
  let client;
  try {
    console.log(`🔍 Buscando información para userId: ${userId}, userType: ${userType}`);
    
    // Usar una sola conexión del pool para evitar exhaustion
    client = await pool.connect();
    
    if (userType === 'client') {
      const query = 'SELECT idcliente as id, nombre, apellido, correo FROM cliente WHERE idcliente = $1';
      const result = await client.query(query, [userId]);
      console.log(`👤 Cliente encontrado:`, result.rows[0] || 'No encontrado');
      return result.rows[0] || null;
    } else if (userType === 'admin') {      // Primero buscar en tabla administrador
      let result = await client.query('SELECT idadmin as id, nombre, apellido, correo FROM administrador WHERE idadmin = $1', [userId]);
      console.log(`👨‍💼 Admin en tabla administrador:`, result.rows[0] || 'No encontrado');
      
      if (result.rows.length === 0) {
        // Si no se encuentra, buscar en tabla root (sin columna correo)
        result = await client.query('SELECT idroot as id, usuario as nombre, \'Admin\' as apellido, \'root@vuelavuela.com\' as correo FROM root WHERE idroot = $1', [userId]);
        console.log(`� Root en tabla root:`, result.rows[0] || 'No encontrado');
      }
      
      return result.rows[0] || null;
    } else {
      console.log(`❌ Tipo de usuario no válido: ${userType}`);
      return null;
    }
  } catch (error) {
    console.error('❌ Error obteniendo información del usuario:', error);
    console.error('❌ Query userId:', userId, 'userType:', userType);
    return null;
  } finally {
    // Asegurar que la conexión se libere siempre
    if (client) {
      client.release();
    }
  }
}

function registerConnectedUser(socket) {
  const userData = {
    socketId: socket.id,
    userId: socket.userId,
    userType: socket.userType,
    userInfo: socket.userInfo,
    connectedAt: new Date(),
    lastSeen: new Date()
  };

  if (socket.userType === 'admin') {
    adminUsers.set(socket.userId, userData);
  } else {
    connectedUsers.set(socket.userId, userData);
  }

  // Guardar en base de datos
  saveOnlineUser(userData);
}

function unregisterConnectedUser(socket) {
  if (socket.userType === 'admin') {
    adminUsers.delete(socket.userId);
  } else {
    connectedUsers.delete(socket.userId);
  }

  // Remover de base de datos
  removeOnlineUser(socket.id);
}

function broadcastOnlineUsers() {
  const onlineStats = {
    clients: connectedUsers.size,
    admins: adminUsers.size,
    total: connectedUsers.size + adminUsers.size
  };

  // Enviar estadísticas a admins
  adminUsers.forEach(admin => {
    if (admin.socketId) {
      // Aquí podrías emitir las estadísticas a cada admin
    }
  });
}

async function saveOnlineUser(userData) {
  try {
    await pool.query(`
      INSERT INTO chat_online_users (user_type, user_id, socket_id, connected_at, last_seen)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (socket_id) 
      DO UPDATE SET last_seen = $5
    `, [
      userData.userType,
      userData.userId,
      userData.socketId,
      userData.connectedAt,
      userData.lastSeen
    ]);
  } catch (error) {
    console.error('❌ Error guardando usuario online:', error);
  }
}

async function removeOnlineUser(socketId) {
  try {
    await pool.query('DELETE FROM chat_online_users WHERE socket_id = $1', [socketId]);
  } catch (error) {
    console.error('❌ Error removiendo usuario online:', error);
  }
}

async function cleanupOfflineUsers() {
  try {
    await pool.query('DELETE FROM chat_online_users WHERE last_seen < NOW() - INTERVAL \'5 minutes\'');
    console.log('🧹 Limpieza de usuarios offline completada');
  } catch (error) {
    console.error('❌ Error en limpieza de usuarios offline:', error);
  }
}

// Funciones de base de datos para conversaciones
async function createConversation(data) {
  try {
    const result = await pool.query(`
      INSERT INTO chat_conversations (client_id, category, subject, priority, status)
      VALUES ($1, $2, $3, $4, 'waiting')
      RETURNING *
    `, [data.clientId, data.category, data.subject, data.priority]);
    
    return result.rows[0];
  } catch (error) {
    console.error('❌ Error creando conversación:', error);
    throw error;
  }
}

async function getActiveConversation(clientId) {
  try {
    const result = await pool.query(`
      SELECT * FROM chat_conversations 
      WHERE client_id = $1 AND status IN ('waiting', 'active')
      ORDER BY created_at DESC
      LIMIT 1
    `, [clientId]);
    
    return result.rows[0] || null;
  } catch (error) {
    console.error('❌ Error obteniendo conversación activa:', error);
    throw error;
  }
}

async function assignAdminToConversation(conversationId, adminId) {
  try {
    await pool.query(`
      UPDATE chat_conversations 
      SET admin_id = $1, status = 'active', updated_at = NOW()
      WHERE id = $2
    `, [adminId, conversationId]);
  } catch (error) {
    console.error('❌ Error asignando admin a conversación:', error);
    throw error;
  }
}

async function saveMessage(data) {
  try {
    const result = await pool.query(`
      INSERT INTO chat_messages (conversation_id, sender_type, sender_id, message, message_type, is_automated)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [
      data.conversationId,
      data.senderType,
      data.senderId,
      data.message,
      data.messageType,
      data.isAutomated || false
    ]);
    
    return result.rows[0];
  } catch (error) {
    console.error('❌ Error guardando mensaje:', error);
    throw error;
  }
}

async function getConversationMessages(conversationId) {
  try {
    const result = await pool.query(`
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
    `, [conversationId]);
    
    return result.rows;
  } catch (error) {
    console.error('❌ Error obteniendo mensajes de conversación:', error);
    throw error;
  }
}

async function markMessagesAsRead(messageIds, userId) {
  try {
    await pool.query(`
      UPDATE chat_messages 
      SET is_read = true 
      WHERE id = ANY($1::int[])
    `, [messageIds]);
  } catch (error) {
    console.error('❌ Error marcando mensajes como leídos:', error);
    throw error;
  }
}

async function closeConversation(conversationId, adminId, adminNotes) {
  try {
    await pool.query(`
      UPDATE chat_conversations 
      SET status = 'closed', admin_notes = $1, closed_at = NOW(), updated_at = NOW()
      WHERE id = $2 AND admin_id = $3
    `, [adminNotes, conversationId, adminId]);
  } catch (error) {
    console.error('❌ Error cerrando conversación:', error);
    throw error;
  }
}

async function getActiveConversations() {
  try {
    const result = await pool.query(`
      SELECT * FROM chat_active_conversations_view
      ORDER BY priority DESC, updated_at DESC
    `);
    
    return result.rows;
  } catch (error) {
    console.error('❌ Error obteniendo conversaciones activas:', error);
    throw error;
  }
}

async function getAutomatedResponses() {
  try {
    const result = await pool.query(`
      SELECT * FROM chat_automated_responses 
      WHERE is_active = true AND show_in_menu = true
      ORDER BY menu_order ASC
    `);
    
    return result.rows;
  } catch (error) {
    console.error('❌ Error obteniendo respuestas automáticas:', error);
    throw error;
  }
}

async function getAutomatedResponseById(responseId) {
  try {
    const result = await pool.query(`
      SELECT * FROM chat_automated_responses 
      WHERE id = $1 AND is_active = true
    `, [responseId]);
    
    return result.rows[0] || null;
  } catch (error) {
    console.error('❌ Error obteniendo respuesta automática:', error);
    throw error;
  }
}

async function incrementResponseUsage(responseId) {
  try {
    await pool.query(`
      UPDATE chat_automated_responses 
      SET usage_count = usage_count + 1, updated_at = NOW()
      WHERE id = $1
    `, [responseId]);
  } catch (error) {
    console.error('❌ Error incrementando uso de respuesta:', error);
  }
}