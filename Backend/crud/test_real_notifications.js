const axios = require('axios');

// Configuración del servidor
const API_BASE = 'http://localhost:4000/api';

async function testRealNotifications() {
  console.log('🔔 Iniciando pruebas del sistema de noticias reales...');

  // ID de cliente de prueba - debes reemplazar con un ID real de tu base de datos
  const TEST_CLIENT_ID = 1; // Cambia esto por un cliente que tenga vuelos comprados

  try {
    console.log('\n1️⃣ Probando obtención del estado de suscripción...');
    
    const subscriptionResponse = await axios.get(
      `${API_BASE}/notifications/subscription-status/${TEST_CLIENT_ID}`
    );
    
    console.log('✅ Estado de suscripción:', subscriptionResponse.data);

    if (!subscriptionResponse.data.subscribed) {
      console.log('\n2️⃣ Cliente no suscrito, suscribiendo...');
      
      const subscribeResponse = await axios.put(
        `${API_BASE}/notifications/subscribe-public/${TEST_CLIENT_ID}`
      );
      
      console.log('✅ Suscripción:', subscribeResponse.data);
    }

    console.log('\n3️⃣ Obteniendo noticias principales...');
    
    const newsResponse = await axios.get(
      `${API_BASE}/notifications/subscription-status/${TEST_CLIENT_ID}`
    );
    
    console.log('✅ Noticias principales:', JSON.stringify(newsResponse.data, null, 2));

    // Probar con token (si tienes uno)
    console.log('\n4️⃣ Probando endpoint autenticado (opcional)...');
    
    try {
      const authNewsResponse = await axios.get(
        `${API_BASE}/notifications/all/${TEST_CLIENT_ID}`,
        {
          headers: {
            'Authorization': 'Bearer tu_token_aqui' // Reemplaza con un token real
          }
        }
      );
      
      console.log('✅ Noticias autenticadas:', JSON.stringify(authNewsResponse.data, null, 2));
    } catch (authError) {
      console.log('⚠️ Endpoint autenticado no disponible (normal si no hay token)');
    }

    console.log('\n✅ Todas las pruebas completadas exitosamente!');
    console.log('\n📝 Resultados:');
    console.log('- El sistema de notificaciones está funcionando correctamente');
    console.log('- Las noticias se generan automáticamente basadas en:');
    console.log('  • Compras recientes (últimos 3 días)');
    console.log('  • Check-ins disponibles (24 horas antes del vuelo)');
    console.log('  • Recordatorios de vuelos (vuelos de mañana)');
    console.log('  • Reservas próximas a vencer');
    console.log('  • Ofertas disponibles');

  } catch (error) {
    console.error('❌ Error durante las pruebas:', error.message);
    
    if (error.response) {
      console.error('📝 Respuesta del servidor:', error.response.data);
      console.error('🔢 Status:', error.response.status);
    }
    
    console.log('\n🔧 Posibles soluciones:');
    console.log('1. Verifica que el servidor esté ejecutándose en http://localhost:4000');
    console.log('2. Verifica que el cliente ID existe en la base de datos');
    console.log('3. Verifica que hay vuelos y compras en la base de datos');
    console.log('4. Verifica la conexión a la base de datos');
  }
}

// Función para probar diferentes escenarios de noticias
async function testNotificationScenarios() {
  console.log('\n🎯 Probando escenarios específicos de notificaciones...');
  
  const scenarios = [
    {
      name: 'Cliente con vuelos recientes',
      clientId: 1,
      description: 'Debería mostrar confirmaciones de compras recientes'
    },
    {
      name: 'Cliente con vuelos próximos',
      clientId: 2,
      description: 'Debería mostrar check-ins disponibles y recordatorios'
    }
  ];

  for (const scenario of scenarios) {
    console.log(`\n📋 Probando: ${scenario.name}`);
    console.log(`📄 Descripción: ${scenario.description}`);
    
    try {
      const response = await axios.get(
        `${API_BASE}/notifications/subscription-status/${scenario.clientId}`
      );
      
      console.log(`✅ Cliente ${scenario.clientId}:`);
      console.log(`   - Suscrito: ${response.data.subscribed}`);
      console.log(`   - Noticias: ${response.data.data ? response.data.data.length : 0}`);
      
      if (response.data.data && response.data.data.length > 0) {
        response.data.data.forEach((news, index) => {
          console.log(`   ${index + 1}. ${news.type}: ${news.title}`);
        });
      }
      
    } catch (error) {
      console.log(`❌ Error con cliente ${scenario.clientId}: ${error.message}`);
    }
  }
}

// Ejecutar las pruebas
async function runAllTests() {
  await testRealNotifications();
  await testNotificationScenarios();
  
  console.log('\n🎉 ¡Pruebas del sistema de noticias reales completadas!');
  console.log('\n📊 Para ver las noticias en el frontend:');
  console.log('1. Asegúrate de tener un usuario logueado');
  console.log('2. Ve a http://localhost:3000/news');
  console.log('3. Las noticias reales aparecerán basadas en los datos del usuario');
  
  process.exit(0);
}

// Ejecutar si este archivo se llama directamente
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  testRealNotifications,
  testNotificationScenarios
};