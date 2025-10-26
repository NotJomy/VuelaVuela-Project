import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as RootModel from "../models/rootModel.js";
import * as AdminModel from "../models/adminModel.js";
import * as ClienteModel from "../models/clienteModel.js";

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
    console.error('Error convirtiendo imagen a base64:', error);
    return null;
  }
};

// controllers/auth_controller.js
export const login = async (req, res) => {
  const { usuario, contrasena } = req.body;
  
  try {
    // 1. Buscar en tabla Root primero
    const root = await RootModel.getRootByUsuario(usuario);
    
    if (root) {
      
      let isValidPassword = false;
      let needsHashUpdate = false;
      
      // Verificar si la contraseña almacenada es un hash bcrypt válido
      const isHashedPassword = root.contrasena && root.contrasena.startsWith('$2');
      
      if (isHashedPassword) {
        isValidPassword = await bcrypt.compare(contrasena, root.contrasena);
      } else {
        isValidPassword = (root.contrasena === contrasena);
        needsHashUpdate = isValidPassword; // Si coincide, necesitamos hashearla
      }
      
      if (isValidPassword) {
        // Si la contraseña necesita ser hasheada, actualizarla
        if (needsHashUpdate) {
          const hashedPassword = await bcrypt.hash(contrasena, 10);
          try {
            await RootModel.updateRootPassword(root.usuario, hashedPassword);
          } catch (error) {
            // Silencioso, continuamos con el login
          }
        }
        
        const token = jwt.sign(
          { id: root.idroot, usuario: root.usuario, rol: 'root', tabla: 'root' },
          process.env.JWT_SECRET,
          { expiresIn: '24h' }
        );
        
        return res.json({ 
          success: true, 
          token, 
          userType: 'root',
          message: `Bienvenido ROOT: ${root.usuario}${needsHashUpdate ? ' (Contraseña actualizada a hash seguro)' : ''}`
        });
      } else {
        // Contraseña incorrecta para usuario ROOT
      }
    } else {
      // Usuario no encontrado en tabla Root
    }
    
    // 2. Buscar en tabla Administrador
    const admin = await AdminModel.getAdminByUsuario(usuario);
    if (admin) {
      const isValidPassword = await bcrypt.compare(contrasena, admin.contrasena);
      if (isValidPassword) {
        // Remover la contraseña del objeto de respuesta y convertir imagen a base64
        const { contrasena: _, ...adminResponse } = admin;
        
        // Convertir imagen a base64 usando función helper
        adminResponse.imagen = convertImageToBase64(adminResponse.imagen);
        
        const token = jwt.sign(
          { id: admin.idadmin, usuario: admin.usuario, rol: 'admin', tabla: 'administrador' },
          process.env.JWT_SECRET,
          { expiresIn: '24h' }
        );
        return res.json({ 
          success: true, 
          token,
          admin: adminResponse,
          userType: 'admin',
          message: `Bienvenido ADMIN: ${admin.usuario}`
        });
      } else {
        // Contraseña incorrecta para usuario ADMIN
      }
    } else {
      // Usuario no encontrado en tabla Administrador
    }
    
    // 3. Buscar en tabla Cliente
    const cliente = await ClienteModel.getClienteByUsuario(usuario);
    if (cliente) {
      const isValidPassword = await bcrypt.compare(contrasena, cliente.contrasena);
      if (isValidPassword) {
        // Remover la contraseña del objeto de respuesta y convertir imagen a base64
        const { contrasena: _, ...clienteResponse } = cliente;
        
        // Convertir imagen a base64 usando función helper
        clienteResponse.imagen = convertImageToBase64(clienteResponse.imagen);
        
        // Generar JWT token para el cliente
        const token = jwt.sign(
          { 
            id: cliente.idcliente,
            usuario: cliente.usuario,
            rol: 'cliente',
            tabla: 'cliente'
          }, 
          process.env.JWT_SECRET, 
          { expiresIn: '24h' }
        );
        
        console.log('✅ JWT token generado para cliente:', cliente.usuario);
        
        return res.json({ 
          success: true, 
          cliente: clienteResponse,
          token: token,
          userType: 'cliente',
          message: `Bienvenido ${cliente.nombre} ${cliente.apellido}`
        });
      } else {
        // Contraseña incorrecta para cliente
      }
    } else {
      // Usuario no encontrado en tabla Cliente
    }
    
    return res.status(401).json({ error: 'Credenciales inválidas' });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};