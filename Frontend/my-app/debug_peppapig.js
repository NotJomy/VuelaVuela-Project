// Script para debuggear el problema del admin Peppapig

async function debugPeppapig() {
  // Importación dinámica para node-fetch
  const { default: fetch } = await import('node-fetch');
  console.log('🔍 === DEBUGGING ADMIN PEPPAPIG ===');
  
  try {
    // 1. Primero verificar que el backend esté disponible
    console.log('📡 Verificando backend...');
    const healthCheck = await fetch('http://localhost:4000/api');
    console.log('✅ Backend status:', healthCheck.status);
    
    // 2. Intentar login para obtener token JWT
    console.log('🔑 Intentando login...');
    const loginResponse = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        usuario: 'Peppapig',
        contrasena: '123456' // Probamos contraseña común
      })
    });
    
    console.log('📊 Login response status:', loginResponse.status);
    
    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log('✅ Login exitoso:', loginData);
      
      // Decodificar JWT para ver qué contiene
      if (loginData.token) {
        console.log('🔍 Decodificando JWT...');
        try {
          const payload = JSON.parse(Buffer.from(loginData.token.split('.')[1], 'base64').toString());
          console.log('📋 JWT Payload:', JSON.stringify(payload, null, 2));
        } catch (e) {
          console.error('❌ Error decodificando JWT:', e.message);
        }
      }
      
      // 3. Obtener lista de admins usando el token
      console.log('📋 Obteniendo lista de admins...');
      const adminsResponse = await fetch('http://localhost:4000/api/admins', {
        headers: {
          'Authorization': `Bearer ${loginData.token}`
        }
      });
      
      console.log('📊 Admins response status:', adminsResponse.status);
      
      if (adminsResponse.ok) {
        const admins = await adminsResponse.json();
        console.log('📋 Admins obtenidos:', JSON.stringify(admins, null, 2));
        
        // 4. Buscar específicamente a Peppapig
        const peppapig = admins.find(admin => admin.usuario === 'Peppapig');
        if (peppapig) {
          console.log('✅ Peppapig encontrado:', JSON.stringify(peppapig, null, 2));
          console.log('🔍 ID de Peppapig:', peppapig.idadmin);
        } else {
          console.error('❌ Peppapig NO encontrado en la lista');
          console.log('👥 Usuarios disponibles:', admins.map(a => a.usuario));
        }
        
      } else {
        const errorText = await adminsResponse.text();
        console.error('❌ Error obteniendo admins:', adminsResponse.status, errorText);
      }
      
    } else {
      const errorText = await loginResponse.text();
      console.error('❌ Error en login:', loginResponse.status, errorText);
      console.log('💡 Intentando con otras contraseñas...');
      
      // Probar otras contraseñas comunes
      const passwords = ['admin', 'password', 'Peppapig', '12345', 'peppapig'];
      for (const pwd of passwords) {
        console.log(`🔑 Probando contraseña: ${pwd}`);
        const testLogin = await fetch('http://localhost:4000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ usuario: 'Peppapig', contrasena: pwd })
        });
        
        if (testLogin.ok) {
          console.log(`✅ ¡Contraseña correcta encontrada: ${pwd}!`);
          const data = await testLogin.json();
          console.log('✅ Login data:', data);
          break;
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Error general:', error.message);
    console.log('💡 Asegúrate de instalar node-fetch: npm install node-fetch');
  }
}

// Ejecutar si se usa como script independiente
if (typeof window === 'undefined') {
  debugPeppapig();
}