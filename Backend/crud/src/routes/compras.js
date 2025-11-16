import express from 'express';
import * as comprasController from '../controllers/comprasController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Rutas públicas para check-in (no requieren autenticación)
router.get('/codigo/:codigo', comprasController.getCompraByCodigo);
router.get('/documento/:documento', comprasController.getComprasByDocumento);

// Las demás rutas requieren autenticación
router.use(verifyToken);

// Crear una compra
router.post('/', comprasController.crearCompra);

// Obtener compras de un cliente
router.get('/cliente/:idcliente', comprasController.getComprasByCliente);

// Buscar compra por código (para check-in)
router.get('/codigo/:codigo', comprasController.getCompraByCodigo);

// Buscar compras por documento de viajero (para check-in)
router.get('/documento/:documento', comprasController.getComprasByDocumento);

// Cancelar una compra
router.put('/:idcompra/cancelar', comprasController.cancelarCompra);

export default router;
