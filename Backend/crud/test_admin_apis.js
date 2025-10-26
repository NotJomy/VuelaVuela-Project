// Test simple de las APIs del panel de administración
import fetch from 'node-fetch';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = 'http://localhost:4000/api';

async function testAdminAPIs() {
  console.log('🧪 Testing APIs del Panel de Administración...\n');

  try {
    // 1. Verificar que el servidor esté ejecutándose
    console.log('1️⃣ Verificando servidor...');
    const testResponse = await fetch(`${API_URL}/test`);
    if (testResponse.ok) {
      const data = await testResponse.json();
      console.log('✅ Servidor funcionando:', data.message);
    } else {
      throw new Error('Servidor no responde correctamente');
    }

    // 2. Crear token de admin válido
    console.log('\n2️⃣ Creando token de admin...');
    const testToken = jwt.sign(
      { 
        id: 13,
        usuario: 'admin_test', 
        rol: 'admin', 
        tabla: 'administrador' 
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    console.log('✅ Token de admin creado');

    // 3. Probar API de conversaciones activas
    console.log('\n3️⃣ Probando API de conversaciones activas...');
    const conversationsResponse = await fetch(`${API_URL}/chat/conversations/active`, {
      headers: {
        'Authorization': `Bearer ${testToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (conversationsResponse.ok) {
      const conversations = await conversationsResponse.json();
      console.log(`✅ API conversaciones: ${conversations.length} conversaciones encontradas`);
    } else {
      const error = await conversationsResponse.text();
      console.log(`❌ API conversaciones falló (${conversationsResponse.status}): ${error}`);
    }

    // 4. Probar API de estadísticas
    console.log('\n4️⃣ Probando API de estadísticas...');
    const statsResponse = await fetch(`${API_URL}/chat/admin/statistics`, {
      headers: {
        'Authorization': `Bearer ${testToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (statsResponse.ok) {
      const stats = await statsResponse.json();
      console.log('✅ API estadísticas:', {
        waiting: stats.conversations_waiting,
        active: stats.conversations_active,
        closedToday: stats.conversations_closed_today
      });
    } else {
      const error = await statsResponse.text();
      console.log(`❌ API estadísticas falló (${statsResponse.status}): ${error}`);
    }

    // 5. Probar API de métricas avanzadas
    console.log('\n5️⃣ Probando API de métricas avanzadas...');
    const metricsResponse = await fetch(`${API_URL}/chat/admin/metrics?period=7d`, {
      headers: {
        'Authorization': `Bearer ${testToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (metricsResponse.ok) {
      const metrics = await metricsResponse.json();
      console.log('✅ API métricas avanzadas:', {
        responseTime: metrics.avg_response_time_minutes,
        categories: metrics.category_distribution?.length || 0,
        hourlyData: metrics.hourly_activity?.length || 0,
        adminPerf: metrics.admin_performance?.length || 0
      });
    } else {
      const error = await metricsResponse.text();
      console.log(`❌ API métricas avanzadas falló (${metricsResponse.status}): ${error}`);
    }

    console.log('\n🎉 Tests de APIs completados!');
    console.log('\n📝 Nota sobre Socket.io:');
    console.log('  El error de conexión Socket.io desde el panel admin puede ser debido a:');
    console.log('  1. Configuración de CORS entre frontend y backend');
    console.log('  2. URL incorrecta de API en el frontend (NEXT_PUBLIC_API_URL)');
    console.log('  3. Problema de autenticación del usuario admin');
    console.log('\n🔧 Para solucionar:');
    console.log('  1. Verificar que NEXT_PUBLIC_API_URL=http://localhost:4000/api');
    console.log('  2. Verificar que el token JWT se esté enviando correctamente');
    console.log('  3. Verificar logs del servidor backend durante la conexión');

  } catch (error) {
    console.error('❌ Error en las pruebas:', error.message);
  }
}

// Ejecutar pruebas
testAdminAPIs().catch(console.error);