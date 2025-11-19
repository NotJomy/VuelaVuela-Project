import express from 'express';
import * as reservasController from '../controllers/reservasController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Crear una reserva
router.post('/', reservasController.crearReserva);

// Obtener reservas de un cliente
router.get('/cliente/:idcliente', reservasController.getReservasByCliente);

// Verificar y actualizar reservas vencidas de un cliente
router.put('/cliente/:idcliente/verificar-vencidas', reservasController.verificarReservasVencidas);

// Cancelar una reserva
router.put('/:idreserva/cancelar', reservasController.cancelarReserva);

// Confirmar una reserva (convertir a compra)
router.post('/:idreserva/confirmar', reservasController.confirmarReserva);

export default router;
