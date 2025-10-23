import pkg from 'pg';
const { Client } = pkg;

// Configuración de base de datos (ajustar según tu configuración)
const dbConfig = {
  host: 'b57kfz3u8wnkwswh6zfs-postgresql.services.clever-cloud.com',
  port: 50013,
  database: 'b57kfz3u8wnkwswh6zfs',
  user: 'umjyjxsm5wnqgv5acf3y',
  password: 'umjyjxsm5wnqgv5acf3y',
  ssl: {
    rejectUnauthorized: false
  }
};

async function testAdminProfileCompletion() {
  const client = new Client(dbConfig);
  
  try {
    await client.connect();
    console.log('✅ Conectado a la base de datos');

    // Verificar admins que requieren completar perfil
    const result = await client.query(`
      SELECT idadmin, usuario, correo, nombre, apellido, 
             requiere_completar_perfil, cedula 
      FROM Administrador 
      WHERE requiere_completar_perfil = true
      ORDER BY idadmin
    `);

    console.log('\n📋 Administradores que requieren completar perfil:');
    console.log('Cantidad:', result.rows.length);
    
    if (result.rows.length > 0) {
      result.rows.forEach((admin, index) => {
        console.log(`\n${index + 1}. Admin ID: ${admin.idadmin}`);
        console.log(`   Usuario: ${admin.usuario}`);
        console.log(`   Correo: ${admin.correo}`);
        console.log(`   Nombre actual: ${admin.nombre}`);
        console.log(`   Apellido actual: ${admin.apellido}`);
        console.log(`   Cédula actual: ${admin.cedula}`);
        console.log(`   Requiere completar: ${admin.requiere_completar_perfil}`);
      });
      
      console.log('\n✅ Test exitoso: Se encontraron admins pendientes de completar perfil');
    } else {
      console.log('⚠️ No hay administradores que requieran completar perfil');
      
      // Crear un admin de prueba si no hay ninguno
      console.log('\n🔨 Creando admin de prueba...');
      
      const createResult = await client.query(`
        INSERT INTO Administrador 
        (cedula, usuario, nombre, apellido, correo, contrasena, 
         fechaNacimiento, genero, direccionFacturacion, pais, 
         estado, ciudad, requiere_completar_perfil, activo) 
        VALUES 
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING idadmin, usuario, correo
      `, [
        Date.now(), // Cédula temporal
        'admin_test',
        'ADMIN_TEST',
        'TEMPORAL',
        'admin_test@test.com',
        '$2a$10$hashedpassword', // Hash de ejemplo
        '1990-01-01',
        'Otro',
        'DIRECCIÓN TEMPORAL',
        'Colombia',
        'ESTADO_TEMPORAL',
        'CIUDAD_TEMPORAL',
        true, // requiere_completar_perfil
        true  // activo
      ]);
      
      console.log('✅ Admin de prueba creado:', createResult.rows[0]);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
    console.log('\n🔌 Conexión cerrada');
  }
}

// Ejecutar test
testAdminProfileCompletion();
