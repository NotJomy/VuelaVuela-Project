import express from 'express';
import * as notificationsController from '../controllers/notificationsController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Endpoints públicos (no requieren autenticación)
router.get('/subscription-status/:idcliente', notificationsController.getSubscriptionStatus);
router.put('/subscribe-public/:idcliente', notificationsController.subscribePublic);

// Endpoints con autenticación
router.get('/main/:idcliente', verifyToken, notificationsController.getMainPageNews);
router.get('/all/:idcliente', verifyToken, notificationsController.getAllClientNews);
router.put('/:idnotificacion/read', verifyToken, notificationsController.markAsRead);
router.put('/subscribe/:idcliente', verifyToken, notificationsController.toggleSubscription);

export default router;