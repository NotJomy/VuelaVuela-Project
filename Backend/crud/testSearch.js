import axios from 'axios';

const testSearch = async () => {
  console.log('🧪 Probando búsqueda de vuelos desde el frontend...');
  
  try {
    const response = await axios.get('http://localhost:4000/api/vuelos/search', {
      params: {
        origin: 'Bogotá',
        destination: 'Medellín',
        departureDate: '2025-10-15',
        returnDate: '2025-10-16',
        passengers: 1,
        isOneWay: false
      }
    });

    console.log('✅ Respuesta exitosa:');
    console.log(`📊 Vuelos de ida encontrados: ${response.data.outboundFlights.length}`);
    console.log(`📊 Vuelos de regreso encontrados: ${response.data.returnFlights.length}`);
    
    if (response.data.outboundFlights.length > 0) {
      console.log('\n✈️ Vuelos de ida:');
      response.data.outboundFlights.forEach(flight => {
        console.log(`  ${flight.flightNumber}: ${flight.origin} → ${flight.destination} (${flight.departureTime}) - $${flight.price}`);
      });
    }
    
    if (response.data.returnFlights.length > 0) {
      console.log('\n↩️ Vuelos de regreso:');
      response.data.returnFlights.forEach(flight => {
        console.log(`  ${flight.flightNumber}: ${flight.origin} → ${flight.destination} (${flight.departureTime}) - $${flight.price}`);
      });
    }

    // Ahora probar búsqueda de solo ida
    console.log('\n🧪 Probando búsqueda de vuelo único...');
    const oneWayResponse = await axios.get('http://localhost:4000/api/vuelos/search', {
      params: {
        origin: 'Bogotá',
        destination: 'Medellín',
        departureDate: '2025-10-15',
        passengers: 1,
        isOneWay: true
      }
    });

    console.log(`📊 Vuelos únicos encontrados: ${oneWayResponse.data.outboundFlights.length}`);
    console.log(`📊 Vuelos de regreso (debe ser 0): ${oneWayResponse.data.returnFlights.length}`);

  } catch (error) {
    console.error('❌ Error en la búsqueda:', error.response?.data || error.message);
  }
};

testSearch();