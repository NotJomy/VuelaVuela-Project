// Test the actual API endpoint
import fetch from 'node-fetch';

async function testAPI() {
  try {
    console.log('🧪 Probando API de conversaciones...');
    
    // First, let's get an admin token
    const loginResponse = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        usuario: 'SAMUELH', // Using the admin from the logs
        contrasena: 'samuelh'  // You might need to adjust this
      })
    });
    
    if (!loginResponse.ok) {
      console.log('❌ Login failed, trying default credentials...');
      
      // Try with different credentials
      const loginResponse2 = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          usuario: 'root',
          contrasena: 'root123'
        })
      });
      
      if (!loginResponse2.ok) {
        console.log('❌ También falló con root credentials');
        return;
      } else {
        const loginData2 = await loginResponse2.json();
        console.log('✅ Login exitoso con root:', loginData2.message);
        
        // Test conversations endpoint
        const conversationsResponse = await fetch('http://localhost:4000/api/chat/conversations/active', {
          headers: {
            'Authorization': `Bearer ${loginData2.token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (conversationsResponse.ok) {
          const conversations = await conversationsResponse.json();
          console.log('📊 Conversaciones desde API:', conversations.length);
          conversations.forEach((conv, index) => {
            console.log(`${index + 1}. conversation_id: ${conv.conversation_id}, client: ${conv.client_name} ${conv.client_lastname}`);
          });
        } else {
          console.error('❌ Error obteniendo conversaciones:', conversationsResponse.status);
        }
      }
    } else {
      const loginData = await loginResponse.json();
      console.log('✅ Login exitoso:', loginData.message);
      
      // Test conversations endpoint
      const conversationsResponse = await fetch('http://localhost:4000/api/chat/conversations/active', {
        headers: {
          'Authorization': `Bearer ${loginData.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (conversationsResponse.ok) {
        const conversations = await conversationsResponse.json();
        console.log('📊 Conversaciones desde API:', conversations.length);
        conversations.forEach((conv, index) => {
          console.log(`${index + 1}. conversation_id: ${conv.conversation_id}, client: ${conv.client_name} ${conv.client_lastname}`);
        });
      } else {
        console.error('❌ Error obteniendo conversaciones:', conversationsResponse.status);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testAPI();