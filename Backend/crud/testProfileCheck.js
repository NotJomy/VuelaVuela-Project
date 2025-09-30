import * as AdminController from './src/controllers/admin_controller.js';

// Simular verificación de perfil
const mockReq = {
  params: { idadmin: '7' }, // ID del admin que acabamos de crear
  headers: { authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c3VhcmlvIjoidGVzdG51ZXZvMSIsInJvbCI6ImFkbWluIiwidGFibGEiOiJhZG1pbmlzdHJhZG9yIiwiaWF0IjoxNzU5MTk3MDk5LCJleHAiOjE3NTkyODM0OTl9.EVhbgTE_z1kMr5wgP3k3GLGF1XbmQpVA6k8hEogxKFw' }
};

const mockRes = {
  json: (data) => {
    console.log('✅ VERIFICACIÓN DE PERFIL:');
    console.log('📋 Resultado:', JSON.stringify(data, null, 2));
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

console.log('🔍 Verificando si el admin requiere completar perfil...');
AdminController.checkProfileCompletion(mockReq, mockRes);