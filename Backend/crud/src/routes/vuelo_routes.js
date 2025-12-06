import express from "express";
import { 
  getVuelos, 
  getVuelo, 
  addVuelo, 
  editVuelo, 
  removeVuelo, 
  searchVuelos,
  getAsientos,
  updateAsiento,
  getAsientosStats,
  getConnectionStats,
  debugAllFlights,
  getRecentFlights,
  getRecomendaciones
} from "../controllers/vuelo_controller.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Rutas públicas (solo lectura)
router.get("/", getVuelos);
router.get("/search", searchVuelos);  // Debe estar antes de /:id para evitar conflictos
router.get("/recent", getRecentFlights);  // Obtener vuelos recientes para carrusel
router.get("/recomendaciones/:idcliente", getRecomendaciones);  // Obtener recomendaciones personalizadas
router.get("/debug/connections", getConnectionStats);  // Endpoint de debugging para conexiones
router.get("/debug/all", debugAllFlights);  // Endpoint de debugging para listar todos los vuelos
router.get("/:id", getVuelo);
router.get("/:id/asientos", getAsientos);  // Obtener asientos de un vuelo
router.get("/:id/asientos/stats", getAsientosStats);  // Estadísticas de asientos

// Rutas protegidas para admin/root
router.post("/", verifyToken, requireAdmin, addVuelo);
router.put("/:id", verifyToken, requireAdmin, editVuelo);
router.patch("/:id", verifyToken, requireAdmin, editVuelo);  // Actualización parcial
router.put("/:id/asientos", verifyToken, updateAsiento);  // Actualizar estado de asiento (clientes pueden reservar)
router.delete("/:id", verifyToken, requireAdmin, removeVuelo);

export default router;

