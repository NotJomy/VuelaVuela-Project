// Test manual para verificar la búsqueda de vuelos desde Cartagena
const testSearch = async () => {
  try {
    const response = await fetch('http://localhost:4000/api/vuelos/search?origin=Cartagena', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    console.log('🧪 Respuesta del backend para origen=Cartagena:');
    console.log('📊 Resumen:', data.summary);
    console.log('✈️ Vuelos de ida:', data.outboundFlights.length);
    
    if (data.outboundFlights.length > 0) {
      console.log('\n📋 Vuelos encontrados:');
      data.outboundFlights.forEach((flight, index) => {
        console.log(`${index + 1}. ${flight.flightNumber}: ${flight.origin} → ${flight.destination}`);
        console.log(`   Fecha: ${flight.departureDate}, Hora: ${flight.departureTime}`);
        console.log(`   Precio: $${flight.price}, Asientos: ${flight.availableSeats}`);
      });
    } else {
      console.log('❌ No se encontraron vuelos desde Cartagena');
    }

    // Verificar si algún vuelo NO es desde Cartagena (esto sería el error)
    const vuelosIncorrectos = data.outboundFlights.filter(f => f.origin !== 'Cartagena');
    if (vuelosIncorrectos.length > 0) {
      console.log('\n❌ ERROR: Se encontraron vuelos que NO son desde Cartagena:');
      vuelosIncorrectos.forEach(flight => {
        console.log(`❌ ${flight.flightNumber}: ${flight.origin} → ${flight.destination}`);
      });
    } else {
      console.log('\n✅ CORRECTO: Todos los vuelos son desde Cartagena');
    }

  } catch (error) {
    console.error('❌ Error en el test:', error.message);
  }
};

testSearch();