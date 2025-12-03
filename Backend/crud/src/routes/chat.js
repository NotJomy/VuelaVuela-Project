// Rutas para el sistema de chat
import { Router } from 'express';
import * as chatController from '../controllers/chat_controller.js';
import * as adminChatController from '../controllers/admin_chat_controller.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

// Middleware para verificar que el usuario es administrador
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.rol !== 'admin') {
    return res.status(403).json({ 
      error: 'Acceso denegado. Se requieren permisos de administrador.' 
    });
  }
  next();
};

// Rutas públicas (requieren autenticación básica)
router.get('/automated-responses', chatController.getAutomatedResponses);
router.get('/automated-responses/search', chatController.searchAutomatedResponses);

// Rutas para clientes
router.get('/client/:clientId/conversation', verifyToken, chatController.getClientActiveConversation);
router.post('/conversations', verifyToken, chatController.createConversation);
router.get('/conversations/:conversationId/messages', verifyToken, chatController.getConversationMessages);

// === RUTAS DEL PANEL DE ADMINISTRACIÓN ===

// Conversaciones activas para el panel de admin
router.get('/conversations/active', verifyToken, requireAdmin, adminChatController.getActiveConversations);

// Estadísticas completas del chat
router.get('/admin/statistics', verifyToken, requireAdmin, adminChatController.getChatStatistics);

// Usuarios online
router.get('/admin/online-users', verifyToken, requireAdmin, chatController.getOnlineUsers);

// Historial de conversación específica
router.get('/conversation/:conversationId/history', verifyToken, requireAdmin, adminChatController.getConversationHistory);

// Asignar conversación a administrador
router.post('/conversation/:conversationId/assign', verifyToken, requireAdmin, adminChatController.assignConversation);

// Cerrar conversación desde panel de admin
router.post('/conversation/:conversationId/close', verifyToken, requireAdmin, adminChatController.closeConversation);

// Marcar mensajes como leídos
router.post('/conversations/:conversationId/mark-read', verifyToken, requireAdmin, adminChatController.markMessagesAsRead);

// Métricas avanzadas
router.get('/admin/metrics', verifyToken, requireAdmin, adminChatController.getAdvancedMetrics);

// CRUD para respuestas automáticas (solo admins)
router.post('/admin/automated-responses', verifyToken, requireAdmin, chatController.createAutomatedResponse);
router.put('/admin/automated-responses/:responseId', verifyToken, requireAdmin, chatController.updateAutomatedResponse);
router.delete('/admin/automated-responses/:responseId', verifyToken, requireAdmin, chatController.deleteAutomatedResponse);

export default router;