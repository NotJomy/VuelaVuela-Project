import * as AdminModel from "../models/adminModel.js";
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

// Crear administrador
export const createAdmin = async (req, res) => {
  try {
    console.log("📥 === CONTROLADOR: createAdmin iniciado ===");
    console.log("📥 req.body:", JSON.stringify(req.body, null, 2));

    const password =
      req.body.contrasena ||
      req.body.contraseña ||
      req.body['contraseÃ±a'] ||
      req.body.password;

    if (!password || password.trim() === '') {
      return res.status(400).json({ error: "La contraseña es requerida" });
    }

    // VALIDACIÓN DE CAMPOS ÚNICOS (email, username, cédula)
    console.log("🛡️ === VALIDANDO CAMPOS ÚNICOS PARA ADMIN ===");
    const validation = await ValidationModel.validateUniqueFields(
      req.body.correo,
      req.body.usuario,
      req.body.cedula
    );

    if (!validation.isValid) {
      console.error("❌ Error de validación para admin:", validation.errors);
      return res.status(400).json({
        error: "Datos duplicados encontrados",
        message: "Algunos datos ya están registrados en el sistema",
        details: validation.errors
      });
    }

    console.log("✅ Todos los campos únicos son válidos para admin");

    // Encriptar la contraseña antes de guardarla
    console.log("🔐 Encriptando contraseña de administrador...");
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log("✅ Contraseña de administrador encriptada correctamente");

    let imagen = null;
    if (req.file) {
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ error: "La imagen no puede superar los 5MB" });
      }
      imagen = req.file.buffer;
    }

    const adminData = {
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

    console.log("📦 Datos finales para crear admin:", JSON.stringify(adminData, null, 2));

    const nuevoAdmin = await AdminModel.createAdmin(adminData);
    
    // Convertir imagen a base64 usando función helper para la respuesta
    nuevoAdmin.imagen = convertImageToBase64(nuevoAdmin.imagen);
    console.log('🖼️ Imagen procesada para respuesta de registro de admin:', nuevoAdmin.imagen ? 'Sí tiene imagen' : 'No tiene imagen');
    
    res.status(201).json(nuevoAdmin);
  } catch (error) {
    console.error("Error en createAdmin:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos
export const getAdmins = async (req, res) => {
  try {
    const admins = await AdminModel.getAllAdmins();
    res.json(admins);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener uno
export const getAdminById = async (req, res) => {
  try {
    const admin = await AdminModel.getAdminById(req.params.id);
    if (!admin) return res.status(404).json({ message: "Admin no encontrado" });
    res.json(admin);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar
export const updateAdmin = async (req, res) => {
  try {
    let imagen = null;
    if (req.file) {
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ error: "La imagen no puede superar los 5MB" });
      }
      imagen = req.file.buffer;
    }

    const admin = await AdminModel.updateAdmin(req.params.id, {
      ...req.body,
      imagen: imagen ?? null,
    });

    if (!admin) return res.status(404).json({ message: "Admin no encontrado" });
    res.json(admin);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar
export const deleteAdmin = async (req, res) => {
  try {
    const eliminado = await AdminModel.deleteAdmin(req.params.id);
    if (!eliminado) return res.status(404).json({ message: "Admin no encontrado" });
    res.json(eliminado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Cambiar contraseña
export const changeAdminPassword = async (req, res) => {
  try {
    console.log("🔐 === CONTROLADOR: changeAdminPassword iniciado ===");
    const { id } = req.params;
    const { contrasena } = req.body;

    if (!contrasena) {
      return res.status(400).json({ error: "Nueva contraseña es requerida" });
    }

    // Hashear la nueva contraseña
    const hashedPassword = await bcrypt.hash(contrasena, 12);
    
    // Actualizar solo la contraseña
    const admin = await AdminModel.updateAdminPassword(id, hashedPassword);
    
    if (!admin) {
      return res.status(404).json({ error: "Admin no encontrado" });
    }

    console.log("✅ Contraseña actualizada exitosamente para admin:", id);
    res.json({ message: "Contraseña actualizada exitosamente" });
  } catch (error) {
    console.error("❌ Error cambiando contraseña de admin:", error);
    res.status(500).json({ error: error.message });
  }
};
