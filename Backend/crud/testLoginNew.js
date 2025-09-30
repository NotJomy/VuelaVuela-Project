import * as AuthController from './src/controllers/auth_controller.js';

// Simular login
const mockReqLogin = {
  body: {
    usuario: 'testnuevo1',
    contrasena: 'temporal123'
  }
};

const mockResLogin = {
  json: (loginData) => {
    console.log('✅ LOGIN EXITOSO:');
    console.log('📋 Datos del usuario:', JSON.stringify(loginData, null, 2));
    process.exit(0);
  },
  status: (code) => {
    return {
      json: (errorData) => {
        console.log('❌ ERROR EN LOGIN (Código:', code + '):', errorData);
        process.exit(1);
      }
    };
  }
};

console.log('🔐 Probando login con admin temporal "testnuevo1"...');
AuthController.login(mockReqLogin, mockResLogin);