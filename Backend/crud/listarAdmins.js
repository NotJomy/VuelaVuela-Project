import pool from './src/database.js';

async function listarAdmins() {
  try {
    console.log('📋 === LISTANDO TODOS LOS ADMINS ===');
    
    const query = `
      SELECT 
        idadmin, 
        usuario, 
        nombre, 
        apellido, 
        correo, 
        estado, 
        ciudad, 
        requiere_completar_perfil,
        activo
      FROM administrador 
      ORDER BY idadmin DESC
    `;
    
    const result = await pool.query(query);
    
    console.log(`🔍 Encontrados ${result.rows.length} admin(s):`);
    console.log('');
    
    result.rows.forEach((admin, index) => {
      console.log(`👨‍💼 Admin #${index + 1}:`);
      console.log(`   - ID: ${admin.idadmin}`);
      console.log(`   - Usuario: ${admin.usuario}`);
      console.log(`   - Nombre: ${admin.nombre}`);
      console.log(`   - Apellido: ${admin.apellido}`);
      console.log(`   - Correo: ${admin.correo}`);
      console.log(`   - Estado: ${admin.estado}`);
      console.log(`   - Ciudad: ${admin.ciudad}`);
      console.log(`   - Requiere completar: ${admin.requiere_completar_perfil}`);
      console.log(`   - Activo: ${admin.activo}`);
      console.log('');
    });
    
    console.log('🔐 === CONTRASEÑAS CONOCIDAS ===');
    console.log('Para admin "testnuevo1": temporal123');
    console.log('');
    console.log('💡 NOTA: Las demás contraseñas dependen de cómo fueron creados los admins.');
    console.log('Si fueron creados desde el panel de root, el root debería conocer las contraseñas.');
    
  } catch (error) {
    console.error('❌ Error listando admins:', error);
  } finally {
    process.exit(0);
  }
}

listarAdmins();