// Script para probar la API de tarjetas directamente
const API_URL = 'http://localhost:4000/api';

async function testTarjetasAPI() {
  console.log('🧪 Iniciando pruebas de la API de Tarjetas desde el frontend...\n');
  
  try {
    // 1. Probar conexión del servidor
    console.log('1️⃣ Probando conexión del servidor...');
    const testResponse = await fetch(`${API_URL}/test`);
    const testData = await testResponse.json();
    console.log('✅ Servidor respondiendo:', testData.message);
    
    // 2. Datos de prueba
    const testTarjeta = {
      idcliente: 1, // Cambia esto por un ID de cliente válido
      nombre_tarjeta: 'Mi Visa de Prueba',
      numerotarjeta: '4111111111111111',
      fechavencimiento: '12/25',
      titular: 'USUARIO PRUEBA',
      banco: 'Visa',
      cvv: '123',
      estilo_tarjeta: 'clasico'
    };
    
    // 3. Probar creación de tarjeta
    console.log('\n2️⃣ Probando creación de tarjeta...');
    const createResponse = await fetch(`${API_URL}/tarjetas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testTarjeta)
    });
    
    const createData = await createResponse.json();
    
    if (createResponse.ok) {
      console.log('✅ Tarjeta creada exitosamente:', createData);
      
      // 4. Probar obtención de tarjetas
      console.log('\n3️⃣ Probando obtención de tarjetas...');
      const getResponse = await fetch(`${API_URL}/tarjetas/cliente/${testTarjeta.idcliente}`);
      const getData = await getResponse.json();
      
      if (getResponse.ok) {
        console.log('✅ Tarjetas obtenidas:', getData);
      } else {
        console.log('❌ Error obteniendo tarjetas:', getData);
      }
      
    } else {
      console.log('❌ Error creando tarjeta:', createData);
    }
    
  } catch (error) {
    console.error('❌ Error en las pruebas:', error);
  }
}

// Ejecutar cuando se cargue la página
if (typeof window !== 'undefined') {
  // En el navegador
  window.testTarjetasAPI = testTarjetasAPI;
  console.log('🔧 Funciones de prueba cargadas. Ejecuta testTarjetasAPI() en la consola.');
} else {
  // En Node.js
  testTarjetasAPI();
}