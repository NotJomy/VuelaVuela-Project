import * as AdminModel from "../models/adminModel.js";
import * as ValidationModel from "../models/validationModel.js";
import bcrypt from 'bcryptjs';

// Función helper para convertir imagen bytea a base64
const convertImageToBase64 = (imageData) => {
  if (!imageData) return null;
  
  try {
    // Si ya es un string (base64), devolverlo
    if (typeof imageData === 'string') {
      return imageData;
    }
    
    // Si es un Buffer, convertir a base64
    if (Buffer.isBuffer(imageData)) {
      return imageData.toString('base64');
    }
    
    // Si es un array de bytes (como puede venir de PostgreSQL bytea)
    if (Array.isArray(imageData)) {
      return Buffer.from(imageData).toString('base64');
    }
    
    // Si es un objeto con data (como puede venir de PostgreSQL)
    if (imageData && imageData.data && Array.isArray(imageData.data)) {
      return Buffer.from(imageData.data).toString('base64');
    }
    
    return null;
  } catch (error) {
    console.error('❌ Error convirtiendo imagen a base64:', error);
    return null;
  }
};

// Crear administrador
export const createAdmin = async (req, res) => {
  try {
    const password =
      req.body.contrasena ||
      req.body.contraseña ||
      req.body['contraseÃ±a'] ||
      req.body.password;

    // Validar que solo se proporcionen los campos permitidos para el root
    const { usuario, correo } = req.body;
    
    if (!usuario || !password || !correo) {
      return res.status(400).json({ 
        error: "Los campos usuario, contraseña y correo son requeridos" 
      });
    }

    if (password.trim() === '') {
      return res.status(400).json({ error: "La contraseña no puede estar vacía" });
    }

    // VALIDACIÓN DE CAMPOS ÚNICOS (email, username) - No validamos cédula porque será auto-generada
    // Generar cédula temporal única
    const cedulaTemp = Date.now(); // Usar timestamp como cédula temporal
    
    const validation = await ValidationModel.validateUniqueFields(
      correo,
      usuario,
      cedulaTemp
    );

    if (!validation.isValid) {
      return res.status(400).json({
        error: "Datos duplicados encontrados",
        message: "El usuario o correo ya están registrados en el sistema",
        details: validation.errors
      });
    }

    // Encriptar la contraseña antes de guardarla
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generar datos plantilla para campos NOT NULL
    const adminData = {
      cedula: cedulaTemp, // Cédula temporal basada en timestamp
      usuario: usuario.trim(),
      nombre: `ADMIN_${usuario.toUpperCase()}`, // Nombre plantilla claramente identificable
      apellido: 'TEMPORAL', // Apellido plantilla
      correo: correo.trim().toLowerCase(),
      contrasena: hashedPassword,
      fechaNacimiento: '1990-01-01', // Fecha de nacimiento plantilla
      genero: 'Otro', // Género plantilla válido según constraint de BD
      direccionFacturacion: 'DIRECCIÓN TEMPORAL - DEBE ACTUALIZARSE', // Dirección plantilla
      pais: 'Colombia', // País por defecto
      estado: 'ESTADO_TEMPORAL', // Estado plantilla
      ciudad: 'CIUDAD_TEMPORAL', // Ciudad plantilla
      imagen: null,
      requiere_completar_perfil: true, // Flag para identificar perfiles incompletos
    };

    const nuevoAdmin = await AdminModel.createAdmin(adminData);
    
    // Convertir imagen a base64 usando función helper para la respuesta
    nuevoAdmin.imagen = convertImageToBase64(nuevoAdmin.imagen);
    
    // No devolver datos sensibles en la respuesta
    const respuesta = {
      idadmin: nuevoAdmin.idadmin,
      usuario: nuevoAdmin.usuario,
      correo: nuevoAdmin.correo,
      requiere_completar_perfil: true,
      mensaje: "Administrador creado exitosamente. Debe completar su perfil al iniciar sesión."
    };
    
    res.status(201).json(respuesta);
  } catch (error) {
    console.error("Error en createAdmin:", error);
    res.status(500).json({ error: error.message });
  }
};

// Verificar si un admin requiere completar su perfil
export const checkProfileCompletion = async (req, res) => {
  try {
    const { id } = req.params; // Cambiar de idadmin a id
    const idadmin = id; // Asignar para mantener consistencia
    
    if (!idadmin || idadmin === 'undefined' || idadmin === 'null') {
      console.error("❌ No se proporcionó ID de administrador válido:", idadmin);
      return res.status(400).json({ error: "ID de administrador requerido" });
    }

    const requiresCompletion = await AdminModel.requiresProfileCompletion(idadmin);
    
    const response = {
      requiere_completar_perfil: requiresCompletion,
      mensaje: requiresCompletion ? 
        "Debe completar su perfil antes de continuar" : 
        "Perfil completo"
    };
    
    res.json(response);
  } catch (error) {
    console.error("❌ Error verificando completitud del perfil:", error);
    res.status(500).json({ error: error.message });
  }
};

// Completar perfil del administrador (primera vez)
export const completeProfile = async (req, res) => {
  try {

    const { id } = req.params; // Cambiar de idadmin a id para coincidir con la ruta
    const idadmin = id; // Asignar a idadmin para mantener el resto del código
    
    
    if (!idadmin || idadmin === 'undefined' || idadmin === 'null') {
      console.error("❌ Validación falló para idadmin:", idadmin);
      return res.status(400).json({ error: "ID de administrador requerido" });
    }

    // Verificar que el admin realmente requiere completar su perfil
    const requiresCompletion = await AdminModel.requiresProfileCompletion(idadmin);
    if (!requiresCompletion) {
      return res.status(400).json({ 
        error: "Este administrador ya tiene su perfil completo" 
      });
    }

    const { 
      cedula, 
      nombre, 
      apellido, 
      fechaNacimiento, 
      genero, 
      direccionFacturacion, 
      pais, 
      estado, 
      ciudad,
      nuevaContrasena
    } = req.body;

    // Validar campos requeridos
    if (!cedula || !nombre || !apellido || !fechaNacimiento || 
        !genero || !direccionFacturacion || !pais) {
      return res.status(400).json({ 
        error: "Todos los campos son requeridos para completar el perfil" 
      });
    }

    // Validar que la nueva cédula no esté en uso
    const validation = await ValidationModel.validateUniqueFields(
      null, // No validar email ya que ya existe
      null, // No validar usuario ya que ya existe
      cedula,
      idadmin // Excluir este admin de la validación
    );

    if (!validation.isValid) {
      // Verificar si el error es específicamente de cédula
      const cedulaError = validation.errors.find(error => error.field === 'cedula');
      if (cedulaError) {
        return res.status(400).json({
          error: cedulaError.message,
          details: validation.errors
        });
      }
    }

    let hashedPassword = null;
    if (nuevaContrasena && nuevaContrasena.trim() !== '') {
      const saltRounds = 10;
      hashedPassword = await bcrypt.hash(nuevaContrasena.trim(), saltRounds);
    }

    // Procesar imagen si se proporciona
    let imagen = null;
    if (req.file) {
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ error: "La imagen no puede superar los 5MB" });
      }
      imagen = req.file.buffer;
    }

    const profileData = {
      cedula,
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      fechaNacimiento,
      genero,
      direccionFacturacion: direccionFacturacion.trim(),
      pais: pais.trim(),
      estado: estado?.trim() || null,
      ciudad: ciudad?.trim() || null,
      contrasena: hashedPassword,
      imagen
    };


    const adminActualizado = await AdminModel.completeAdminProfile(idadmin, profileData);
    
    // Convertir imagen a base64 para la respuesta
    adminActualizado.imagen = convertImageToBase64(adminActualizado.imagen);
    
    // Eliminar datos sensibles de la respuesta
    delete adminActualizado.contrasena;
    
    res.json({
      mensaje: "Perfil completado exitosamente",
      admin: adminActualizado
    });

  } catch (error) {
    console.error("Error completando perfil:", error);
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
    const adminIdToUpdate = parseInt(req.params.id);
    
    // Validación de seguridad: si el usuario es admin (no root), solo puede editar su propio perfil
    if (req.user.rol === 'admin') {
      const currentAdminId = parseInt(req.user.id);
      if (currentAdminId !== adminIdToUpdate) {
        return res.status(403).json({ 
          error: "Los administradores solo pueden editar su propio perfil" 
        });
      }
    }
    
    const updateData = { ...req.body };

    // Solo agregar imagen si hay un archivo en la petición
    if (req.file) {
      if (req.file.size > 5 * 1024 * 1024) {
        return res.status(400).json({ error: "La imagen no puede superar los 5MB" });
      }
      updateData.imagen = req.file.buffer;
    }

    const admin = await AdminModel.updateAdmin(adminIdToUpdate, updateData);

    if (!admin) return res.status(404).json({ message: "Admin no encontrado" });
    
    // Convertir imagen a base64 para la respuesta
    if (admin.imagen) {
      admin.imagen = convertImageToBase64(admin.imagen);
    }
    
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
    const { id } = req.params;
    const { contrasena } = req.body;
    
    const adminIdToUpdate = parseInt(id);

    // Validación de seguridad: si el usuario es admin (no root), solo puede cambiar su propia contraseña
    if (req.user.rol === 'admin') {
      const currentAdminId = parseInt(req.user.id);
      if (currentAdminId !== adminIdToUpdate) {
        return res.status(403).json({ 
          error: "Los administradores solo pueden cambiar su propia contraseña" 
        });
      }
    }

    if (!contrasena) {
      return res.status(400).json({ error: "Nueva contraseña es requerida" });
    }

    // Hashear la nueva contraseña
    const hashedPassword = await bcrypt.hash(contrasena, 12);
    
    // Actualizar solo la contraseña
    const admin = await AdminModel.updateAdminPassword(adminIdToUpdate, hashedPassword);
    
    if (!admin) {
      return res.status(404).json({ error: "Admin no encontrado" });
    }

    res.json({ message: "Contraseña actualizada exitosamente" });
  } catch (error) {
    console.error("Error cambiando contraseña de admin:", error);
    res.status(500).json({ error: error.message });
  }
};
