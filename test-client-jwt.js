// Test rápido para verificar el login de cliente con JWT
// Ejecutar en la consola del navegador después de hacer login

console.log('🧪 === TEST DE JWT PARA CLIENTE ===');

// 1. Verificar token en localStorage
const token = localStorage.getItem('vuelavuela_token');
console.log('🔑 Token existe:', token ? 'SÍ' : 'NO');

if (token) {
  console.log('📝 Token (primeros 50 chars):', token.substring(0, 50) + '...');
  
  // 2. Verificar estructura JWT (debe tener 3 partes)
  const parts = token.split('.');
  console.log('🔢 Partes del token:', parts.length, '(debe ser 3)');
  
  if (parts.length === 3) {
    try {
      // 3. Decodificar payload
      const payload = JSON.parse(atob(parts[1]));
      console.log('📦 Payload decodificado:', payload);
      
      // 4. Verificar campos necesarios para Socket.IO
      console.log('🆔 ID:', payload.id);
      console.log('👤 Usuario:', payload.usuario);
      console.log('📋 Rol:', payload.rol);
      console.log('🏷️ Tabla:', payload.tabla);
      
      // 5. Verificar expiración
      const now = Math.floor(Date.now() / 1000);
      const exp = payload.exp;
      console.log('⏰ Expira:', new Date(exp * 1000).toLocaleString());
      console.log('⏰ ¿Expirado?', now > exp ? 'SÍ ❌' : 'NO ✅');
      
      // 6. Verificar formato esperado por Socket.IO
      const hasRequiredFields = payload.id && payload.usuario && payload.rol && payload.tabla;
      console.log('✅ Tiene campos requeridos:', hasRequiredFields ? 'SÍ' : 'NO');
      
      if (hasRequiredFields && payload.rol === 'cliente') {
        console.log('🎉 TOKEN JWT VÁLIDO PARA CLIENTE - Socket.IO debería funcionar');
      } else {
        console.log('❌ Token no tiene formato correcto para cliente');
      }
      
    } catch (error) {
      console.error('❌ Error decodificando token:', error);
    }
  } else {
    console.error('❌ Token mal formado');
  }
} else {
  console.log('❌ No hay token - necesitas hacer login');
}

console.log('\n💡 Si el token es válido, el chat debería conectarse correctamente');