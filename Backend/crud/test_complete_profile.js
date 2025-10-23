import fetch from 'node-fetch';

const API_BASE_URL = 'http://localhost:4000/api';

// Test de completar perfil de administrador
async function testCompleteProfile() {
  console.log('🧪 === TEST: Completar Perfil de Administrador ===');
  
  try {
    // Datos de prueba para completar perfil
    const profileData = {
      cedula: '12345678',
      nombre: 'Juan Carlos',
      apellido: 'Pérez López',
      fechaNacimiento: '1990-05-15',
      genero: 'masculino',
      direccionFacturacion: 'Calle 123 #45-67, Barrio El Centro',
      pais: 'Colombia',
      estado: 'Cundinamarca',
      ciudad: 'Bogotá'
    };

    // Crear FormData para simular envío desde frontend
    const formData = new URLSearchParams();
    Object.entries(profileData).forEach(([key, value]) => {
      formData.append(key, value);
    });

    console.log('📦 Datos a enviar:', profileData);

    // Realizar petición (necesitarías un token real para que funcione)
    const url = `${API_BASE_URL}/admins/1/complete-profile`;
    console.log('🌐 URL:', url);
    console.log('📋 FormData:', Array.from(formData.entries()));

    // Este test solo muestra los datos que se enviarían
    console.log('✅ Test preparado correctamente');
    console.log('⚠️ Para ejecutar realmente necesitas:');
    console.log('   1. Un administrador con ID válido');
    console.log('   2. Un token JWT válido');
    console.log('   3. Que el administrador requiera completar perfil');

  } catch (error) {
    console.error('❌ Error en test:', error);
  }
}

// Función para validar estructura de datos
function validateProfileData(data) {
  const requiredFields = [
    'cedula', 'nombre', 'apellido', 'fechaNacimiento', 
    'genero', 'direccionFacturacion', 'pais'
  ];

  const missing = requiredFields.filter(field => !data[field]);
  
  if (missing.length > 0) {
    console.error('❌ Campos faltantes:', missing);
    return false;
  }

  console.log('✅ Todos los campos requeridos están presentes');
  return true;
}

// Ejecutar test
testCompleteProfile();