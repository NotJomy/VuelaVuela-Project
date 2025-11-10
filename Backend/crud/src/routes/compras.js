import express from 'express';
import * as comprasController from '../controllers/comprasController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// Crear una compra
router.post('/', comprasController.crearCompra);

// Obtener compras de un cliente
router.get('/cliente/:idcliente', comprasController.getComprasByCliente);

// Cancelar una compra
router.put('/:idcompra/cancelar', comprasController.cancelarCompra);

export default router;
