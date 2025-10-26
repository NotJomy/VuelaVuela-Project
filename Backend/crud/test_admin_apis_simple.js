import pool from './src/database.js';
import jwt from 'jsonwebtoken';

async function testAdminAPIsSequential() {
  try {
    console.log('🧪 Testing APIs del Panel de Administración (Secuencial)...\n');
    
    // 1. Verificar servidor
    console.log('1️⃣ Verificando servidor...');
    const testResponse = await fetch('http://localhost:4000/api/test');
    if (testResponse.ok) {
      const data = await testResponse.text();
      console.log(`✅ Servidor funcionando: ${data}\n`);
    } else {
      throw new Error(`Servidor no responde: ${testResponse.status}`);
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
    
    // 3. Probar API de conversaciones activas
    console.log('3️⃣ Probando API de conversaciones activas...');
    try {
      const convResponse = await fetch('http://localhost:4000/api/chat/conversations/active', {
        headers
      });
      
      if (convResponse.ok) {
        const conversations = await convResponse.json();
        console.log(`✅ API conversaciones: ${conversations.length} conversaciones encontradas\n`);
      } else {
        const error = await convResponse.json();
        console.log(`❌ API conversaciones falló (${convResponse.status}): ${JSON.stringify(error)}\n`);
      }
    } catch (error) {
      console.log(`❌ Error en API conversaciones: ${error.message}\n`);
    }
    
    // Esperar un poco antes de la siguiente consulta
    console.log('⏳ Esperando 2 segundos...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 4. Probar API de estadísticas (simplificada)
    console.log('4️⃣ Probando API de estadísticas...');
    try {
      const statsResponse = await fetch('http://localhost:4000/api/chat/admin/statistics?period=7d', {
        headers
      });
      
      if (statsResponse.ok) {
        const stats = await statsResponse.json();
        console.log('✅ API estadísticas funcionando correctamente');
        console.log(`   - Total conversaciones: ${stats.total_conversations || 0}`);
        console.log(`   - Conversaciones activas: ${stats.active_conversations || 0}\n`);
      } else {
        const error = await statsResponse.json();
        console.log(`❌ API estadísticas falló (${statsResponse.status}): ${JSON.stringify(error)}\n`);
      }
    } catch (error) {
      console.log(`❌ Error en API estadísticas: ${error.message}\n`);
    }
    
    console.log('🎉 Tests de APIs completados!\n');
    
  } catch (error) {
    console.error('❌ Error en las pruebas:', error.message);
  } finally {
    console.log('🔄 Cerrando pool de conexiones de prueba...');
    await pool.end();
  }
}

testAdminAPIsSequential();