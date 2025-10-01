// Script para crear el admin Peppapig con credenciales conocidas
import pool from '../Backend/crud/src/database.js';
import bcrypt from 'bcryptjs';

async function createPeppapigAdmin() {
  console.log('🐷 === CREANDO ADMIN PEPPAPIG ===');
  
  try {
    // Datos del admin Peppapig
    const userData = {
      usuario: 'Peppapig',
      correo: 'peppapig@admin.com',
      contrasena: '123456'
    };
    
    // Verificar si ya existe
    console.log('🔍 Verificando si Peppapig ya existe...');
    const existingAdmin = await pool.query(
      'SELECT * FROM administrador WHERE usuario = $1',
      [userData.usuario]
    );
    
    if (existingAdmin.rows.length > 0) {
      console.log('✅ Peppapig ya existe:', existingAdmin.rows[0]);
      console.log('🆔 ID:', existingAdmin.rows[0].idadmin);
      
      // Actualizar contraseña por si acaso
      const hashedPassword = await bcrypt.hash(userData.contrasena, 10);
      await pool.query(
        'UPDATE administrador SET contrasena = $1 WHERE usuario = $2',
        [hashedPassword, userData.usuario]
      );
      console.log('🔐 Contraseña actualizada a: 123456');
      
    } else {
      console.log('➕ Creando nuevo admin Peppapig...');
      
      // Encriptar contraseña
      const hashedPassword = await bcrypt.hash(userData.contrasena, 10);
      
      // Generar datos temporales (como en el controller original)
      const cedulaTemp = Date.now(); // Cédula temporal basada en timestamp
      
      const result = await pool.query(`
        INSERT INTO administrador (
          cedula, usuario, nombre, apellido, correo, contrasena,
          fechaNacimiento, genero, direccionFacturacion, pais, estado, ciudad,
          imagen, requiere_completar_perfil
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *
      `, [
        cedulaTemp,
        userData.usuario,
        `ADMIN_${userData.usuario.toUpperCase()}`,
        'TEMPORAL',
        userData.correo,
        hashedPassword,
        '1990-01-01',
        'Otro',
        'DIRECCIÓN TEMPORAL - DEBE ACTUALIZARSE',
        'Colombia',
        'ESTADO_TEMPORAL',
        'CIUDAD_TEMPORAL',
        null,
        true
      ]);
      
      console.log('✅ Admin Peppapig creado:', result.rows[0]);
      console.log('🆔 ID asignado:', result.rows[0].idadmin);
    }
    
    // Probar login
    console.log('\n🔐 Probando login...');
    const { default: fetch } = await import('node-fetch');
    
    const loginResponse = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usuario: userData.usuario,
        contrasena: userData.contrasena
      })
    });
    
    if (loginResponse.ok) {
      const loginData = await loginResponse.json();
      console.log('✅ Login exitoso:', loginData);
      
      // Decodificar token
      const payload = JSON.parse(Buffer.from(loginData.token.split('.')[1], 'base64').toString());
      console.log('📋 Token payload:', payload);
      
    } else {
      const error = await loginResponse.text();
      console.error('❌ Error en login:', error);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

createPeppapigAdmin();