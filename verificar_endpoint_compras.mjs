import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'airline',
  password: '1234',
  port: 5432,
});

async function verificarEndpointCompras() {
  const client = await pool.connect();
  
  try {
    console.log('🔍 Verificando estructura de datos del endpoint /compras/cliente/:idcliente');
    console.log('=' .repeat(80));
    
    const idcliente = 14;
    
    // Simular exactamente la query del endpoint
    const result = await client.query(`
      SELECT 
        c.*,
        v.origen,
        v.destino,
        v.fechasalida,
        v.horasalida,
        v.fechallegada,
        v.horallegada,
        v.duracion,
        v.codigovuelo,
        COALESCE(
          json_agg(
            json_build_object(
              'documento', vc.documento,
              'nombres', vc.nombres,
              'apellidos', vc.apellidos,
              'numerosilla', vc.numerosilla,
              'clase', vc.clase,
              'asiento', vc.numerosilla
            )
          ) FILTER (WHERE vc.documento IS NOT NULL),
          '[]'::json
        ) as viajeros
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      LEFT JOIN viajeros_compra vc ON c.idcompra = vc.idcompra
      WHERE c.idcliente = $1
      GROUP BY c.idcompra, v.idvuelo
      ORDER BY c.fechacompra DESC
      LIMIT 1
    `, [idcliente]);
    
    if (result.rows.length === 0) {
      console.log('❌ No se encontraron compras para el cliente', idcliente);
      return;
    }
    
    const compra = result.rows[0];
    
    console.log('📦 ESTRUCTURA COMPLETA DE LA RESPUESTA:');
    console.log(JSON.stringify(compra, null, 2));
    console.log('');
    console.log('=' .repeat(80));
    console.log('🔑 CAMPOS CLAVE:');
    console.log(`  - compra.idcompra: ${compra.idcompra} (tipo: ${typeof compra.idcompra})`);
    console.log(`  - compra.idvuelo: ${compra.idvuelo} (tipo: ${typeof compra.idvuelo})`);
    console.log(`  - compra.idcliente: ${compra.idcliente} (tipo: ${typeof compra.idcliente})`);
    console.log(`  - compra.codigocompra: ${compra.codigocompra}`);
    console.log(`  - compra.viajeros: ${JSON.stringify(compra.viajeros)}`);
    console.log('');
    console.log('✅ El campo idcompra EXISTE y tiene valor:', compra.idcompra);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

verificarEndpointCompras();
