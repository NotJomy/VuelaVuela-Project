import express from "express";
import { getVuelos, getVueloById, createVuelo, updateVuelo, deleteVuelo } from "../controllers/vuelo_controller.js";

const router = express.Router();

router.get("/", getVuelos);
router.get("/:id", getVueloById);
router.post("/", createVuelo);
router.put("/:id", updateVuelo);
router.delete("/:id", deleteVuelo);

export default router;
