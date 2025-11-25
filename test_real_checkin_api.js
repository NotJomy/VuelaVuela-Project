const axios = require('axios');

const BASE_URL = 'http://localhost:4000/api';

async function testRealData() {
  console.log('🧪 === PROBANDO CON DATOS REALES ===');
  console.log(`🌐 Base URL: ${BASE_URL}`);
  console.log(`📅 Timestamp: ${new Date().toISOString()}\n`);

  try {
    // 1. Probar con código de compra real
    console.log('💳 Probando código de compra real: CMP-DWDXITX6AW (Vuelo VV8479, 25 Nov 19:10)');
    try {
      const compraResponse = await axios.get(`${BASE_URL}/compras/codigo/CMP-DWDXITX6AW`);
      console.log('📊 Status:', compraResponse.status);
      console.log('✅ Compra encontrada:', JSON.stringify(compraResponse.data, null, 2));
    } catch (error) {
      console.log('📊 Status:', error.response?.status);
      console.log('❌ Error:', error.response?.data || error.message);
    }

    console.log('\n' + '='.repeat(50) + '\n');

    // 2. Probar con código de reserva real
    console.log('📅 Probando código de reserva real: RSV-8ZX9S6USNW');
    try {
      const reservaResponse = await axios.get(`${BASE_URL}/reservas/codigo/RSV-8ZX9S6USNW`);
      console.log('📊 Status:', reservaResponse.status);
      console.log('✅ Reserva encontrada:', JSON.stringify(reservaResponse.data, null, 2));
    } catch (error) {
      console.log('📊 Status:', error.response?.status);
      console.log('❌ Error:', error.response?.data || error.message);
    }

    console.log('\n' + '='.repeat(50) + '\n');

    // 3. Probar con documento real
    console.log('🆔 Probando documento real: 1287237801');
    try {
      const comprasDoc = await axios.get(`${BASE_URL}/compras/documento/1287237801`);
      console.log('📊 Status compras:', comprasDoc.status);
      console.log(`✅ Compras encontradas: ${comprasDoc.data.data?.length || 0}`);
      if (comprasDoc.data.data?.length > 0) {
        comprasDoc.data.data.forEach((compra, index) => {
          console.log(`   ${index + 1}. ${compra.codigoCompra} - ${compra.numeroVuelo || compra.codigoVuelo} - ${compra.checkInStatus}`);
        });
      }
    } catch (error) {
      console.log('📊 Status compras:', error.response?.status);
      console.log('❌ Error compras:', error.response?.data || error.message);
    }

    try {
      const reservasDoc = await axios.get(`${BASE_URL}/reservas/documento/1287237801`);
      console.log('📊 Status reservas:', reservasDoc.status);
      console.log(`✅ Reservas encontradas: ${reservasDoc.data.data?.length || 0}`);
      if (reservasDoc.data.data?.length > 0) {
        reservasDoc.data.data.forEach((reserva, index) => {
          console.log(`   ${index + 1}. ${reserva.codigoReserva} - ${reserva.numeroVuelo || reserva.codigoVuelo} - ${reserva.checkInStatus}`);
        });
      }
    } catch (error) {
      console.log('📊 Status reservas:', error.response?.status);
      console.log('❌ Error reservas:', error.response?.data || error.message);
    }

    console.log('\n' + '='.repeat(50) + '\n');

    // 4. Probar con otro documento
    console.log('🆔 Probando documento: 1089931989');
    try {
      const comprasDoc2 = await axios.get(`${BASE_URL}/compras/documento/1089931989`);
      console.log('📊 Status compras:', comprasDoc2.status);
      console.log(`✅ Compras encontradas: ${comprasDoc2.data.data?.length || 0}`);
      if (comprasDoc2.data.data?.length > 0) {
        comprasDoc2.data.data.forEach((compra, index) => {
          console.log(`   ${index + 1}. ${compra.codigoCompra} - ${compra.numeroVuelo || compra.codigoVuelo} - ${compra.checkInStatus}`);
        });
      }
    } catch (error) {
      console.log('📊 Status compras:', error.response?.status);
      console.log('❌ Error compras:', error.response?.data || error.message);
    }

    try {
      const reservasDoc2 = await axios.get(`${BASE_URL}/reservas/documento/1089931989`);
      console.log('📊 Status reservas:', reservasDoc2.status);
      console.log(`✅ Reservas encontradas: ${reservasDoc2.data.data?.length || 0}`);
      if (reservasDoc2.data.data?.length > 0) {
        reservasDoc2.data.data.forEach((reserva, index) => {
          console.log(`   ${index + 1}. ${reserva.codigoReserva} - ${reserva.numeroVuelo || reserva.codigoVuelo} - ${reserva.checkInStatus}`);
        });
      }
    } catch (error) {
      console.log('📊 Status reservas:', error.response?.status);
      console.log('❌ Error reservas:', error.response?.data || error.message);
    }

  } catch (error) {
    console.error('❌ Error general:', error.message);
  }

  console.log('\n🏁 === PRUEBAS CON DATOS REALES COMPLETADAS ===');
}

// Verificar si el servidor está ejecutándose
async function checkServer() {
  try {
    const response = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Servidor conectado\n');
    return true;
  } catch (error) {
    console.log('❌ Servidor no disponible. Asegúrate de que esté ejecutándose en el puerto 4000\n');
    return false;
  }
}

async function main() {
  const serverRunning = await checkServer();
  if (serverRunning) {
    await testRealData();
  }
}

main();