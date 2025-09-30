import pool from './src/database.js';
import * as AdminController from './src/controllers/admin_controller.js';
import * as AuthController from './src/controllers/auth_controller.js';

// Simular una request para crear admin
const mockReqCreate = {
  user: { tabla: 'root', idusuario: 1 }, // Simular que es un root
  body: {
    usuario: 'testnuevo1',
    correo: 'testnuevo1@admin.com',
    contrasena: 'temporal123' // Agregar contraseña temporal
  }
};

let responseData = null;
let statusCode = 200;

const mockResCreate = {
  json: (data) => {
    responseData = data;
    console.log('🎯 ADMIN CREADO:', responseData);
    
    // Ahora probar login con el admin creado
    console.log('\n🔐 Probando login con el admin creado...');
    
    const mockReqLogin = {
      body: {
        usuario: 'testnuevo1',
        contrasena: responseData.contrasenaGenerada // Usar la contraseña generada
      }
    };
    
    const mockResLogin = {
      json: (loginData) => {
        console.log('✅ LOGIN EXITOSO:', loginData);
        process.exit(0);
      },
      status: (code) => {
        statusCode = code;
        return {
          json: (errorData) => {
            console.log('❌ ERROR EN LOGIN (Código:', code + '):', errorData);
            process.exit(1);
          }
        };
      }
    };
    
    AuthController.login(mockReqLogin, mockResLogin);
  },
  status: (code) => {
    statusCode = code;
    return {
      json: (data) => {
        responseData = data;
        console.log('❌ ERROR AL CREAR ADMIN (Código:', code + '):', responseData);
        process.exit(1);
      }
    };
  }
};

console.log('🏗️  Creando admin de prueba con datos temporales...');

AdminController.createAdmin(mockReqCreate, mockResCreate);