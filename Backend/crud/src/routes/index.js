import express from "express";
//import usuarioRoutes from "./usuario_routes.js";
import vueloRoutes from "./vuelo_routes.js";
import reservaRoutes from "./reserva_routes.js";
//import pagoRoutes from "./pago_routes.js";
import clienteRoutes from "./cliente_routes.js";
import adminRoutes from "./admin_routes.js";
import recoveryRoutes from "./recovery_routes.js";
//import rootRoutes from "./root_routes.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.json({message: "API de Gestión de Vuelos"});
});

//router.use("/usuarios", usuarioRoutes);
router.use("/clientes", clienteRoutes);
router.use("/admins", adminRoutes);
router.use("/recovery", recoveryRoutes);
//router.use("/roots", rootRoutes);
router.use("/vuelos", vueloRoutes);
router.use("/reservas", reservaRoutes);
//router.use("/pagos", pagoRoutes);

export default router;
