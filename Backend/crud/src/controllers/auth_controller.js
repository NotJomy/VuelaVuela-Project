import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as RootModel from "../models/rootModel.js";
import * as AdminModel from "../models/adminModel.js";
import * as ClienteModel from "../models/clienteModel.js";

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
      const isValidPassword = await bcrypt.compare(contrasena, admin.contrasena);
      if (isValidPassword) {
        console.log('✅ Login ADMIN exitoso');
        const token = jwt.sign(
          { id: admin.idAdmin, usuario: admin.usuario, rol: 'admin', tabla: 'administrador' },
          process.env.JWT_SECRET,
          { expiresIn: '24h' }
        );
        return res.json({ 
          success: true, 
          token, 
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
      const isValidPassword = await bcrypt.compare(contrasena, cliente.contrasena);
      if (isValidPassword) {
        console.log('✅ Login CLIENTE exitoso');
        
        // Remover la contraseña del objeto de respuesta
        const { contrasena: _, ...clienteResponse } = cliente;
        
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