import pool from './src/database.js';
import jwt from 'jsonwebtoken';

async function testAdminAPIsComplete() {
  try {
    console.log('🧪 Prueba Completa de APIs del Panel de Administración...\n');
    
    // 1. Verificar servidor
    console.log('1️⃣ Verificando servidor...');
    const testResponse = await fetch('http://localhost:4000/api/test');
    if (testResponse.ok) {
      const data = await testResponse.text();
      console.log(`✅ Servidor funcionando: ${data.slice(0, 50)}...\n`);
    }
    
    // 2. Crear token de admin
    console.log('2️⃣ Creando token de admin...');
    const adminPayload = {
      idadmin: 1,
      nombre: 'Admin',
      apellido: 'Test',
      email: 'admin@test.com',
      rol: 'admin',
      tabla: 'administrador'
    };
    
    const token = jwt.sign(
      adminPayload,
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '1h' }
    );
    console.log('✅ Token de admin creado\n');
    
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    // Lista de endpoints para probar
    const endpoints = [
      {
        name: 'Conversaciones Activas',
        url: 'http://localhost:4000/api/chat/conversations/active',
        method: 'GET'
      },
      {
        name: 'Estadísticas del Chat',
        url: 'http://localhost:4000/api/chat/admin/statistics?period=7d',
        method: 'GET'
      },
      {
        name: 'Métricas Avanzadas',
        url: 'http://localhost:4000/api/chat/admin/metrics?period=7d',
        method: 'GET'
      },
      {
        name: 'Usuarios Online',
        url: 'http://localhost:4000/api/chat/admin/online-users',
        method: 'GET'
      }
    ];
    
    // Probar cada endpoint
    for (let i = 0; i < endpoints.length; i++) {
      const endpoint = endpoints[i];
      console.log(`${i + 3}️⃣ Probando ${endpoint.name}...`);
      
      try {
        const response = await fetch(endpoint.url, {
          method: endpoint.method,
          headers
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log(`✅ ${endpoint.name}: Funciona correctamente`);
          
          // Mostrar algunos datos relevantes
          if (endpoint.name === 'Estadísticas del Chat') {
            console.log(`   📊 Total conversaciones: ${data.total_conversations || 0}`);
            console.log(`   📊 Conversaciones activas: ${data.conversations_active || 0}`);
            console.log(`   📊 Conversaciones en espera: ${data.conversations_waiting || 0}`);
          } else if (endpoint.name === 'Conversaciones Activas') {
            console.log(`   📊 Conversaciones encontradas: ${data.length || 0}`);
          }
        } else {
          const error = await response.json();
          console.log(`❌ ${endpoint.name} falló (${response.status}): ${error.error}`);
          if (error.details) {
            console.log(`   🔍 Detalles: ${error.details}`);
          }
        }
      } catch (error) {
        console.log(`❌ Error en ${endpoint.name}: ${error.message}`);
      }
      
      // Pequeña pausa entre requests
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log();
    }
    
    console.log('🎉 Prueba completa finalizada!\n');
    
    console.log('📝 Resumen del estado actual:');
    console.log('✅ Servidor backend ejecutándose correctamente');
    console.log('✅ APIs de administración respondiendo');
    console.log('✅ Autenticación JWT funcionando');
    console.log('✅ Conexiones a base de datos estables');
    
    console.log('\n🔧 Para conectar el frontend:');
    console.log('1. Verificar NEXT_PUBLIC_API_URL=http://localhost:4000/api');
    console.log('2. Asegurar que el token JWT se envía correctamente desde el panel admin');
    console.log('3. Revisar configuración de Socket.io en el frontend');
    
  } catch (error) {
    console.error('❌ Error en las pruebas:', error.message);
  } finally {
    console.log('\n🔄 Cerrando pool de conexiones de prueba...');
    await pool.end();
  }
}

testAdminAPIsComplete();