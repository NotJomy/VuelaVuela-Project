import pool from './src/database.js';
import { getTimeFilterSQL } from './src/models/vueloModel.js';

console.log('🧪 Testing flight search for Cartagena origin...\n');

const testCartagenaSearch = async () => {
  let client = null;
  try {
    client = await pool.connect();
    
    // Simular la búsqueda que está haciendo el frontend
    const origin = 'Cartagena';
    const destination = null; // Sin destino específico
    const departureDate = null; // Sin fecha específica
    
    // Construir la consulta como lo hace el controlador
    let flightSearchQuery = `
      SELECT *, 
       CASE 
         WHEN asientos IS NOT NULL THEN (
           SELECT COUNT(*)::integer 
           FROM json_array_elements(asientos) AS asiento 
           WHERE asiento->>'estado' = 'disponible'
         )
         ELSE 0
       END as asientos_disponibles_calculados
       FROM Vuelo 
       WHERE estado = 'disponible'
       ${getTimeFilterSQL()}`;
    
    const queryParams = [];
    let paramIndex = 1;

    // Agregar condiciones según los parámetros proporcionados
    if (origin) {
      flightSearchQuery += ` AND LOWER(origen) = LOWER($${paramIndex})`;
      queryParams.push(origin);
      paramIndex++;
    }

    if (destination) {
      flightSearchQuery += ` AND LOWER(destino) = LOWER($${paramIndex})`;
      queryParams.push(destination);
      paramIndex++;
    }

    if (departureDate) {
      flightSearchQuery += ` AND fechaSalida = $${paramIndex}`;
      queryParams.push(departureDate);
      paramIndex++;
    }

    flightSearchQuery += ` ORDER BY horaSalida ASC`;

    console.log('🔍 SQL Query:', flightSearchQuery);
    console.log('🔍 Parameters:', queryParams);
    console.log('🔍 Searching for flights from:', origin);
    
    const result = await client.query(flightSearchQuery, queryParams);
    
    console.log(`\n📊 Results: ${result.rows.length} flights found`);
    
    if (result.rows.length > 0) {
      console.log('\n📋 Found flights:');
      result.rows.forEach((vuelo, index) => {
        console.log(`   ${index + 1}. ${vuelo.codigovuelo}: ${vuelo.origen} → ${vuelo.destino}`);
        console.log(`      Date: ${vuelo.fechasalida} ${vuelo.horasalida}`);
        console.log(`      Available seats: ${vuelo.asientos_disponibles_calculados || 0}`);
      });
    } else {
      console.log('\n❌ No flights found with origin Cartagena');
      
      // Let's check what flights exist in the database
      console.log('\n🔍 Checking all available flights...');
      const allFlightsQuery = `SELECT codigovuelo, origen, destino, fechasalida, estado FROM Vuelo LIMIT 10`;
      const allFlights = await client.query(allFlightsQuery);
      
      console.log(`Found ${allFlights.rows.length} flights in database:`);
      allFlights.rows.forEach((vuelo, index) => {
        console.log(`   ${index + 1}. ${vuelo.codigovuelo}: ${vuelo.origen} → ${vuelo.destino} (Estado: ${vuelo.estado})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error testing search:', error);
  } finally {
    if (client) {
      client.release();
      console.log('\n✅ Database connection released');
    }
  }
};

testCartagenaSearch();