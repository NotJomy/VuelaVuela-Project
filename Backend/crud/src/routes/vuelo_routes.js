import express from "express";
import { getVuelos, getVuelo, addVuelo, editVuelo, removeVuelo, searchVuelos } from "../controllers/vuelo_controller.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Rutas públicas (solo lectura)
router.get("/", getVuelos);
router.get("/search", searchVuelos);  // Debe estar antes de /:id para evitar conflictos
router.get("/:id", getVuelo);

// Rutas protegidas para admin/root
router.post("/", verifyToken, requireAdmin, addVuelo);
router.put("/:id", verifyToken, requireAdmin, editVuelo);
router.delete("/:id", verifyToken, requireAdmin, removeVuelo);

export default router;
