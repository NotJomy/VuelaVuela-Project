import express from "express";
import authRoutes from "./auth_routes.js";
//import usuarioRoutes from "./usuario_routes.js";
import vueloRoutes from "./vuelo_routes.js";
import reservaRoutes from "./reserva_routes.js";
//import pagoRoutes from "./pago_routes.js";
import clienteRoutes from "./cliente_routes.js";
import adminRoutes from "./admin_routes.js";
import adminChatRoutes from "./admin_chat_routes.js";
import recoveryRoutes from "./recovery_routes.js";
import validationRoutes from "./validation_routes.js";
import chatRoutes from "./chat.js";
import tarjetasRoutes from "./tarjetas.js";
import comprasRoutes from "./compras.js";
import nuevasReservasRoutes from "./reservas.js";
import notificationsRoutes from "./notifications.js";
//import rootRoutes from "./root_routes.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.json({message: "API de Gestión de Vuelos"});
});

router.use("/auth", authRoutes);
//router.use("/usuarios", usuarioRoutes);
router.use("/clientes", clienteRoutes);
router.use("/admins", adminRoutes);
router.use("/admin/chat", adminChatRoutes);
router.use("/recovery", recoveryRoutes);
router.use("/validation", validationRoutes);
//router.use("/roots", rootRoutes);
router.use("/vuelos", vueloRoutes);
router.use("/reservas", reservaRoutes);
router.use("/chat", chatRoutes);
router.use("/tarjetas", tarjetasRoutes);
router.use("/compras", comprasRoutes);
router.use("/booking/reservas", nuevasReservasRoutes);
router.use("/notifications", notificationsRoutes);
//router.use("/pagos", pagoRoutes);

export default router;
