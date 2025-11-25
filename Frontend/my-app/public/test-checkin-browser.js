// Prueba simple para check-in que se puede ejecutar en la consola del navegador
async function testCheckInFromBrowser() {
  console.log('🧪 === PRUEBA DE CHECK-IN DESDE NAVEGADOR ===');
  
  const API_BASE_URL = 'http://localhost:4000/api';
  
  // Test 1: Salud del servidor
  try {
    console.log('🩺 Probando salud del servidor...');
    const response = await fetch(`${API_BASE_URL}/health`);
    const data = await response.json();
    console.log('✅ Servidor OK:', data);
  } catch (error) {
    console.error('❌ Error de conexión:', error);
    return;
  }
  
  // Test 2: Buscar por código de reserva/compra
  const codigo = prompt('Ingresa un código de reserva o compra para probar:');
  if (codigo) {
    console.log(`🔍 Probando código: ${codigo}`);
    
    // Probar como compra
    try {
      const compraResponse = await fetch(`${API_BASE_URL}/compras/codigo/${codigo}`);
      console.log(`💳 Compra - Status: ${compraResponse.status}`);
      
      if (compraResponse.ok) {
        const compraData = await compraResponse.json();
        console.log('✅ Compra encontrada:', compraData);
      } else {
        const errorText = await compraResponse.text();
        console.log('❌ Compra no encontrada:', errorText);
      }
    } catch (error) {
      console.error('❌ Error buscando compra:', error);
    }
    
    // Probar como reserva
    try {
      const reservaResponse = await fetch(`${API_BASE_URL}/reservas/codigo/${codigo}`);
      console.log(`📅 Reserva - Status: ${reservaResponse.status}`);
      
      if (reservaResponse.ok) {
        const reservaData = await reservaResponse.json();
        console.log('✅ Reserva encontrada:', reservaData);
      } else {
        const errorText = await reservaResponse.text();
        console.log('❌ Reserva no encontrada:', errorText);
      }
    } catch (error) {
      console.error('❌ Error buscando reserva:', error);
    }
  }
  
  console.log('🏁 Prueba completada');
}

// Función para probar el servicio de check-in del frontend
async function testFrontendCheckInService() {
  console.log('🎨 === PRUEBA DEL SERVICIO FRONTEND ===');
  
  // Simular código de reserva/compra
  const codigo = prompt('Ingresa código para probar servicio frontend:') || 'TEST123';
  
  try {
    // Importar y usar el servicio (esto debe ejecutarse en la página del frontend)
    const { searchByCode } = await import('/src/services/checkInService.ts');
    const result = await searchByCode(codigo);
    console.log('🔍 Resultado del servicio:', result);
  } catch (error) {
    console.error('❌ Error en servicio frontend:', error);
  }
}

console.log('📋 Funciones disponibles:');
console.log('- testCheckInFromBrowser(): Probar APIs directamente');
console.log('- testFrontendCheckInService(): Probar servicio del frontend');
console.log('\nEjecuta cualquiera de estas funciones en la consola del navegador.');