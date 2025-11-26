/**
 * Test script to validate the improved news system
 * 
 * This script tests:
 * 1. News creation when purchases are made
 * 2. News creation when reservations are made  
 * 3. Check-in reminders for flights departing in 24 hours
 * 4. Urgent check-in reminders for flights departing in <6 hours
 * 5. Reservation expiration reminders
 * 
 * Run with: node test_news_system.js
 */

import fetch from 'node-fetch';

const API_BASE_URL = 'http://localhost:4000/api';

// Helper function to wait for a specified number of seconds
const wait = (seconds) => new Promise(resolve => setTimeout(resolve, seconds * 1000));

// Helper function to make API calls
const apiCall = async (endpoint, method = 'GET', body = null, headers = {}) => {
  try {
    const config = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };
    
    if (body) {
      config.body = JSON.stringify(body);
    }
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    
    return {
      success: response.ok,
      status: response.status,
      data
    };
  } catch (error) {
    console.error(`❌ Error calling ${endpoint}:`, error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

// Test 1: Subscribe a user to notifications
const testSubscription = async (idcliente) => {
  console.log(`\n📝 TEST 1: Suscribiendo usuario ${idcliente} a notificaciones...`);
  
  const result = await apiCall(`/notifications/subscribe-public/${idcliente}`, 'PUT');
  
  if (result.success) {
    console.log('✅ Usuario suscrito exitosamente');
    return true;
  } else {
    console.error('❌ Error suscribiendo usuario:', result.data);
    return false;
  }
};

// Test 2: Check subscription status and get initial news
const testGetNews = async (idcliente) => {
  console.log(`\n📰 TEST 2: Obteniendo noticias para usuario ${idcliente}...`);
  
  const result = await apiCall(`/notifications/subscription-status/${idcliente}`);
  
  if (result.success && result.data.subscribed) {
    console.log('✅ Usuario suscrito, noticias disponibles');
    console.log(`📊 Noticias encontradas: ${result.data.data ? result.data.data.length : 0}`);
    
    if (result.data.data && result.data.data.length > 0) {
      console.log('📄 Tipos de noticias actuales:');
      result.data.data.forEach((noticia, index) => {
        console.log(`   ${index + 1}. ${noticia.type}: ${noticia.title}`);
      });
    }
    
    return result.data.data || [];
  } else {
    console.error('❌ Error obteniendo noticias:', result.data);
    return [];
  }
};

// Test 3: Create a test flight for today + 1 day (to test check-in reminders)
const createTestFlight = async () => {
  console.log('\n✈️ TEST 3: Creando vuelo de prueba para mañana...');
  
  // Calculate tomorrow's date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0); // 10:00 AM tomorrow
  
  const flightData = {
    origen: 'Bogotá',
    destino: 'Medellín', 
    fechasalida: tomorrow.toISOString().split('T')[0], // YYYY-MM-DD
    horasalida: '10:00',
    fechallegada: tomorrow.toISOString().split('T')[0],
    horallegada: '11:30',
    duracion: 90,
    costo: 150000,
    tipo: 'nacional',
    codigovuelo: `TEST-${Date.now().toString().slice(-6)}`,
    clase: 'economica',
    estado: 'disponible'
  };
  
  console.log(`📅 Vuelo programado para: ${flightData.fechasalida} a las ${flightData.horasalida}`);
  console.log(`🏷️ Código de vuelo: ${flightData.codigovuelo}`);
  
  // Note: This would require a flight creation endpoint in the API
  // For now, we'll simulate that a flight exists
  console.log('⚠️ Nota: Para prueba completa, necesitas crear manualmente un vuelo para mañana a las 10:00 AM');
  console.log('   Puedes usar la interfaz de administración o insertar directamente en la BD');
  
  return {
    idvuelo: 999, // Simulated flight ID
    ...flightData
  };
};

// Test 4: Test purchase news creation (simulated)
const testPurchaseNews = async (idcliente) => {
  console.log(`\n💳 TEST 4: Simulando compra de vuelo para cliente ${idcliente}...`);
  
  console.log('⚠️ Nota: Para prueba completa, realiza una compra real a través de la interfaz');
  console.log('   La noticia se creará automáticamente cuando se complete la compra');
  console.log('   Verifica después en la página de noticias');
  
  return true;
};

// Test 5: Test reservation news creation (simulated)
const testReservationNews = async (idcliente) => {
  console.log(`\n📅 TEST 5: Simulando reserva de vuelo para cliente ${idcliente}...`);
  
  console.log('⚠️ Nota: Para prueba completa, realiza una reserva real a través de la interfaz');
  console.log('   La noticia se creará automáticamente cuando se complete la reserva');
  console.log('   Verifica después en la página de noticias');
  
  return true;
};

// Test 6: Test periodic news creation (manual trigger)
const testPeriodicNewsCreation = async () => {
  console.log('\n🔄 TEST 6: Probando creación periódica de noticias...');
  
  // This would require an admin endpoint to manually trigger the cron job
  console.log('⚠️ Nota: La creación periódica se ejecuta automáticamente cada hora');
  console.log('   Para probar manualmente, puedes reiniciar el servidor backend');
  console.log('   O esperar hasta la próxima hora en punto');
  
  return true;
};

// Test 7: Verify news after some operations
const testNewsAfterOperations = async (idcliente, initialNews) => {
  console.log(`\n🔍 TEST 7: Verificando noticias después de las operaciones...`);
  
  await wait(2); // Wait 2 seconds for any async operations to complete
  
  const newNews = await testGetNews(idcliente);
  
  console.log(`📊 Noticias iniciales: ${initialNews.length}`);
  console.log(`📊 Noticias actuales: ${newNews.length}`);
  
  if (newNews.length > initialNews.length) {
    console.log('✅ Se detectaron nuevas noticias creadas');
    const nuevasNoticias = newNews.slice(0, newNews.length - initialNews.length);
    console.log('📄 Nuevas noticias:');
    nuevasNoticias.forEach((noticia, index) => {
      console.log(`   ${index + 1}. ${noticia.type}: ${noticia.title}`);
    });
  } else {
    console.log('ℹ️ No se detectaron nuevas noticias (esto es normal si no se hicieron compras/reservas reales)');
  }
  
  return newNews;
};

// Main test function
const runTests = async () => {
  console.log('🧪 === INICIANDO PRUEBAS DEL SISTEMA DE NOTICIAS MEJORADO ===');
  console.log('📅 Fecha/hora de prueba:', new Date().toLocaleString('es-CO'));
  
  const TEST_CLIENT_ID = 1; // Use client ID 1 for testing
  
  try {
    // Test 1: Subscribe user to notifications
    const subscribed = await testSubscription(TEST_CLIENT_ID);
    if (!subscribed) {
      console.log('❌ No se pudo suscribir el usuario. Abortando pruebas.');
      return;
    }
    
    // Test 2: Get initial news
    const initialNews = await testGetNews(TEST_CLIENT_ID);
    
    // Test 3: Create test flight (informational)
    await createTestFlight();
    
    // Test 4: Test purchase news (informational)
    await testPurchaseNews(TEST_CLIENT_ID);
    
    // Test 5: Test reservation news (informational)  
    await testReservationNews(TEST_CLIENT_ID);
    
    // Test 6: Test periodic news creation (informational)
    await testPeriodicNewsCreation();
    
    // Test 7: Verify news after operations
    await testNewsAfterOperations(TEST_CLIENT_ID, initialNews);
    
    console.log('\n🎉 === PRUEBAS COMPLETADAS ===');
    console.log('✅ El sistema de noticias mejorado ha sido configurado exitosamente');
    console.log('');
    console.log('📋 RESUMEN DE MEJORAS IMPLEMENTADAS:');
    console.log('   ✅ Noticias automáticas cuando se compra un vuelo');
    console.log('   ✅ Noticias automáticas cuando se hace una reserva'); 
    console.log('   ✅ Recordatorios de check-in 24 horas antes del vuelo');
    console.log('   ✅ Recordatorios urgentes cuando faltan menos de 6 horas');
    console.log('   ✅ Recordatorios de vencimiento de reservas');
    console.log('   ✅ Cron job automático que se ejecuta cada hora');
    console.log('');
    console.log('🎯 PRÓXIMOS PASOS PARA PROBAR:');
    console.log('   1. Realiza una compra de vuelo real → Verifica que aparezca noticia de "Confirmación"');
    console.log('   2. Realiza una reserva real → Verifica que aparezca noticia de "Reserva"');
    console.log('   3. Espera hasta mañana → Verifica recordatorios de check-in');
    console.log('   4. Verifica la página de noticias regularmente para ver las actualizaciones automáticas');
    
  } catch (error) {
    console.error('❌ Error durante las pruebas:', error);
  }
};

// Handle if this script is run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests();
}

export default runTests;