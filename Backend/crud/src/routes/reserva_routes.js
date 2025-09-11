import express from "express";
import {
  createReserva,
  getAllReservas,
  getReservaById,
  updateReservaEstado,
  deleteReserva,
} from "../controllers/reserva_controller.js";

const router = express.Router();

router.post("/", createReserva);           // Crear nueva reserva
router.get("/", getAllReservas);           // Listar todas
router.get("/:id", getReservaById);        // Buscar por ID
router.put("/:id", updateReservaEstado);   // Cambiar estado
router.delete("/:id", deleteReserva);      // Eliminar

export default router;  
