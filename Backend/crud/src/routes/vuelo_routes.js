import express from "express";
import { getVuelos, getVuelo, addVuelo, editVuelo, removeVuelo } from "../controllers/vuelo_controller.js";

const router = express.Router();

router.get("/", getVuelos);
router.get("/:id", getVuelo);
router.post("/", addVuelo);
router.put("/:id", editVuelo);
router.delete("/:id", removeVuelo);

export default router;
