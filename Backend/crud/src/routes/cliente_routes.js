import express from "express";
import multer from "multer";
import { createCliente, getClienteById, updateCliente } from "../controllers/cliente_controller.js";

const router = express.Router();

// Configuración de multer (memoria, no disco)
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post("/", upload.single("imagen"), createCliente);
router.get("/:id", getClienteById);
router.put("/:id", upload.single("imagen"), updateCliente);

export default router;
