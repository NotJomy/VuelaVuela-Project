import pool from './src/database.js';

async function testCompraEndpoint() {
  try {
    console.log('🧪 Prueba de funcionalidad de compras');
    
    // 1. Verificar que la tabla compra tenga la columna idvuelo
    console.log('\n1️⃣ Verificando estructura de tabla compra...');
    const structureResult = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'compra' AND column_name = 'idvuelo'
    `);
    
    if (structureResult.rows.length > 0) {
      console.log('✅ Columna idvuelo existe en tabla compra');
    } else {
      console.log('❌ Columna idvuelo NO existe en tabla compra');
      return;
    }
    
    // 2. Verificar que existan clientes
    console.log('\n2️⃣ Verificando clientes disponibles...');
    const clientesResult = await pool.query('SELECT idcliente, correo FROM cliente LIMIT 3');
    console.log(`📊 Clientes encontrados: ${clientesResult.rows.length}`);
    
    if (clientesResult.rows.length > 0) {
      clientesResult.rows.forEach((cliente, index) => {
        console.log(`  - Cliente ${index + 1}: ID ${cliente.idcliente} (${cliente.correo})`);
      });
    }
    
    // 3. Verificar que existan vuelos
    console.log('\n3️⃣ Verificando vuelos disponibles...');
    const vuelosResult = await pool.query('SELECT idvuelo, origen, destino, asientosdisponibles FROM vuelo WHERE asientosdisponibles > 0 LIMIT 3');
    console.log(`📊 Vuelos encontrados: ${vuelosResult.rows.length}`);
    
    if (vuelosResult.rows.length > 0) {
      vuelosResult.rows.forEach((vuelo, index) => {
        console.log(`  - Vuelo ${index + 1}: ID ${vuelo.idvuelo} (${vuelo.origen} → ${vuelo.destino}) - ${vuelo.asientosdisponibles} asientos`);
      });
    }
    
    // 4. Verificar que existan métodos de pago
    console.log('\n4️⃣ Verificando métodos de pago...');
    const metodosResult = await pool.query('SELECT idmetodo, idcliente, saldo FROM metodopago WHERE saldo > 1000 LIMIT 3');
    console.log(`📊 Métodos de pago encontrados: ${metodosResult.rows.length}`);
    
    if (metodosResult.rows.length > 0) {
      metodosResult.rows.forEach((metodo, index) => {
        console.log(`  - Método ${index + 1}: ID ${metodo.idmetodo} (Cliente: ${metodo.idcliente}) - Saldo: $${metodo.saldo}`);
      });
    }
    
    // 5. Simular datos de compra
    if (clientesResult.rows.length > 0 && vuelosResult.rows.length > 0 && metodosResult.rows.length > 0) {
      console.log('\n5️⃣ Ejemplo de datos para crear compra:');
      const cliente = clientesResult.rows[0];
      const vuelo = vuelosResult.rows[0];
      const metodo = metodosResult.rows[0];
      
      const ejemploCompra = {
        idcliente: cliente.idcliente,
        idvuelo: vuelo.idvuelo,
        totalpagado: 500000,
        metodopago: metodo.idmetodo,
        viajeros: [
          {
            documento: "12345678",
            nombres: "Juan",
            apellidos: "Pérez",
            fechanacimiento: "1990-01-01",
            genero: "M",
            telefono: "3001234567",
            correo: cliente.correo,
            nombrecontacto: "María Pérez",
            telefonocontacto: "3007654321"
          }
        ],
        clase: "economica"
      };
      
      console.log('📋 Datos de ejemplo:');
      console.log(JSON.stringify(ejemploCompra, null, 2));
      
      console.log('\n✅ La estructura está lista para procesar compras');
    } else {
      console.log('\n❌ Faltan datos requeridos en la base de datos');
    }
    
  } catch (error) {
    console.error('❌ Error en la prueba:', error.message);
  } finally {
    await pool.end();
  }
}

testCompraEndpoint();