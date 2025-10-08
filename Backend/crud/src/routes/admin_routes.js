import express from "express";
import multer from "multer";
import { verifyToken, requireRole, requireRoot, requireAdminOrRoot } from "../middleware/auth.js";
import {
  createAdmin,
  getAdmins,
  getAdminById,
  updateAdmin,
  deleteAdmin,
  changeAdminPassword,
  checkProfileCompletion,
  completeProfile,
} from "../controllers/admin_controller.js";

const router = express.Router();
const upload = multer(); // Manejo de imágenes en memoria

// Crear admin - SOLO ROOT
router.post("/", upload.single("imagen"), verifyToken, requireRoot, createAdmin);

// Obtener todos - ROOT y ADMIN
router.get("/", verifyToken, requireAdminOrRoot, getAdmins);

// Obtener uno - ROOT y ADMIN
router.get("/:id", verifyToken, requireAdminOrRoot, getAdminById);

// Actualizar - ROOT puede actualizar cualquier admin, ADMIN solo puede actualizar su propio perfil
router.put("/:id", upload.single("imagen"), verifyToken, requireAdminOrRoot, updateAdmin);

// Eliminar - SOLO ROOT
router.delete("/:id", verifyToken, requireRoot, deleteAdmin);

// Cambiar contraseña - ROOT y ADMIN (pueden cambiar su propia contraseña)
router.put("/:id/change-password", verifyToken, requireAdminOrRoot, changeAdminPassword);

// Verificar si requiere completar perfil - ADMIN puede verificar su propio perfil
router.get("/:id/profile-completion", verifyToken, requireAdminOrRoot, checkProfileCompletion);

// Completar perfil (primera vez) - ADMIN puede completar su propio perfil
router.put("/:id/complete-profile", upload.single("imagen"), verifyToken, requireAdminOrRoot, completeProfile);

export default router;
