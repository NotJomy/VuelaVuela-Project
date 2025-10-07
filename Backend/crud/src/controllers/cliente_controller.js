import * as ClienteModel from "../models/clienteModel.js";
import * as ValidationModel from "../models/validationModel.js";
import bcrypt from 'bcryptjs';

// Función helper para convertir imagen bytea a base64
const convertImageToBase64 = (imageData) => {
  if (!imageData) return null;
  
  try {
    // Si ya es un string (base64), devolverlo
    if (typeof imageData === 'string') {
      console.log('🖼️ Imagen ya es string, usando tal como está');
      return imageData;
    }
    
    // Si es un Buffer, convertir a base64
    if (Buffer.isBuffer(imageData)) {
      console.log('🖼️ Imagen es Buffer, convirtiendo a base64');
      return imageData.toString('base64');
    }
    
    // Si es un array de bytes (como puede venir de PostgreSQL bytea)
    if (Array.isArray(imageData)) {
      console.log('🖼️ Imagen es Array, convirtiendo a Buffer y luego base64');
      return Buffer.from(imageData).toString('base64');
    }
    
    // Si es un objeto con data (como puede venir de PostgreSQL)
    if (imageData && imageData.data && Array.isArray(imageData.data)) {
      console.log('🖼️ Imagen tiene propiedad data, convirtiendo a base64');
      return Buffer.from(imageData.data).toString('base64');
    }
    
    console.log('🖼️ Formato de imagen no reconocido:', typeof imageData, imageData);
    return null;
  } catch (error) {
    console.error('❌ Error convirtiendo imagen a base64:', error);
    return null;
  }
};

// Login de cliente
export const loginCliente = async (req, res) => {
  try {
    console.log("🔐 === CONTROLADOR: loginCliente iniciado ===");
    console.log("📥 req.body:", JSON.stringify(req.body, null, 2));

    const { usuario, contrasena, password } = req.body;
    const loginPassword = contrasena || password;

    if (!usuario || !loginPassword) {
      return res.status(400).json({ 
        error: "Usuario y contraseña son requeridos" 
      });
    }

    console.log("🔍 Buscando cliente con usuario:", usuario);
    
    // Buscar cliente por usuario
    const cliente = await ClienteModel.getClienteByUsuario(usuario);
    
    if (!cliente) {
      console.log("❌ Cliente no encontrado");
      return res.status(404).json({ 
        error: "Usuario no registrado",
        message: "Este usuario no existe en nuestro sistema"
      });
    }

    console.log("👤 Cliente encontrado:", {
      id: cliente.idcliente,
      usuario: cliente.usuario,
      nombre: cliente.nombre,
      activo: cliente.activo
    });

    // Verificar si el cliente está activo
    if (!cliente.activo) {
      return res.status(401).json({ 
        error: "Cuenta desactivada" 
      });
    }

    // Verificar contraseña usando bcrypt
    console.log("🔐 Verificando contraseña con bcrypt...");
    const isPasswordValid = await bcrypt.compare(loginPassword, cliente.contrasena);
    
    if (!isPasswordValid) {
      console.log("❌ Contraseña incorrecta");
      return res.status(401).json({ 
        error: "Contraseña incorrecta",
        message: "La contraseña ingresada no es correcta"
      });
    }

    console.log("✅ Login exitoso");
    
    // Remover la contraseña del objeto de respuesta
    const { contrasena: _, ...clienteResponse } = cliente;
    
    res.json({
      success: true,
      message: "Login exitoso",
      cliente: clienteResponse
    });

  } catch (error) {
    console.error("Error en loginCliente:", error);
    res.status(500).json({ error: error.message });
  }
};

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

    // VALIDACIÓN DE CAMPOS ÚNICOS (email, username, cédula)
    console.log("🛡️ === VALIDANDO CAMPOS ÚNICOS ===");
    const validation = await ValidationModel.validateUniqueFields(
      req.body.correo,
      req.body.usuario,
      req.body.cedula
    );

    if (!validation.isValid) {
      console.error("❌ Error de validación:", validation.errors);
      return res.status(400).json({
        error: "Datos duplicados encontrados",
        message: "Algunos datos ya están registrados en el sistema",
        details: validation.errors
      });
    }

    console.log("✅ Todos los campos únicos son válidos");

    // Encriptar la contraseña antes de guardarla
    console.log("🔐 Encriptando contraseña...");
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log("✅ Contraseña encriptada correctamente");

    // Crear objeto con los campos que coinciden con la nueva tabla Cliente
    const clienteData = {
      cedula: req.body.cedula,
      usuario: req.body.usuario,
      nombre: req.body.nombre,
      apellido: req.body.apellido,
      correo: req.body.correo,
      contrasena: hashedPassword, // Usar contraseña encriptada
      fechaNacimiento: req.body.fechaNacimiento,
      genero: req.body.genero,
      direccionFacturacion: req.body.direccionFacturacion,
      pais: req.body.pais,
      estado: req.body.estado || null,
      ciudad: req.body.ciudad || null,
      imagen: imagen || null,
    };

    console.log("📦 Datos finales para crear cliente:", JSON.stringify(clienteData, null, 2));

    const nuevoCliente = await ClienteModel.createCliente(clienteData);

    // Convertir imagen a base64 usando función helper para la respuesta
    nuevoCliente.imagen = convertImageToBase64(nuevoCliente.imagen);
    console.log('🖼️ Imagen procesada para respuesta de registro:', nuevoCliente.imagen ? 'Sí tiene imagen' : 'No tiene imagen');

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

// Cambiar contraseña
export const changeClientePassword = async (req, res) => {
  try {
    console.log("🔐 === CONTROLADOR: changeClientePassword iniciado ===");
    const { id } = req.params;
    const { contrasena } = req.body;
    
    console.log("🔍 ID recibido en params:", id, typeof id);
    console.log("🔍 Contraseña recibida:", contrasena ? "[CONTRASEÑA PROPORCIONADA]" : "[CONTRASEÑA VACÍA]");

    // Validar ID
    if (!id || id === 'undefined' || isNaN(parseInt(id))) {
      console.log("❌ ID inválido:", id);
      return res.status(400).json({ error: "ID de cliente inválido" });
    }

    if (!contrasena) {
      return res.status(400).json({ error: "Nueva contraseña es requerida" });
    }

    const clienteId = parseInt(id);
    console.log("🔍 ID convertido a integer:", clienteId);

    // Hashear la nueva contraseña
    const hashedPassword = await bcrypt.hash(contrasena, 12);
    
    // Actualizar solo la contraseña
    const cliente = await ClienteModel.updateClientePassword(clienteId, hashedPassword);
    
    if (!cliente) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }

    console.log("✅ Contraseña actualizada exitosamente para cliente:", clienteId);
    res.json({ message: "Contraseña actualizada exitosamente" });
  } catch (error) {
    console.error("❌ Error cambiando contraseña de cliente:", error);
    res.status(500).json({ error: error.message });
  }
};

// =====================================================================================
// CONTROLADORES DEL CARRITO DE COMPRAS
// =====================================================================================

// Obtener carrito del cliente
export const getClienteCarrito = async (req, res) => {
  try {
    console.log("🛒 === CONTROLADOR: getClienteCarrito iniciado ===");
    const { id } = req.params;
    console.log("🆔 ID del cliente:", id);

    const carrito = await ClienteModel.getClienteCarrito(id);
    
    if (carrito === null) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }

    console.log("✅ Carrito obtenido exitosamente");
    res.json({ carrito });
  } catch (error) {
    console.error("❌ Error obteniendo carrito del cliente:", error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar carrito completo del cliente
export const updateClienteCarrito = async (req, res) => {
  try {
    console.log("🛒 === CONTROLADOR: updateClienteCarrito iniciado ===");
    const { id } = req.params;
    const { carrito } = req.body;
    
    console.log("🆔 ID del cliente:", id);
    console.log("🛒 Nuevo carrito:", carrito);

    if (!Array.isArray(carrito)) {
      return res.status(400).json({ error: "El carrito debe ser un array" });
    }

    const carritoActualizado = await ClienteModel.updateClienteCarrito(id, carrito);
    
    if (carritoActualizado === null) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }

    console.log("✅ Carrito actualizado exitosamente");
    res.json({ 
      message: "Carrito actualizado exitosamente", 
      carrito: carritoActualizado 
    });
  } catch (error) {
    console.error("❌ Error actualizando carrito del cliente:", error);
    res.status(500).json({ error: error.message });
  }
};

// Agregar vuelo al carrito
export const addVueloToCarrito = async (req, res) => {
  try {
    console.log("🛒 === CONTROLADOR: addVueloToCarrito iniciado ===");
    const { id } = req.params;
    const vueloItem = req.body;
    
    console.log("🆔 ID del cliente:", id);
    console.log("✈️ Vuelo a agregar:", vueloItem);

    // Validar que el vuelo tenga los campos necesarios
    if (!vueloItem.idVuelo || !vueloItem.passengers) {
      return res.status(400).json({ 
        error: "Los campos idVuelo y passengers son requeridos" 
      });
    }

    const carritoActualizado = await ClienteModel.addVueloToCarrito(id, vueloItem);
    
    if (carritoActualizado === null) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }

    console.log("✅ Vuelo agregado al carrito exitosamente");
    res.json({ 
      message: "Vuelo agregado al carrito exitosamente", 
      carrito: carritoActualizado 
    });
  } catch (error) {
    console.error("❌ Error agregando vuelo al carrito:", error);
    res.status(500).json({ error: error.message });
  }
};

// Remover vuelo del carrito
export const removeVueloFromCarrito = async (req, res) => {
  try {
    console.log("🛒 === CONTROLADOR: removeVueloFromCarrito iniciado ===");
    const { id, vueloId } = req.params;
    
    console.log("🆔 ID del cliente:", id);
    console.log("✈️ ID del vuelo a remover:", vueloId);

    const carritoActualizado = await ClienteModel.removeVueloFromCarrito(id, parseInt(vueloId));
    
    if (carritoActualizado === null) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }

    console.log("✅ Vuelo removido del carrito exitosamente");
    res.json({ 
      message: "Vuelo removido del carrito exitosamente", 
      carrito: carritoActualizado 
    });
  } catch (error) {
    console.error("❌ Error removiendo vuelo del carrito:", error);
    res.status(500).json({ error: error.message });
  }
};

// Limpiar carrito completo
export const clearClienteCarrito = async (req, res) => {
  try {
    console.log("🛒 === CONTROLADOR: clearClienteCarrito iniciado ===");
    const { id } = req.params;
    
    console.log("🆔 ID del cliente:", id);

    const carritoVacio = await ClienteModel.clearClienteCarrito(id);
    
    if (carritoVacio === null) {
      return res.status(404).json({ error: "Cliente no encontrado" });
    }

    console.log("✅ Carrito limpiado exitosamente");
    res.json({ 
      message: "Carrito limpiado exitosamente", 
      carrito: carritoVacio 
    });
  } catch (error) {
    console.error("❌ Error limpiando carrito del cliente:", error);
    res.status(500).json({ error: error.message });
  }
};
