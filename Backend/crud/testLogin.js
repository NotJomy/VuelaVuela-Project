import pool from './src/database.js';
import * as AuthController from './src/controllers/auth_controller.js';

// Simular una request y response
const mockReq = {
  body: {
    usuario: 'Balatro',
    contrasena: 'tu_contraseña_aqui' // Debes reemplazar esto con la contraseña correcta
  }
};

let responseData = null;
let statusCode = 200;

const mockRes = {
  json: (data) => {
    responseData = data;
    console.log('🎯 RESPUESTA DEL LOGIN:', responseData);
    process.exit(0);
  },
  status: (code) => {
    statusCode = code;
    return {
      json: (data) => {
        responseData = data;
        console.log('❌ ERROR EN LOGIN (Código:', code + '):', responseData);
        process.exit(0);
      }
    };
  }
};

console.log('🔐 Probando login con usuario "Balatro"...');
console.log('⚠️  NOTA: Asegúrate de poner la contraseña correcta en este script');

AuthController.login(mockReq, mockRes);