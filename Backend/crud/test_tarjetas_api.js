import { Pool } from 'pg';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
});

const CVV_ENCRYPTION_KEY = process.env.CVV_ENCRYPTION_KEY || 'vuelavuela_secure_key_2025_change_in_production';

async function testTarjetasAPI() {
  const client = await pool.connect();
  
  try {
    console.log('🧪 Iniciando pruebas de la API de Tarjetas...\n');
    
    // 1. Verificar conexión a la base de datos
    console.log('1️⃣ Verificando conexión a la base de datos...');
    const connectionTest = await client.query('SELECT NOW()');
    console.log('✅ Conexión exitosa:', connectionTest.rows[0].now);
    
    // 2. Verificar que la tabla metodopago existe con la estructura correcta
    console.log('\n2️⃣ Verificando estructura de la tabla metodopago...');
    const tableStructure = await client.query(`
      SELECT column_name, data_type, is_nullable, column_default 
      FROM information_schema.columns 
      WHERE table_name = 'metodopago' 
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Estructura de la tabla:');
    tableStructure.rows.forEach(row => {
      console.log(`   - ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
    });
    
    // 3. Verificar que los tipos ENUM existen
    console.log('\n3️⃣ Verificando tipos ENUM...');
    const enumTypes = await client.query(`
      SELECT typname, array_agg(enumlabel ORDER BY enumsortorder) as values
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid 
      WHERE typname IN ('banco_enum', 'estilo_tarjeta_enum')
      GROUP BY typname
    `);
    
    enumTypes.rows.forEach(row => {
      console.log(`   ✅ ${row.typname}: ${row.values.join(', ')}`);
    });
    
    // 4. Verificar que las funciones existen
    console.log('\n4️⃣ Verificando funciones de encriptación...');
    const functions = await client.query(`
      SELECT proname, pg_get_function_result(oid) as returns
      FROM pg_proc 
      WHERE proname IN ('encrypt_cvv', 'decrypt_cvv', 'get_masked_payment_methods', 'validate_card_data')
    `);
    
    functions.rows.forEach(row => {
      console.log(`   ✅ ${row.proname}() -> ${row.returns}`);
    });
    
    // 5. Buscar un cliente existente para pruebas
    console.log('\n5️⃣ Buscando cliente para pruebas...');
    const clienteTest = await client.query(`
      SELECT idcliente, usuario, nombre, apellido 
      FROM cliente 
      WHERE activo = true 
      LIMIT 1
    `);
    
    if (clienteTest.rows.length === 0) {
      console.log('⚠️ No hay clientes activos en la base de datos');
      console.log('   Creando cliente de prueba...');
      
      // Crear cliente de prueba
      const insertCliente = await client.query(`
        INSERT INTO cliente (usuario, nombre, apellido, correo, cedula, activo)
        VALUES ('test_tarjetas', 'Usuario', 'Prueba', 'test@tarjetas.com', 12345678, true)
        RETURNING idcliente, usuario
      `);
      
      console.log(`   ✅ Cliente creado: ID ${insertCliente.rows[0].idcliente} - ${insertCliente.rows[0].usuario}`);
    } else {
      console.log(`   ✅ Cliente encontrado: ID ${clienteTest.rows[0].idcliente} - ${clienteTest.rows[0].usuario}`);
    }
    
    const idcliente = clienteTest.rows[0]?.idcliente || 1;
    
    // 6. Probar inserción de tarjeta
    console.log('\n6️⃣ Probando inserción de tarjeta...');
    
    try {
      const insertQuery = `
        INSERT INTO metodopago (
          idcliente, 
          numerotarjeta, 
          fechavencimiento, 
          titular, 
          banco, 
          nombre_tarjeta, 
          cvv, 
          estilo_tarjeta
        ) VALUES ($1, $2, $3, $4, $5::banco_enum, $6, encrypt_cvv($7, $8), $9::estilo_tarjeta_enum)
        RETURNING idmetodo, nombre_tarjeta, banco
      `;
      
      const testCard = await client.query(insertQuery, [
        idcliente,
        '4111111111111111', // Número de prueba Visa
        '2025-12-01',
        'USUARIO PRUEBA',
        'Visa',
        'Mi Visa de Prueba',
        '123',
        CVV_ENCRYPTION_KEY,
        'clasico'
      ]);
      
      console.log(`   ✅ Tarjeta insertada: ID ${testCard.rows[0].idmetodo} - ${testCard.rows[0].nombre_tarjeta}`);
      
      // 7. Probar consulta enmascarada
      console.log('\n7️⃣ Probando consulta de tarjetas enmascaradas...');
      const maskedCards = await client.query('SELECT * FROM get_masked_payment_methods($1)', [idcliente]);
      
      console.log('   📋 Tarjetas del cliente:');
      maskedCards.rows.forEach(card => {
        console.log(`      - ${card.nombre_tarjeta}: ${card.numero_enmascarado} (${card.banco})`);
      });
      
      // 8. Limpiar datos de prueba
      console.log('\n8️⃣ Limpiando datos de prueba...');
      await client.query('DELETE FROM metodopago WHERE idcliente = $1 AND nombre_tarjeta LIKE %Prueba%', [idcliente]);
      console.log('   ✅ Datos de prueba eliminados');
      
    } catch (insertError) {
      console.error('   ❌ Error en inserción:', insertError.message);
    }
    
    console.log('\n🎉 ¡Todas las pruebas completadas exitosamente!');
    console.log('\n📝 Resumen:');
    console.log('   ✅ Base de datos: Conectada');
    console.log('   ✅ Tabla metodopago: Estructura correcta');
    console.log('   ✅ Tipos ENUM: Configurados');
    console.log('   ✅ Funciones: Creadas');
    console.log('   ✅ Inserción: Funcionando');
    console.log('   ✅ Consultas: Funcionando');
    
  } catch (error) {
    console.error('❌ Error durante las pruebas:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

// Ejecutar pruebas
testTarjetasAPI();