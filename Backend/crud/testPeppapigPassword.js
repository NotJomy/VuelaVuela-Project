import pool from './src/database.js';
import bcrypt from 'bcryptjs';

async function testPeppapigPassword() {
  console.log('🔐 === PROBANDO CONTRASEÑAS PARA PEPPAPIG ===');
  
  try {
    // Obtener el hash de la contraseña de Peppapig
    const result = await pool.query(
      'SELECT idadmin, usuario, contrasena FROM administrador WHERE usuario = $1',
      ['Peppapig']
    );
    
    if (result.rows.length === 0) {
      console.error('❌ Peppapig no encontrado');
      return;
    }
    
    const admin = result.rows[0];
    console.log('✅ Peppapig encontrado - ID:', admin.idadmin);
    console.log('🔍 Hash almacenado:', admin.contrasena.substring(0, 20) + '...');
    
    // Lista de contraseñas a probar
    const passwords = [
      '123456',
      'admin',
      'password', 
      'Peppapig',
      'peppapig',
      '12345',
      'temporal123',
      'admin123',
      '000000',
      'qwerty'
    ];
    
    console.log('\n🔍 Probando contraseñas...');
    
    for (const pwd of passwords) {
      console.log(`Probando: ${pwd}`);
      
      // Verificar si la contraseña está hasheada
      const isHashed = admin.contrasena.startsWith('$2');
      let matches = false;
      
      if (isHashed) {
        matches = await bcrypt.compare(pwd, admin.contrasena);
      } else {
        // Si no está hasheada, comparar directamente
        matches = (admin.contrasena === pwd);
      }
      
      if (matches) {
        console.log(`✅ ¡CONTRASEÑA ENCONTRADA: ${pwd}!`);
        
        // Probar login con la API
        console.log('\n🌐 Probando login con API...');
        const { default: fetch } = await import('node-fetch');
        
        const loginResponse = await fetch('http://localhost:4000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            usuario: 'Peppapig',
            contrasena: pwd
          })
        });
        
        if (loginResponse.ok) {
          const loginData = await loginResponse.json();
          console.log('✅ Login API exitoso:', loginData);
          
          // Decodificar token
          const payload = JSON.parse(Buffer.from(loginData.token.split('.')[1], 'base64').toString());
          console.log('📋 Token contiene:', payload);
        } else {
          console.log('❌ Login API falló:', await loginResponse.text());
        }
        
        await pool.end();
        return;
      }
    }
    
    console.log('❌ Ninguna contraseña funcionó');
    console.log('💡 Actualizando contraseña a "123456"...');
    
    // Actualizar a una contraseña conocida
    const newPassword = await bcrypt.hash('123456', 10);
    await pool.query(
      'UPDATE administrador SET contrasena = $1 WHERE usuario = $2',
      [newPassword, 'Peppapig']
    );
    
    console.log('✅ Contraseña actualizada. Ahora usa: 123456');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

testPeppapigPassword();