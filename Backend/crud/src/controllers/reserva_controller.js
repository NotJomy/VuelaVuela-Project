import * as ReservaModel from "../models/reservaModel.js";

// Crear nueva reserva
export const createReserva = async (req, res) => {
  try {
    const nuevaReserva = await ReservaModel.createReserva(req.body);
    res.status(201).json(nuevaReserva);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Listar todas las reservas
export const getAllReservas = async (req, res) => {
  try {
    const reservas = await ReservaModel.getAllReservas();
    res.json(reservas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Buscar reserva por ID
export const getReservaById = async (req, res) => {
  try {
    const reserva = await ReservaModel.getReservaById(req.params.id);
    if (!reserva) return res.status(404).json({ message: "Reserva no encontrada" });
    res.json(reserva);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Buscar reserva por código
export const getReservaByCodigo = async (req, res) => {
  try {
    const reserva = await ReservaModel.getReservaByCodigo(req.params.codigo);
    if (!reserva) return res.status(404).json({ message: "Reserva no encontrada con ese código" });
    res.json(reserva);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Buscar reservas por documento de viajero
export const getReservasByDocumento = async (req, res) => {
  try {
    const reservas = await ReservaModel.getReservasByDocumento(req.params.documento);
    res.json(reservas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Buscar reservas por cliente
export const getReservasByCliente = async (req, res) => {
  try {
    const reservas = await ReservaModel.getReservasByCliente(req.params.idCliente);
    res.json(reservas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar estado (cancelar, vencer, convertir)
export const updateReservaEstado = async (req, res) => {
  try {
    const reserva = await ReservaModel.updateReservaEstado(req.params.id, req.body.estado);
    if (!reserva) return res.status(404).json({ message: "Reserva no encontrada" });
    res.json(reserva);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar reserva
export const deleteReserva = async (req, res) => {
  try {
    const reserva = await ReservaModel.deleteReserva(req.params.id);
    if (!reserva) return res.status(404).json({ message: "Reserva no encontrada" });
    res.json({ message: "Reserva eliminada", reserva });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
