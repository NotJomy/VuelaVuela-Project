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

// controllers/auth_controller.js
export const login = async (req, res) => {
  const { usuario, contrasena } = req.body;
  
  console.log('🔐 === CONTROLADOR LOGIN UNIFICADO ===');
  console.log('👤 Intento de login - Usuario:', usuario);
  console.log('🔍 Verificando en las siguientes tablas: Root → Admin → Cliente');
  
  try {
    // 1. Buscar en tabla Root primero
    console.log('📋 Paso 1: Verificando tabla Root...');
    const root = await RootModel.getRootByUsuario(usuario);
    
    if (root) {
      console.log('✅ Usuario encontrado en tabla Root');
      console.log('🔐 Verificando contraseña...');
      console.log('🔍 Hash almacenado:', root.contrasena ? root.contrasena.substring(0, 10) + '...' : 'NULL');
      
      let isValidPassword = false;
      let needsHashUpdate = false;
      
      // Verificar si la contraseña almacenada es un hash bcrypt válido
      const isHashedPassword = root.contrasena && root.contrasena.startsWith('$2');
      
      if (isHashedPassword) {
        console.log('🔐 Contraseña está hasheada, usando bcrypt.compare...');
        isValidPassword = await bcrypt.compare(contrasena, root.contrasena);
      } else {
        console.log('⚠️ Contraseña parece estar en texto plano, comparando directamente...');
        isValidPassword = (root.contrasena === contrasena);
        needsHashUpdate = isValidPassword; // Si coincide, necesitamos hashearla
      }
      
      if (isValidPassword) {
        console.log('✅ Contraseña válida para ROOT');
        
        // Si la contraseña necesita ser hasheada, actualizarla
        if (needsHashUpdate) {
          console.log('🔧 Actualizando contraseña a hash bcrypt...');
          const hashedPassword = await bcrypt.hash(contrasena, 10);
          try {
            await RootModel.updateRootPassword(root.usuario, hashedPassword);
            console.log('✅ Contraseña actualizada con hash bcrypt');
          } catch (error) {
            console.log('⚠️ Error actualizando hash (continuando con login):', error.message);
          }
        }
        
        const token = jwt.sign(
          { id: root.idroot, usuario: root.usuario, rol: 'root', tabla: 'root' },
          process.env.JWT_SECRET,
          { expiresIn: '24h' }
        );
        
        console.log('🎟️ Token JWT generado exitosamente');
        console.log('🎉 LOGIN ROOT EXITOSO');
        
        return res.json({ 
          success: true, 
          token, 
          userType: 'root',
          message: `Bienvenido ROOT: ${root.usuario}${needsHashUpdate ? ' (Contraseña actualizada a hash seguro)' : ''}`
        });
      } else {
        console.log('❌ Contraseña incorrecta para usuario ROOT');
        console.log('🔍 Contraseña ingresada:', contrasena);
        console.log('🔍 Contraseña almacenada:', root.contrasena);
      }
    } else {
      console.log('❌ Usuario no encontrado en tabla Root');
    }
    
    // 2. Buscar en tabla Administrador
    console.log('📋 Paso 2: Verificando tabla Administrador...');
    const admin = await AdminModel.getAdminByUsuario(usuario);
    if (admin) {
      console.log('✅ Usuario encontrado en tabla Administrador');
      console.log('🔍 Información de imagen del admin:');
      console.log('  - Tipo de imagen:', typeof admin.imagen);
      console.log('  - Es Buffer:', Buffer.isBuffer(admin.imagen));
      console.log('  - Es Array:', Array.isArray(admin.imagen));
      console.log('  - Valor imagen (primeros 50 chars):', admin.imagen ? String(admin.imagen).substring(0, 50) : 'null');
      
      const isValidPassword = await bcrypt.compare(contrasena, admin.contrasena);
      if (isValidPassword) {
        console.log('✅ Login ADMIN exitoso');
        
        // Remover la contraseña del objeto de respuesta y convertir imagen a base64
        const { contrasena: _, ...adminResponse } = admin;
        
        // Convertir imagen a base64 usando función helper
        adminResponse.imagen = convertImageToBase64(adminResponse.imagen);
        console.log('🖼️ Imagen procesada para admin:', adminResponse.imagen ? 'Sí tiene imagen' : 'No tiene imagen');
        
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
        console.log('❌ Contraseña incorrecta para usuario ADMIN');
      }
    } else {
      console.log('❌ Usuario no encontrado en tabla Administrador');
    }
    
    // 3. Buscar en tabla Cliente
    console.log('📋 Paso 3: Verificando tabla Cliente...');
    const cliente = await ClienteModel.getClienteByUsuario(usuario);
    if (cliente) {
      console.log('✅ Usuario encontrado en tabla Cliente');
      console.log('🔍 Información de imagen del cliente:');
      console.log('  - Tipo de imagen:', typeof cliente.imagen);
      console.log('  - Es Buffer:', Buffer.isBuffer(cliente.imagen));
      console.log('  - Es Array:', Array.isArray(cliente.imagen));
      console.log('  - Valor imagen (primeros 50 chars):', cliente.imagen ? String(cliente.imagen).substring(0, 50) : 'null');
      
      const isValidPassword = await bcrypt.compare(contrasena, cliente.contrasena);
      if (isValidPassword) {
        console.log('✅ Login CLIENTE exitoso');
        
        // Remover la contraseña del objeto de respuesta y convertir imagen a base64
        const { contrasena: _, ...clienteResponse } = cliente;
        
        // Convertir imagen a base64 usando función helper
        clienteResponse.imagen = convertImageToBase64(clienteResponse.imagen);
        console.log('🖼️ Imagen procesada para cliente:', clienteResponse.imagen ? 'Sí tiene imagen' : 'No tiene imagen');
        
        return res.json({ 
          success: true, 
          cliente: clienteResponse,
          userType: 'cliente',
          message: `Bienvenido ${cliente.nombre} ${cliente.apellido}`
        });
      } else {
        console.log('❌ Contraseña incorrecta para usuario CLIENTE');
      }
    } else {
      console.log('❌ Usuario no encontrado en tabla Cliente');
    }
    
    return res.status(401).json({ error: 'Credenciales inválidas' });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};