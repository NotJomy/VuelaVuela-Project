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

export default router;
