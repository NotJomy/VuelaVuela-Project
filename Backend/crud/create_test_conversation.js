import pool from './src/database.js';

async function createTestConversation() {
  try {
    console.log('🧪 Creando conversación de prueba...');
    
    // First, let's check if we have any clients
    const clientsResult = await pool.query('SELECT idcliente, nombre, apellido, correo FROM cliente LIMIT 1');
    
    if (clientsResult.rows.length === 0) {
      console.log('❌ No hay clientes en la base de datos. Creando cliente de prueba...');
      
      // Create a test client
      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.hash('test123', 10);
      
      const createClientResult = await pool.query(`
        INSERT INTO cliente (
          cedula, usuario, nombre, apellido, correo, contrasena, 
          fechaNacimiento, genero, direccionFacturacion, pais, estado, ciudad
        ) VALUES (
          '12345678', 'testclient', 'Cliente', 'Prueba', 'cliente@test.com', $1,
          '1990-01-01', 'Masculino', 'Calle Test 123', 'Colombia', 'Bogotá', 'Bogotá'  
        ) RETURNING idcliente, nombre, apellido, correo
      `, [hashedPassword]);
      
      console.log('✅ Cliente de prueba creado:', createClientResult.rows[0]);
    }
    
    // Get the first client
    const client = clientsResult.rows.length > 0 ? clientsResult.rows[0] : 
      (await pool.query('SELECT idcliente, nombre, apellido, correo FROM cliente LIMIT 1')).rows[0];
    
    console.log('👤 Usando cliente:', client);
    
    // Create a test conversation
    const conversationResult = await pool.query(`
      INSERT INTO chat_conversations (
        client_id, category, subject, priority, status, created_at, updated_at
      ) VALUES (
        $1, 'support', 'Problema con mi reserva', 'normal', 'waiting', NOW(), NOW()
      ) RETURNING *
    `, [client.idcliente]);
    
    const conversation = conversationResult.rows[0];
    console.log('💬 Conversación creada:', conversation);
    
    // Add a test message from the client
    const messageResult = await pool.query(`
      INSERT INTO chat_messages (
        conversation_id, sender_type, sender_id, message, message_type, created_at
      ) VALUES (
        $1, 'client', $2, 'Hola, tengo un problema con mi reserva de vuelo. ¿Pueden ayudarme?', 'text', NOW()
      ) RETURNING *
    `, [conversation.id, client.idcliente]);
    
    console.log('📨 Mensaje inicial creado:', messageResult.rows[0]);
    
    console.log('✅ Conversación de prueba creada exitosamente!');
    console.log(`📋 ID de conversación: ${conversation.id}`);
    console.log(`👤 Cliente: ${client.nombre} ${client.apellido} (${client.correo})`);
    console.log('🔄 Ahora puedes ver esta conversación en el panel de administrador');
    
  } catch (error) {
    console.error('❌ Error creando conversación de prueba:', error);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

createTestConversation();