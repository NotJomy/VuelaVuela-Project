import express from "express";
import multer from "multer";
import {
  createCliente,
  getClientes,
  getClienteById,
  updateCliente,
  deleteCliente,
  loginCliente,
  changeClientePassword,
  getClienteCarrito,
  updateClienteCarrito,
  addVueloToCarrito,
  removeVueloFromCarrito,
  clearClienteCarrito,
} from "../controllers/cliente_controller.js";

const router = express.Router();
const upload = multer(); // Manejo de imágenes en memoria

// Login de cliente (POST)
router.post("/login", loginCliente);

// Crear cliente (POST)
router.post("/", upload.single("imagen"), createCliente);

// Obtener todos los clientes (GET)
router.get("/", getClientes);

// Obtener cliente por ID (GET)
router.get("/:id", getClienteById);

// Actualizar cliente (PUT)
router.put("/:id", upload.single("imagen"), updateCliente);

// Eliminar cliente (DELETE)
router.delete("/:id", deleteCliente);

// Cambiar contraseña de cliente (PUT)
router.put("/:id/change-password", changeClientePassword);

// =====================================================================================
// RUTAS DEL CARRITO DE COMPRAS
// =====================================================================================

// Obtener carrito del cliente (GET)
router.get("/:id/carrito", getClienteCarrito);

// Actualizar carrito completo del cliente (PUT)
router.put("/:id/carrito", updateClienteCarrito);

// Agregar vuelo al carrito (POST)
router.post("/:id/carrito/vuelo", addVueloToCarrito);

// Remover vuelo del carrito (DELETE)
router.delete("/:id/carrito/vuelo/:vueloId", removeVueloFromCarrito);

// Limpiar carrito completo (DELETE)
router.delete("/:id/carrito", clearClienteCarrito);

export default router;
