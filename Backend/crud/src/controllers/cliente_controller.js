import * as ClienteModel from "../models/clienteModel.js";

// Crear cliente
export const createCliente = async (req, res) => {
  try {
    console.log("📥 === CONTROLADOR: createCliente iniciado ===");
    console.log("📥 req.body completo:", JSON.stringify(req.body, null, 2));
    
    // Verificar TODOS los campos uno por uno
    console.log("🔍 === VERIFICACIÓN CAMPO POR CAMPO ===");
    Object.keys(req.body).forEach(key => {
      console.log(`  ${key}: "${req.body[key]}" (tipo: ${typeof req.body[key]})`);
    });
    
    // Verificación específica de contraseña con diferentes nombres posibles
    console.log("🔐 === VERIFICACIÓN DE CONTRASEÑA ===");
    console.log("  req.body.contrasena:", req.body.contrasena);
    console.log("  req.body.contraseña:", req.body.contraseña);
    console.log("  req.body.password:", req.body.password);
    console.log("  req.body['contraseÃ±a']:", req.body['contraseÃ±a']); // Codificación incorrecta
    
    // Obtener la contraseña independientemente de la codificación
    const password = req.body.contrasena || req.body.contraseña || req.body['contraseÃ±a'] || req.body.password;
    console.log("🔑 Contraseña encontrada:", password);
    
    let imagen = null;

    if (req.file) {
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ error: "La imagen no puede superar los 5MB" });
      }
      imagen = req.file.buffer;
    }

    // Validar que la contraseña no sea null o undefined
    if (!password || password.trim() === '') {
      console.error("❌ Error: contraseña vacía o null");
      return res.status(400).json({ error: "La contraseña es requerida" });
    }

    // Crear objeto con los campos que coinciden con la nueva tabla Cliente
    const clienteData = {
      cedula: req.body.cedula,
      usuario: req.body.usuario,
      nombre: req.body.nombre,
      apellido: req.body.apellido,
      correo: req.body.correo,
      contrasena: password, // Usar 'contrasena' sin ñ para evitar problemas de codificación
      fechaNacimiento: req.body.fechaNacimiento,
      genero: req.body.genero,
      direccionFacturacion: req.body.direccionFacturacion,
      pais: req.body.pais,
      imagen: imagen || null,
    };

    console.log("📦 Datos finales para crear cliente:", JSON.stringify(clienteData, null, 2));

    const nuevoCliente = await ClienteModel.createCliente(clienteData);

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
