import pkg from 'pg';
const { Client } = pkg;

// Configuración de base de datos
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

async function testGenderValues() {
  const client = new Client(dbConfig);
  
  try {
    await client.connect();
    console.log('✅ Conectado a la base de datos');

    // Probar los valores de género que usamos en el frontend
    const testValues = ['Masculino', 'Femenino', 'Otro'];
    
    console.log('\n🧪 Probando valores de género del frontend:');
    
    for (const testValue of testValues) {
      try {
        // Intentar insertar con rollback para probar validez
        await client.query('BEGIN');
        await client.query(`
          INSERT INTO Administrador 
          (cedula, usuario, nombre, apellido, correo, contrasena, fechaNacimiento, genero, direccionFacturacion, pais, activo)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `, [
          Date.now(), // Cédula temporal única
          'test_gender_' + Date.now(),
          'TEST',
          'TEST',
          'test_gender_' + Date.now() + '@test.com',
          '$2a$10$hashedpassword',
          '1990-01-01',
          testValue, // Valor a probar
          'TEST ADDRESS',
          'TEST COUNTRY',
          true
        ]);
        await client.query('ROLLBACK');
        console.log(`  ✅ "${testValue}" - VÁLIDO`);
      } catch (error) {
        await client.query('ROLLBACK');
        console.log(`  ❌ "${testValue}" - ERROR: ${error.message}`);
      }
    }

    // Verificar valores existentes en la BD
    console.log('\n📊 Valores de género existentes en la base de datos:');
    const existingValues = await client.query(`
      SELECT genero, COUNT(*) as count
      FROM Administrador 
      WHERE genero IS NOT NULL
      GROUP BY genero
      ORDER BY count DESC;
    `);

    if (existingValues.rows.length > 0) {
      existingValues.rows.forEach(row => {
        console.log(`  "${row.genero}": ${row.count} registros`);
      });
    } else {
      console.log('  No hay valores de género en la tabla');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
    console.log('\n🔌 Conexión cerrada');
  }
}

// Ejecutar test
testGenderValues();