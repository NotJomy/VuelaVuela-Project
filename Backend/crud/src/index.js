import express from "express";
import dotenv from "dotenv";
import usuarioRoutes from "./routes/usuario_routes.js";
import vueloRoutes from "./routes/vuelo_routes.js";

dotenv.config();
const app = express();

app.use(express.json());

// Rutas
app.use("/usuarios", usuarioRoutes);
app.use("/vuelos", vueloRoutes);

app.get("/", (req, res) => {
  res.send("API VuelaVuela funcionando ✈️");
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
