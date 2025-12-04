// Test script para verificar conectividad con el backend
declare global {
  interface Window {
    testBackendConnection?: () => Promise<void>;
  }
}
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
    ? 'https://vuelavuela-project.onrender.com/api' 
    : 'http://localhost:4000/api');

async function testBackendConnection() {
  try {
    console.log('🧪 Probando conexión con el backend...');
    
    // Test 1: Ping general
    const pingResponse = await fetch(API_BASE_URL);
    console.log('✅ Ping al backend exitoso:', pingResponse.status);
    const pingData = await pingResponse.json();
    console.log('📋 Respuesta del ping:', pingData);
    
    // Test 2: GET a clientes
    const clientsResponse = await fetch(`${API_BASE_URL}/clientes`);
    console.log('✅ GET clientes exitoso:', clientsResponse.status);
    const clientsData = await clientsResponse.json();
    console.log('📋 Datos de clientes:', clientsData);
    
  } catch (error) {
    console.error('❌ Error de conectividad:', error);
  }
}

// Ejecutar test automáticamente
if (typeof window !== 'undefined') {
  window.testBackendConnection = testBackendConnection;
}

export { testBackendConnection };