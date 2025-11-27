import express from 'express';
import { verificarCheckinRealizado, registrarCheckin, obtenerCheckinsCliente } from '../controllers/checkinController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Verificar si ya se realizó check-in
router.get('/verificar/:idvuelo/:idcliente', verifyToken, verificarCheckinRealizado);

// Registrar check-in y enviar PDF por correo
router.post('/registrar', verifyToken, registrarCheckin);

// Obtener historial de check-ins de un cliente
router.get('/cliente/:idcliente', verifyToken, obtenerCheckinsCliente);

export default router;
