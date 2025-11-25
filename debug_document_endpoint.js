const axios = require('axios');

const BASE_URL = 'http://localhost:4000/api';

async function testDocumentEndpoint() {
  console.log('🔍 === VERIFICACIÓN DETALLADA DEL ENDPOINT POR DOCUMENTO ===');
  console.log(`🌐 Base URL: ${BASE_URL}`);
  console.log(`📅 Timestamp: ${new Date().toISOString()}\n`);

  try {
    console.log('🆔 Probando documento real: 1287237801');
    
    const response = await axios.get(`${BASE_URL}/compras/documento/1287237801`);
    console.log('📊 Status:', response.status);
    console.log('✅ Respuesta completa:', JSON.stringify(response.data, null, 2));
    
    if (response.data.data && response.data.data.length > 0) {
      const primerCompra = response.data.data[0];
      console.log('\n🔍 Analizando primera compra:');
      console.log('- codigoCompra:', primerCompra.codigoCompra);
      console.log('- codigocompra:', primerCompra.codigocompra);  
      console.log('- numeroVuelo:', primerCompra.numeroVuelo);
      console.log('- codigoVuelo:', primerCompra.codigoVuelo);
      console.log('- codigovuelo:', primerCompra.codigovuelo);
      console.log('- flightNumber:', primerCompra.flightNumber);
      console.log('- checkInStatus:', primerCompra.checkInStatus);
      console.log('- checkInWindow:', primerCompra.checkInWindow);
    }
    
  } catch (error) {
    console.log('📊 Status:', error.response?.status);
    console.log('❌ Error:', error.response?.data || error.message);
  }

  console.log('\n🏁 === VERIFICACIÓN COMPLETADA ===');
}

// Función principal
async function main() {
  // Verificar servidor
  try {
    await axios.get(`${BASE_URL}/health`);
    console.log('✅ Servidor conectado\n');
    await testDocumentEndpoint();
  } catch (error) {
    console.log('❌ Servidor no disponible\n');
  }
}

main();