const { Pool } = require('pg');

const pool = new Pool({
  user: 'ug8te0pnxjgbeikym2cp',
  host: 'buiak8zvm5b3iafmusg4-postgresql.services.clever-cloud.com',
  database: 'buiak8zvm5b3iafmusg4',
  password: 'RNv2rh5t5tKHr6iP3B2KMTFNv4F3BQ',
  port: 5432,
  ssl: {
    rejectUnauthorized: false
  }
});

async function testJomyCheckIn() {
  try {
    const dniJomy = '1287237801';
    
    console.log(`🧪 Probando búsqueda por DNI: ${dniJomy}`);
    
    // 1. Verificar estructura de tabla cliente
    console.log('\n1️⃣ Verificando estructura de tabla cliente...');
    const structureResult = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'cliente'"
    );
    console.log('📋 Columnas de la tabla cliente:', structureResult.rows.map(r => r.column_name));
    
    // 1. Buscar cliente por documento (probando diferentes nombres de columna)
    console.log('\n1️⃣ Buscando cliente...');
    let clienteResult;
    
    try {
      // Probar con 'cedula'
      clienteResult = await pool.query(
        'SELECT * FROM cliente WHERE cedula = $1', 
        [dniJomy]
      );
    } catch (error) {
      try {
        // Probar con 'dni'
        clienteResult = await pool.query(
          'SELECT * FROM cliente WHERE dni = $1', 
          [dniJomy]
        );
      } catch (error2) {
        // Mostrar algunos clientes para entender la estructura
        console.log('🔍 Mostrando algunos clientes para entender la estructura:');
        const sampleResult = await pool.query('SELECT * FROM cliente LIMIT 3');
        console.log('📊 Muestra de clientes:', sampleResult.rows);
        throw new Error('No se pudo encontrar la columna correcta para el documento');
      }
    }
    
    if (clienteResult.rows.length === 0) {
      console.log('❌ Cliente no encontrado con este DNI');
      
      // Buscar clientes con nombres similares
      const similarResult = await pool.query(
        'SELECT * FROM cliente WHERE nombres ILIKE $1 OR apellidos ILIKE $1', 
        ['%jomy%']
      );
      console.log('🔍 Clientes con nombres similares:', similarResult.rows);
      
      await pool.end();
      return;
    }
    
    const cliente = clienteResult.rows[0];
    console.log('✅ Cliente encontrado:', {
      id: cliente.idcliente,
      nombres: cliente.nombres,
      apellidos: cliente.apellidos,
      dni: cliente.dni
    });
    
    // 2. Verificar estructura de tabla vuelo
    console.log('\n2️⃣ Verificando estructura de tabla vuelo...');
    const vueloStructure = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'vuelo'"
    );
    console.log('📋 Columnas de la tabla vuelo:', vueloStructure.rows.map(r => r.column_name));
    
    // 2. Buscar compras del cliente
    console.log('\n2️⃣ Buscando compras del cliente...');
    const comprasResult = await pool.query(`
      SELECT 
        c.*,
        v.*
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      WHERE c.idcliente = $1 AND c.estado = 'completada'
      ORDER BY c.fechacompra DESC
    `, [cliente.idcliente]);
    
    console.log(`✅ Compras encontradas: ${comprasResult.rows.length}`);
    
    if (comprasResult.rows.length > 0) {
      comprasResult.rows.forEach((compra, index) => {
        console.log(`🛫 Vuelo ${index + 1}:`, {
          id: compra.idcompra,
          codigo: `VV-${compra.idvuelo}`,
          ruta: `${compra.origen} → ${compra.destino}`,
          fecha: compra.fechasalida,
          hora: compra.horasalida,
          estado: compra.estado
        });
      });
      
      console.log('\n✅ ¡El check-in por DNI debería funcionar!');
    } else {
      console.log('⚠️ El cliente no tiene compras completadas');
    }
    
    // 3. Simular llamada al endpoint
    console.log('\n3️⃣ Simulando endpoint completo...');
    try {
      const response = await fetch(`http://localhost:4000/api/compras/documento/${dniJomy}`);
      if (response.ok) {
        const data = await response.json();
        console.log('🌐 Respuesta del endpoint:', JSON.stringify(data, null, 2));
      } else {
        console.log('❌ Error del endpoint:', response.status, await response.text());
      }
    } catch (fetchError) {
      console.log('🔧 Endpoint no disponible (servidor no iniciado)');
    }
    
    await pool.end();
  } catch (error) {
    console.error('❌ Error:', error);
    await pool.end();
  }
}

testJomyCheckIn();