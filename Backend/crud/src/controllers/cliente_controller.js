import * as ClienteModel from "../models/clienteModel.js";

// Crear cliente
export const createCliente = async (req, res) => {
  try {
    let imagen = null;

    if (req.file) {
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ error: "La imagen no puede superar los 5MB" });
      }
      imagen = req.file.buffer; // multer nos da el buffer
    }

    const nuevoCliente = await ClienteModel.createCliente({
      ...req.body,
      imagen: imagen || null, // Esto en caso de que si no hay imagen, se guarda como null
    });

    res.status(201).json(nuevoCliente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener cliente
export const getClienteById = async (req, res) => {
  try {
    const cliente = await ClienteModel.getClienteById(req.params.id);
    if (!cliente) return res.status(404).json({ message: "Cliente no encontrado" });
    res.json(cliente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar cliente
export const updateCliente = async (req, res) => {
  try {
    let imagen = null;

    if (req.file) {
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ error: "La imagen no puede superar los 5MB" });
      }
      imagen = req.file.buffer;
    }

    const cliente = await ClienteModel.updateCliente(req.params.id, {
      ...req.body,
      imagen: imagen?? null, // Si no se envía nueva imagen, se mantiene la anterior
    });

    if (!cliente) return res.status(404).json({ message: "Cliente no encontrado" });
    res.json(cliente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
