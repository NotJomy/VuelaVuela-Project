// Script de prueba para verificar las APIs de check-in
const API_BASE_URL = 'http://localhost:4000/api';

async function testCheckInAPIs() {
  console.log('🧪 === INICIANDO PRUEBAS DE API CHECK-IN ===');
  console.log(`🌐 Base URL: ${API_BASE_URL}`);
  console.log(`📅 Timestamp: ${new Date().toISOString()}`);

  // Probar endpoint de salud
  try {
    console.log('\n🩺 Probando endpoint de salud...');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const healthResponse = await fetch(`${API_BASE_URL}/health`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    
    if (!healthResponse.ok) {
      console.error(`❌ Error de salud: HTTP ${healthResponse.status}`);
      return;
    }
    
    const healthData = await healthResponse.json();
    console.log('✅ Servidor funcionando:', healthData);
  } catch (error) {
    if (error.name === 'AbortError') {
      console.error('❌ Timeout: El servidor no responde en 5 segundos');
    } else {
      console.error('❌ Servidor no responde:', error.message);
    }
    console.error('💡 Asegúrate de que el servidor esté ejecutándose en el puerto 4000');
    return;
  }

  // Probar búsqueda por código de compra (usar códigos reales de la BD)
  const codigosCompra = ['CMP-123', 'CMP-456']; // Cambiar por códigos reales
  
  for (const codigo of codigosCompra) {
    try {
      console.log(`\n💳 Probando búsqueda por código de compra: ${codigo}`);
      const compraResponse = await fetch(`${API_BASE_URL}/compras/codigo/${codigo}`);
      console.log(`📊 Status: ${compraResponse.status}`);
      
      if (compraResponse.ok) {
        const compraData = await compraResponse.json();
        console.log('✅ Compra encontrada:', compraData);
      } else {
        const errorText = await compraResponse.text();
        console.log('❌ Error:', errorText);
      }
    } catch (error) {
      console.error('❌ Error en búsqueda de compra:', error.message);
    }
  }

  // Probar búsqueda por código de reserva
  const codigosReserva = ['RSV-123', 'RSV-456']; // Cambiar por códigos reales
  
  for (const codigo of codigosReserva) {
    try {
      console.log(`\n📅 Probando búsqueda por código de reserva: ${codigo}`);
      const reservaResponse = await fetch(`${API_BASE_URL}/reservas/codigo/${codigo}`);
      console.log(`📊 Status: ${reservaResponse.status}`);
      
      if (reservaResponse.ok) {
        const reservaData = await reservaResponse.json();
        console.log('✅ Reserva encontrada:', reservaData);
      } else {
        const errorText = await reservaResponse.text();
        console.log('❌ Error:', errorText);
      }
    } catch (error) {
      console.error('❌ Error en búsqueda de reserva:', error.message);
    }
  }

  // Probar búsqueda por documento
  const documentos = ['12345678', '87654321']; // Cambiar por documentos reales
  
  for (const documento of documentos) {
    try {
      console.log(`\n🆔 Probando búsqueda por documento: ${documento}`);
      
      // Compras por documento
      const comprasResponse = await fetch(`${API_BASE_URL}/compras/documento/${documento}`);
      console.log(`📊 Status compras: ${comprasResponse.status}`);
      if (comprasResponse.ok) {
        const comprasData = await comprasResponse.json();
        console.log(`✅ Compras encontradas: ${comprasData.data?.length || 0}`);
      }
      
      // Reservas por documento
      const reservasResponse = await fetch(`${API_BASE_URL}/reservas/documento/${documento}`);
      console.log(`📊 Status reservas: ${reservasResponse.status}`);
      if (reservasResponse.ok) {
        const reservasData = await reservasResponse.json();
        console.log(`✅ Reservas encontradas: ${reservasData.data?.length || 0}`);
      }
    } catch (error) {
      console.error('❌ Error en búsqueda por documento:', error.message);
    }
  }

  console.log('\n🏁 === PRUEBAS COMPLETADAS ===');
}

// Ejecutar pruebas
testCheckInAPIs().catch(console.error);