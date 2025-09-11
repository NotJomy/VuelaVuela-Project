import express from "express";
import dotenv from "dotenv";
import routes from "./routes/index.js";

dotenv.config();
const app = express();

app.use(express.json());

app.use("/api", routes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}/api`);
});
