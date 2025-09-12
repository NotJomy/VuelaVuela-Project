import * as ClienteModel from "../models/clienteModel.js";

// Crear cliente
export const createCliente = async (req, res) => {
  try {
    let imagen = null;

    if (req.file) {
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ error: "La imagen no puede superar los 5MB" });
      }
      imagen = req.file.buffer;
    }

    const nuevoCliente = await ClienteModel.createCliente({
      ...req.body,
      imagen: imagen || null,
    });

    res.status(201).json(nuevoCliente);
  } catch (error) {
    console.error("Error en createCliente:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos
export const getClientes = async (req, res) => {
  try {
    const clientes = await ClienteModel.getAllClientes();
    res.json(clientes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener uno
export const getClienteById = async (req, res) => {
  try {
    const cliente = await ClienteModel.getClienteById(req.params.id);
    if (!cliente) return res.status(404).json({ message: "Cliente no encontrado" });
    res.json(cliente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar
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
      imagen: imagen ?? null,
    });

    if (!cliente) return res.status(404).json({ message: "Cliente no encontrado" });
    res.json(cliente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar
export const deleteCliente = async (req, res) => {
  try {
    const eliminado = await ClienteModel.deleteCliente(req.params.id);
    if (!eliminado) return res.status(404).json({ message: "Cliente no encontrado" });
    res.json(eliminado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
