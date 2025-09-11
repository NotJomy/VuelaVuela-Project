import * as VueloModel from "../models/vueloModel.js";

export const getVuelos = async (req, res) => {
  try {
    const vuelos = await VueloModel.getAllVuelos();
    res.json(vuelos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getVuelo = async (req, res) => {
  try {
    const vuelo = await VueloModel.getVueloById(req.params.id);
    if (!vuelo) return res.status(404).json({ message: "Vuelo no encontrado" });
    res.json(vuelo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const addVuelo = async (req, res) => {
  const { codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientosTotales, asientosDisponibles, aerolinea } = req.body;
  try {
    const nuevo = await VueloModel.createVuelo(codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientosTotales, asientosDisponibles, aerolinea);
    res.status(201).json(nuevo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const editVuelo = async (req, res) => {
  const { origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosTotales, asientosDisponibles, aerolinea } = req.body;
  try {
    const actualizado = await VueloModel.updateVuelo(req.params.id, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosTotales, asientosDisponibles, aerolinea);
    if (!actualizado) return res.status(404).json({ message: "Vuelo no encontrado" });
    res.json(actualizado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const removeVuelo = async (req, res) => {
  try {
    const eliminado = await VueloModel.deleteVuelo(req.params.id);
    if (!eliminado) return res.status(404).json({ message: "Vuelo no encontrado" });
    res.json(eliminado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
