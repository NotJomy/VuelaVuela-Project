import express from "express";
import multer from "multer";
import {
  createAdmin,
  getAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin,
} from "../controllers/admin_controller.js";

const router = express.Router();
const upload = multer(); // Manejo de imágenes en memoria

// Crear admin
router.post("/", upload.single("imagen"), createAdmin);

// Obtener todos
router.get("/", getAdmins);

// Obtener uno
router.get("/:id", getAdminById);

// Actualizar
router.put("/:id", upload.single("imagen"), updateAdmin);

// Eliminar
router.delete("/:id", deleteAdmin);

export default router;
