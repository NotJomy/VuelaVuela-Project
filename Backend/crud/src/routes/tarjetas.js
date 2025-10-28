import express from 'express';
import TarjetasController from '../controllers/tarjetas_controller.js';

const router = express.Router();

// Middleware de autenticación (ajustar según tu implementación)
const authenticateToken = (req, res, next) => {
    // Aquí deberías implementar tu lógica de autenticación
    // Por ahora, asumimos que el usuario está autenticado y su ID viene en el body
    next();
};

// Crear nueva tarjeta
router.post('/', authenticateToken, TarjetasController.crearTarjeta);

// Obtener tarjetas de un cliente
router.get('/cliente/:idcliente', authenticateToken, TarjetasController.obtenerTarjetas);

// Eliminar tarjeta
router.delete('/:idmetodo', authenticateToken, TarjetasController.eliminarTarjeta);

export default router;