const { Client } = require('pg');

async function checkDatabaseData() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'admin123',
    database: 'vuelos'
  });

  try {
    await client.connect();
    console.log('🔌 Conectado a PostgreSQL');

    // Verificar compras con vuelos
    console.log('\n📊 Compras existentes:');
    const comprasResult = await client.query(`
      SELECT c.idcompra, c.codigocompra, c.estadocompra, c.fechacompra, 
             v.idvuelo, v.numerodevuelo, v.fechasalida, v.horasalida, v.destino,
             cl.iddocumento
      FROM compra c
      JOIN vuelo v ON c.idvuelo = v.idvuelo
      JOIN cliente cl ON c.idcliente = cl.idcliente
      WHERE c.estadocompra = 'completada'
      LIMIT 10
    `);
    
    if (comprasResult.rows.length > 0) {
      comprasResult.rows.forEach((row, index) => {
        console.log(`${index + 1}. Código: ${row.codigocompra}, Vuelo: ${row.numerodevuelo}`);
        console.log(`   Fecha: ${row.fechasalida}, Hora: ${row.horasalida}, Destino: ${row.destino}`);
        console.log(`   Cliente: ${row.iddocumento}, Estado: ${row.estadocompra}`);
        console.log('   ---');
      });
    } else {
      console.log('❌ No hay compras completadas');
    }

    // Verificar reservas
    console.log('\n📋 Reservas existentes:');
    const reservasResult = await client.query(`
      SELECT r.idreserva, r.codigoreserva, r.fechareserva, r.estadoreserva,
             v.idvuelo, v.numerodevuelo, v.fechasalida, v.horasalida, v.destino,
             cl.iddocumento
      FROM reserva r
      JOIN vuelo v ON r.idvuelo = v.idvuelo
      JOIN cliente cl ON r.idcliente = cl.idcliente
      WHERE r.estadoreserva = 'activa'
      LIMIT 10
    `);

    if (reservasResult.rows.length > 0) {
      reservasResult.rows.forEach((row, index) => {
        console.log(`${index + 1}. Código: ${row.codigoreserva}, Vuelo: ${row.numerodevuelo}`);
        console.log(`   Fecha: ${row.fechasalida}, Hora: ${row.horasalida}, Destino: ${row.destino}`);
        console.log(`   Cliente: ${row.iddocumento}, Estado: ${row.estadoreserva}`);
        console.log('   ---');
      });
    } else {
      console.log('❌ No hay reservas activas');
    }

    // Verificar vuelos disponibles
    console.log('\n✈️ Vuelos disponibles:');
    const vuelosResult = await client.query(`
      SELECT v.idvuelo, v.numerodevuelo, v.fechasalida, v.horasalida, 
             v.origen, v.destino, v.precio
      FROM vuelo v
      ORDER BY v.fechasalida DESC, v.horasalida DESC
      LIMIT 5
    `);

    if (vuelosResult.rows.length > 0) {
      vuelosResult.rows.forEach((row, index) => {
        console.log(`${index + 1}. Vuelo: ${row.numerodevuelo} (ID: ${row.idvuelo})`);
        console.log(`   ${row.origen} → ${row.destino}`);
        console.log(`   Fecha: ${row.fechasalida}, Hora: ${row.horasalida}`);
        console.log(`   Precio: $${row.precio}`);
        console.log('   ---');
      });
    } else {
      console.log('❌ No hay vuelos');
    }

    // Verificar clientes
    console.log('\n👥 Clientes existentes:');
    const clientesResult = await client.query(`
      SELECT idcliente, iddocumento, nombre, apellido, correoelectronico
      FROM cliente
      LIMIT 5
    `);

    if (clientesResult.rows.length > 0) {
      clientesResult.rows.forEach((row, index) => {
        console.log(`${index + 1}. ${row.nombre} ${row.apellido} (Doc: ${row.iddocumento})`);
        console.log(`   Email: ${row.correoelectronico}, ID: ${row.idcliente}`);
        console.log('   ---');
      });
    } else {
      console.log('❌ No hay clientes');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
    console.log('\n🔚 Conexión cerrada');
  }
}

checkDatabaseData();