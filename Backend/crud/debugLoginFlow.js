// Script para depurar el login y verificación de perfil desde el frontend

// Simular el proceso de login completo
async function debugLoginFlow() {
  console.log('🔐 === DEBUG LOGIN FLOW COMPLETO ===');
  
  // 1. Simular login API call
  console.log('\n📡 1. Probando login API...');
  try {
    const loginResponse = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        usuario: 'testnuevo1',
        contrasena: 'temporal123'
      })
    });
    
    if (!loginResponse.ok) {
      throw new Error(`Login failed: ${loginResponse.status}`);
    }
    
    const loginData = await loginResponse.json();
    console.log('✅ Login exitoso:', loginData);
    
    // 2. Verificar si es admin
    if (loginData.userType === 'admin' && loginData.admin?.idadmin) {
      console.log('\n🔍 2. Admin detectado, verificando perfil...');
      
      // 3. Simular checkProfileCompletion
      const profileResponse = await fetch(`http://localhost:4000/api/admins/${loginData.admin.idadmin}/profile-completion`, {
        headers: {
          'Authorization': `Bearer ${loginData.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('📡 Profile check response status:', profileResponse.status);
      
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        console.log('✅ Profile check exitoso:', profileData);
        
        if (profileData.requiere_completar_perfil) {
          console.log('🚨 ¡DEBERÍA REDIRIGIR A /profile/setup!');
        } else {
          console.log('❌ No debería redirigir');
        }
      } else {
        const errorText = await profileResponse.text();
        console.log('❌ Error en profile check:', errorText);
      }
    } else {
      console.log('❌ No es admin o no tiene idadmin');
    }
    
  } catch (error) {
    console.error('❌ Error en el flujo:', error);
  }
}

// Ejecutar el debug
debugLoginFlow();