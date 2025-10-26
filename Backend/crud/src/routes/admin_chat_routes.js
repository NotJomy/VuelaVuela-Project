import express from 'express';
import * as adminChatController from '../controllers/admin_chat_controller.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Middleware para verificar que el usuario es administrador
const requireAdmin = (req, res, next) => {
  if (!req.user || (req.user.tipo !== 'admin' && req.user.tipo !== 'root')) {
    return res.status(403).json({ 
      error: 'Acceso denegado. Se requieren permisos de administrador.',
      userType: req.user?.tipo,
      userId: req.user?.id
    });
  }
  next();
};

// Todas las rutas requieren autenticación y permisos de admin
router.use(verifyToken);
router.use(requireAdmin);

// === RUTAS PRINCIPALES ===

// GET /api/admin/chat/conversations - Obtener conversaciones activas
router.get('/conversations', adminChatController.getActiveConversations);

// GET /api/chat/admin/statistics - Obtener estadísticas del chat
router.get('/admin/statistics', adminChatController.getChatStatistics);

// GET /api/chat/conversation/:conversationId/history - Obtener historial de conversación
router.get('/conversation/:conversationId/history', adminChatController.getConversationHistory);

// POST /api/chat/conversation/:conversationId/assign - Asignar conversación a admin
router.post('/conversation/:conversationId/assign', adminChatController.assignConversation);

// POST /api/chat/conversation/:conversationId/close - Cerrar conversación
router.post('/conversation/:conversationId/close', adminChatController.closeConversation);

// GET /api/chat/admin/metrics - Obtener métricas avanzadas
router.get('/admin/metrics', adminChatController.getAdvancedMetrics);

export default router;