// Debug script para verificar token JWT en el navegador
// Ejecutar en la consola del navegador (F12)

console.log('🔍 === DEBUG TOKEN JWT ===');

// 1. Verificar si hay token guardado
const token = localStorage.getItem('vuelavuela_token');
console.log('🔑 Token en localStorage:', token ? 'EXISTE' : 'NO EXISTE');

if (token) {
  console.log('📝 Token completo:', token);
  
  // 2. Verificar estructura del token
  const parts = token.split('.');
  console.log('🔢 Partes del token:', parts.length, '(debe ser 3)');
  
  if (parts.length === 3) {
    try {
      // 3. Decodificar el header
      const header = JSON.parse(atob(parts[0]));
      console.log('📋 Header:', header);
      
      // 4. Decodificar el payload
      const payload = JSON.parse(atob(parts[1]));
      console.log('📦 Payload:', payload);
      
      // 5. Verificar expiración
      const now = Math.floor(Date.now() / 1000);
      const exp = payload.exp;
      console.log('⏰ Tiempo actual:', now);
      console.log('⏰ Expira en:', exp);
      console.log('⏰ Token expirado?', now > exp ? 'SÍ' : 'NO');
      
      if (now > exp) {
        console.log('❌ TOKEN EXPIRADO - Necesitas hacer login de nuevo');
      } else {
        console.log('✅ Token válido en términos de tiempo');
      }
      
    } catch (error) {
      console.error('❌ Error decodificando token:', error);
    }
  } else {
    console.error('❌ Token mal formado - debe tener 3 partes separadas por puntos');
  }
} else {
  console.log('❌ No hay token - usuario no autenticado');
}

// 6. Verificar estado de autenticación
console.log('👤 Estado de usuario desde contexto:');
console.log('- Verificar en React DevTools si AuthContext tiene usuario y token');

console.log('\n💡 SOLUCIONES POSIBLES:');
console.log('1. Si token expirado: Logout y login de nuevo');
console.log('2. Si no hay token: Hacer login');
console.log('3. Si token mal formado: Limpiar localStorage y login de nuevo');
console.log('4. Si todo parece bien: Verificar JWT_SECRET en backend');