import express from "express";
import {
  createReserva,
  getAllReservas,
  getReservaById,
  getReservaByCodigo,
  getReservasByDocumento,
  getReservasByCliente,
  updateReservaEstado,
  deleteReserva,
} from "../controllers/reserva_controller.js";

const router = express.Router();

router.post("/", createReserva);           // Crear nueva reserva
router.get("/", getAllReservas);           // Listar todas
router.get("/codigo/:codigo", getReservaByCodigo); // Buscar por código de reserva
router.get("/documento/:documento", getReservasByDocumento); // Buscar por documento
router.get("/cliente/:idCliente", getReservasByCliente); // Buscar por cliente
router.get("/:id", getReservaById);        // Buscar por ID
router.put("/:id", updateReservaEstado);   // Cambiar estado
router.delete("/:id", deleteReserva);      // Eliminar

export default router;  
