const { Pool } = require('pg');
require('dotenv').config();

// Configuración de la base de datos
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'vuelavuela',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function testCheckPassenger() {
  try {
    console.log('🔍 Probando verificación de pasajeros en vuelos...\n');

    // Función para verificar si un pasajero ya está asignado a un vuelo
    const checkPassengerInFlight = async (documento, idVuelo) => {
      const query = `
        SELECT COUNT(*) as count
        FROM asientos a
        INNER JOIN reservas r ON a.idreserva = r.idreserva
        WHERE r.documento = $1 AND a.idvuelo = $2
      `;
      
      const result = await pool.query(query, [documento, idVuelo]);
      return parseInt(result.rows[0].count) > 0;
    };

    // Test 1: Verificar un documento que NO debería existir
    console.log('📋 Test 1: Verificando documento inexistente');
    const documento1 = '999999999';
    const vuelo1 = 1;
    const exists1 = await checkPassengerInFlight(documento1, vuelo1);
    console.log(`Documento ${documento1} en vuelo ${vuelo1}: ${exists1 ? 'EXISTE' : 'NO EXISTE'}`);

    // Test 2: Obtener algunos documentos y vuelos reales para probar
    console.log('\n📊 Obteniendo datos reales de la BD...');
    
    // Obtener algunos vuelos
    const vuelosQuery = 'SELECT idvuelo, codigo_vuelo FROM vuelos LIMIT 3';
    const vuelosResult = await pool.query(vuelosQuery);
    console.log('Vuelos disponibles:', vuelosResult.rows);

    // Obtener algunas reservas
    const reservasQuery = `
      SELECT DISTINCT r.documento, a.idvuelo, v.codigo_vuelo 
      FROM reservas r 
      INNER JOIN asientos a ON r.idreserva = a.idreserva 
      INNER JOIN vuelos v ON a.idvuelo = v.idvuelo 
      LIMIT 5
    `;
    const reservasResult = await pool.query(reservasQuery);
    console.log('Reservas existentes:', reservasResult.rows);

    // Test 3: Verificar si alguna reserva existe
    if (reservasResult.rows.length > 0) {
      console.log('\n📋 Test 3: Verificando reservas existentes');
      for (const reserva of reservasResult.rows) {
        const exists = await checkPassengerInFlight(reserva.documento, reserva.idvuelo);
        console.log(`Documento ${reserva.documento} en vuelo ${reserva.codigo_vuelo}: ${exists ? 'EXISTE ✅' : 'NO EXISTE ❌'}`);
      }
    }

    console.log('\n✅ Tests completados');

  } catch (error) {
    console.error('❌ Error en las pruebas:', error);
  } finally {
    await pool.end();
  }
}

testCheckPassenger();