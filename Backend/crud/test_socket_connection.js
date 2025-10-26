// Test de conexión Socket.io para administradores
import { io } from 'socket.io-client';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

async function testSocketConnection() {
  console.log('🧪 Testing conexión Socket.io para administradores...\n');

  try {
    // Crear un token de admin de prueba
    const testToken = jwt.sign(
      { 
        id: 13,
        usuario: 'admin_test', 
        rol: 'admin', 
        tabla: 'administrador' 
      },
      process.env.JWT_SECRET || 'your_jwt_secret_here',
      { expiresIn: '1h' }
    );

    console.log('🔑 Token de prueba creado');
    console.log('🔌 Intentando conectar a Socket.io...');

    // Crear conexión Socket.io
    const socket = io('http://localhost:4000', {
      auth: {
        token: testToken
      },
      transports: ['polling', 'websocket'], // Probar polling primero
      timeout: 20000,
      reconnection: false // Desactivar reconexión automática para el test
    });

    // Promesa para manejar la conexión
    const connectionTest = new Promise((resolve, reject) => {
      // Timeout de 15 segundos
      const timeout = setTimeout(() => {
        socket.disconnect();
        reject(new Error('Timeout: No se pudo conectar en 15 segundos'));
      }, 15000);

      socket.on('connect', () => {
        clearTimeout(timeout);
        console.log('✅ Conectado exitosamente a Socket.io');
        console.log(`🆔 Socket ID: ${socket.id}`);
        
        // Probar un evento
        socket.emit('admin:test', { message: 'Test desde admin' });
        
        setTimeout(() => {
          socket.disconnect();
          resolve(true);
        }, 2000);
      });

      socket.on('connect_error', (error) => {
        clearTimeout(timeout);
        console.error('❌ Error de conexión:', error.message);
        reject(error);
      });

      socket.on('disconnect', (reason) => {
        console.log('🔌 Desconectado:', reason);
      });
    });

    await connectionTest;
    console.log('🎉 Test de conexión Socket.io exitoso!');

  } catch (error) {
    console.error('❌ Test de conexión falló:', error.message);
    
    // Sugerencias de debug
    console.log('\n🔍 Sugerencias de debug:');
    console.log('1. Verificar que el servidor backend esté ejecutándose');
    console.log('2. Verificar que JWT_SECRET esté configurado');
    console.log('3. Verificar que existe un admin con ID 1 en la base de datos');
    console.log('4. Revisar logs del servidor backend');
  }
}

// Ejecutar test
testSocketConnection().catch(console.error);