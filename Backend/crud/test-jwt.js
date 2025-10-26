// Script para probar verificación JWT en el backend
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
console.log('🔑 JWT_SECRET configurado:', JWT_SECRET ? 'SÍ' : 'NO');
console.log('🔑 JWT_SECRET:', JWT_SECRET);

// Función para probar un token
function testToken(tokenString) {
  console.log('\n🧪 === PROBANDO TOKEN ===');
  console.log('Token recibido:', tokenString ? `${tokenString.substring(0, 50)}...` : 'NULO');
  
  if (!tokenString) {
    console.log('❌ Token no proporcionado');
    return;
  }
  
  try {
    const decoded = jwt.verify(tokenString, JWT_SECRET);
    console.log('✅ Token válido!');
    console.log('📦 Payload decodificado:', decoded);
    
    // Verificar estructura del token
    if (decoded.rol) {
      console.log('👤 Rol:', decoded.rol);
    }
    if (decoded.tabla) {
      console.log('📋 Tabla:', decoded.tabla);  
    }
    if (decoded.id) {
      console.log('🆔 ID:', decoded.id);
    }
    if (decoded.exp) {
      const now = Math.floor(Date.now() / 1000);
      console.log('⏰ Expira en:', new Date(decoded.exp * 1000));
      console.log('⏰ ¿Expirado?', now > decoded.exp ? 'SÍ' : 'NO');
    }
    
  } catch (error) {
    console.error('❌ Token inválido:', error.message);
    console.error('❌ Detalles del error:', error);
  }
}

// Si quieres probar con un token específico, descomenta la siguiente línea:
// testToken('PEGA_AQUÍ_TU_TOKEN_JWT');

console.log('\n💡 Para probar:');
console.log('1. Ve a tu navegador');
console.log('2. Abre DevTools (F12)');
console.log('3. En Console, ejecuta: localStorage.getItem("vuelavuela_token")');
console.log('4. Copia el token y pégalo en la línea comentada arriba');
console.log('5. Ejecuta: node test-jwt.js');

export { testToken };