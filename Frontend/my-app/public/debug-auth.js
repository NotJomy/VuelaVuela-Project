// Script para verificar el estado de autenticación en localStorage
// Ejecutar en la consola del navegador: checkAuthState()

function checkAuthState() {
  console.log('🔍 Verificando estado de autenticación...\n');
  
  // 1. Verificar tokens
  const tokenVuela = localStorage.getItem('vuelavuela_token');
  const tokenLegacy = localStorage.getItem('token');
  
  console.log('🔑 TOKENS:');
  console.log('   vuelavuela_token:', tokenVuela ? `${tokenVuela.substring(0, 20)}...` : 'No encontrado');
  console.log('   token (legacy):', tokenLegacy ? `${tokenLegacy.substring(0, 20)}...` : 'No encontrado');
  
  // 2. Verificar datos de usuario
  const userData = localStorage.getItem('vuelavuela_user');
  
  console.log('\n👤 DATOS DE USUARIO:');
  if (userData) {
    try {
      const user = JSON.parse(userData);
      console.log('   Usuario completo:', user);
      console.log('   Rol:', user.rol);
      console.log('   ID Cliente:', user.idcliente);
      console.log('   ID General:', user.id);
      console.log('   Usuario:', user.usuario);
    } catch (error) {
      console.error('   ❌ Error parseando datos de usuario:', error);
      console.log('   Raw data:', userData);
    }
  } else {
    console.log('   ⚠️ No hay datos de usuario guardados');
  }
  
  // 3. Verificar si el token está expirado (si es JWT)
  if (tokenVuela && tokenVuela.includes('.')) {
    try {
      const base64Url = tokenVuela.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const decoded = JSON.parse(jsonPayload);
      const currentTime = Math.floor(Date.now() / 1000);
      
      console.log('\n🔍 ANÁLISIS DEL TOKEN JWT:');
      console.log('   Contenido decodificado:', decoded);
      console.log('   Expira en:', decoded.exp ? new Date(decoded.exp * 1000) : 'No definido');
      console.log('   Tiempo actual:', new Date());
      console.log('   ¿Expirado?', decoded.exp && decoded.exp < currentTime ? 'SÍ' : 'NO');
    } catch (error) {
      console.error('   ❌ Error decodificando JWT:', error);
    }
  }
  
  // 4. Recomendaciones
  console.log('\n💡 RECOMENDACIONES:');
  if (!tokenVuela && !tokenLegacy) {
    console.log('   ❌ No hay tokens - necesitas hacer login');
  } else if (!userData) {
    console.log('   ❌ No hay datos de usuario - necesitas hacer login');
  } else {
    console.log('   ✅ Autenticación parece correcta');
  }
}

// Función para limpiar autenticación
function clearAuth() {
  console.log('🧹 Limpiando autenticación...');
  localStorage.removeItem('vuelavuela_token');
  localStorage.removeItem('vuelavuela_user');
  localStorage.removeItem('token');
  console.log('✅ Autenticación limpiada. Recarga la página y haz login nuevamente.');
}

// Función para simular login de cliente (solo para pruebas)
function simulateClientLogin() {
  console.log('🧪 Simulando login de cliente...');
  
  const fakeUser = {
    id: 1,
    idcliente: 1,
    usuario: 'cliente_test',
    rol: 'cliente',
    tabla: 'cliente',
    nombre: 'Cliente',
    apellido: 'Prueba',
    correo: 'cliente@test.com',
    activo: true
  };
  
  const fakeToken = 'fake_token_for_testing';
  
  localStorage.setItem('vuelavuela_user', JSON.stringify(fakeUser));
  localStorage.setItem('vuelavuela_token', fakeToken);
  localStorage.setItem('token', fakeToken);
  
  console.log('✅ Login simulado completado. Recarga la página.');
  console.log('⚠️ NOTA: Este es solo para pruebas, no funcionará con la API real.');
}

// Hacer funciones disponibles globalmente
if (typeof window !== 'undefined') {
  window.checkAuthState = checkAuthState;
  window.clearAuth = clearAuth;
  window.simulateClientLogin = simulateClientLogin;
  
  console.log('🔧 Funciones de debug cargadas:');
  console.log('   - checkAuthState() - Ver estado actual');
  console.log('   - clearAuth() - Limpiar autenticación');
  console.log('   - simulateClientLogin() - Simular login (solo pruebas)');
}