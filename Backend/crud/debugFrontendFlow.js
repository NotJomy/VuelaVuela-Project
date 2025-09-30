// Script para simular exactamente lo que hace el frontend
import fetch from 'node-fetch'; // Si tienes node-fetch instalado

async function debugFrontendFlow() {
  console.log('🔍 === DEBUGGING FRONTEND FLOW ===\n');
  
  try {
    // 1. Simular login API call
    console.log('📡 1. Haciendo login API call...');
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
    
    const loginData = await loginResponse.json();
    console.log('✅ Login response:', {
      success: loginData.success,
      userType: loginData.userType,
      hasToken: !!loginData.token,
      hasAdmin: !!loginData.admin
    });
    
    // 2. Verificar condición del if
    console.log('\n🔍 2. Verificando condición response.userType === "admin"');
    console.log('response.userType:', loginData.userType);
    console.log('Es admin?', loginData.userType === 'admin');
    
    if (loginData.userType === 'admin') {
      console.log('✅ Condición cumplida, procediendo con verificación de perfil...');
      
      // 3. Simular checkProfileCompletion call
      console.log('\n📡 3. Simulando checkProfileCompletion...');
      
      if (loginData.admin && loginData.admin.idadmin) {
        const profileResponse = await fetch(`http://localhost:4000/api/admins/${loginData.admin.idadmin}/profile-completion`, {
          headers: {
            'Authorization': `Bearer ${loginData.token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          console.log('✅ Profile check result:', profileData);
          
          if (profileData.requiere_completar_perfil) {
            console.log('🚨 ¡DEBERÍA REDIRIGIR A /profile/setup!');
            console.log('🎯 LA REDIRECCIÓN DEBERÍA OCURRIR AQUÍ');
          } else {
            console.log('❌ No debería redirigir - perfil ya completo');
          }
        } else {
          console.log('❌ Error en profile check:', profileResponse.status);
        }
      } else {
        console.log('❌ No hay idadmin en la respuesta');
      }
    } else {
      console.log('❌ Condición NO cumplida - no es admin');
    }
    
  } catch (error) {
    console.error('❌ Error en el flow:', error.message);
  }
}

debugFrontendFlow();