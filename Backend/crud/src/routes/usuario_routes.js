import express from "express";
import { getUsuarios, getUsuario, addUsuario, editUsuario, removeUsuario } from "../controllers/usuario_controller.js";

const router = express.Router();

router.get("/", getUsuarios);
router.get("/:id", getUsuario);
router.post("/", addUsuario);
router.put("/:id", editUsuario);
router.delete("/:id", removeUsuario);

export default router;
