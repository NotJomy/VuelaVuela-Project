import * as AdminController from './src/controllers/admin_controller.js';

// Simular verificación directa del admin ID 7
const testAdminId = '7';

const mockReq = {
  params: { idadmin: testAdminId }
};

const mockRes = {
  json: (data) => {
    console.log('✅ VERIFICACIÓN DIRECTA DEL ADMIN:');
    console.log('📋 Resultado:', JSON.stringify(data, null, 2));
    
    if (data.requiere_completar_perfil) {
      console.log('🚨 ¡EL ADMIN SÍ NECESITA COMPLETAR PERFIL!');
    } else {
      console.log('❌ El admin NO necesita completar perfil');
    }
    process.exit(0);
  },
  status: (code) => {
    return {
      json: (errorData) => {
        console.log('❌ ERROR EN VERIFICACIÓN (Código:', code + '):', errorData);
        process.exit(1);
      }
    };
  }
};

console.log('🔍 Verificando admin ID:', testAdminId);
AdminController.checkProfileCompletion(mockReq, mockRes);