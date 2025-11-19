// Script específico para probar la creación de reservas igual que el frontend
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'vuelavuela',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function testFrontendReservaFlow() {
  try {
    console.log('🧪 Simulando flujo de reserva del frontend...\n');

    // 1. Obtener datos válidos
    console.log('📊 Obteniendo datos de prueba...');
    const clienteResult = await pool.query('SELECT idcliente FROM cliente LIMIT 1');
    const vueloResult = await pool.query('SELECT idvuelo FROM vuelo LIMIT 1');
    
    if (clienteResult.rows.length === 0 || vueloResult.rows.length === 0) {
      console.log('❌ No hay datos suficientes para probar');
      return;
    }

    const idcliente = clienteResult.rows[0].idcliente;
    const idvuelo = vueloResult.rows[0].idvuelo;
    console.log(`Cliente ID: ${idcliente}, Vuelo ID: ${idvuelo}`);

    // 2. Datos que enviaría el frontend (simulando bookingService.ts)
    const frontendData = {
      idcliente: idcliente,
      idvuelo: idvuelo,
      fechareserva: new Date().toISOString(),
      vigencia: 24,
      totalreserva: 100000,
      estado: 'activa', // Cambiado para usar constraint actual
      codigoreserva: `FR${Date.now()}`,
      viajeros: [
        {
          documento: '12345678',
          nombres: 'Juan',
          apellidos: 'Pérez',
          email: 'juan@test.com',
          telefono: '3001234567',
          fechaNacimiento: '1990-01-01',
          genero: 'M'
        }
      ],
      clase: 'economica'
    };

    console.log('\n📝 Datos del frontend:', JSON.stringify(frontendData, null, 2));

    // 3. Probar el INSERT exacto del modelo corregido
    console.log('\n🔄 Probando INSERT del modelo corregido...');
    
    const { idcliente: clienteId, idvuelo: vueloId, vigencia, totalreserva, codigoreserva, estado = 'activa' } = frontendData;
    
    const insertQuery = `
      INSERT INTO reserva (idcliente, idvuelo, vigencia, totalreserva, codigoreserva, estado)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    try {
      const result = await pool.query(insertQuery, [clienteId, vueloId, vigencia, totalreserva, codigoreserva, estado]);
      console.log('✅ Reserva creada exitosamente:', result.rows[0]);
      
      // Limpiar
      await pool.query('DELETE FROM reserva WHERE codigoreserva = $1', [codigoreserva]);
      console.log('🧹 Reserva de prueba eliminada');
      
    } catch (insertError) {
      console.log('❌ Error en INSERT:', insertError.message);
      console.log('📋 Detalles del error:', insertError);
    }

    // 4. Verificar si el problema es el constraint
    console.log('\n🔍 Verificando constraint específico...');
    const constraintQuery = `
      SELECT 
        conname as constraint_name,
        pg_get_constraintdef(oid) as definition
      FROM pg_constraint 
      WHERE conname LIKE '%estado%' AND conrelid = 'reserva'::regclass;
    `;
    
    const constraintResult = await pool.query(constraintQuery);
    if (constraintResult.rows.length > 0) {
      console.log('🛡️ Constraint de estado encontrado:');
      console.table(constraintResult.rows);
    } else {
      console.log('❓ No se encontró constraint de estado');
    }

  } catch (error) {
    console.error('❌ Error general:', error.message);
  } finally {
    await pool.end();
  }
}

testFrontendReservaFlow();