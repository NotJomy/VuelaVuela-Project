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

async function checkDatabaseConstraints() {
  const client = new Client(dbConfig);
  
  try {
    await client.connect();
    console.log('✅ Conectado a la base de datos');

    // Verificar la estructura de la tabla Administrador
    console.log('\n📋 Estructura de la tabla Administrador:');
    const tableStructure = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'administrador'
      ORDER BY ordinal_position;
    `);

    tableStructure.rows.forEach(col => {
      console.log(`  ${col.column_name}: ${col.data_type} (Nullable: ${col.is_nullable}) Default: ${col.column_default || 'None'}`);
    });

    // Verificar constraints específicos
    console.log('\n🔒 Constraints de la tabla Administrador:');
    const constraints = await client.query(`
      SELECT 
        tc.constraint_name,
        tc.constraint_type,
        cc.check_clause
      FROM information_schema.table_constraints tc
      LEFT JOIN information_schema.check_constraints cc ON tc.constraint_name = cc.constraint_name
      WHERE tc.table_name = 'administrador'
      AND tc.constraint_type = 'CHECK';
    `);

    if (constraints.rows.length > 0) {
      constraints.rows.forEach(constraint => {
        console.log(`  Constraint: ${constraint.constraint_name}`);
        console.log(`  Type: ${constraint.constraint_type}`);
        console.log(`  Check: ${constraint.check_clause}`);
        console.log('  ---');
      });
    } else {
      console.log('  No se encontraron constraints CHECK');
    }

    // Verificar valores únicos en la columna género
    console.log('\n🔍 Valores únicos en la columna género:');
    const generoValues = await client.query(`
      SELECT genero, COUNT(*) as count
      FROM Administrador 
      WHERE genero IS NOT NULL
      GROUP BY genero
      ORDER BY count DESC;
    `);

    if (generoValues.rows.length > 0) {
      generoValues.rows.forEach(row => {
        console.log(`  "${row.genero}": ${row.count} registros`);
      });
    } else {
      console.log('  No hay valores de género en la tabla');
    }

    // Intentar insertar diferentes valores de género para ver cuáles funcionan
    console.log('\n🧪 Probando valores de género:');
    const testValues = ['masculino', 'femenino', 'otro', 'M', 'F', 'O', 'male', 'female', 'other'];
    
    for (const testValue of testValues) {
      try {
        // Intentar insertar con rollback
        await client.query('BEGIN');
        await client.query(`
          INSERT INTO Administrador 
          (cedula, usuario, nombre, apellido, correo, contrasena, fechaNacimiento, genero, direccionFacturacion, pais)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        `, [
          999999999, // Cédula temporal
          'test_user_' + Date.now(),
          'TEST',
          'TEST',
          'test_' + Date.now() + '@test.com',
          'test',
          '1990-01-01',
          testValue,
          'TEST ADDRESS',
          'TEST COUNTRY'
        ]);
        await client.query('ROLLBACK');
        console.log(`  ✅ "${testValue}" - VÁLIDO`);
      } catch (error) {
        await client.query('ROLLBACK');
        console.log(`  ❌ "${testValue}" - ERROR: ${error.message}`);
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
    console.log('\n🔌 Conexión cerrada');
  }
}

// Ejecutar verificación
checkDatabaseConstraints();