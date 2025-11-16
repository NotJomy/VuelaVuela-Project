// Test simple del endpoint de check-in por documento
import fetch from 'node-fetch';

async function testCheckInEndpoint() {
  const documento = '1287237801';
  
  try {
    console.log(`🧪 Probando endpoint: http://localhost:4000/api/compras/documento/${documento}`);
    
    const response = await fetch(`http://localhost:4000/api/compras/documento/${documento}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`📊 Status: ${response.status}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Respuesta exitosa:', JSON.stringify(data, null, 2));
      
      if (data.success && data.data.length > 0) {
        console.log('🎯 ¡Check-in por DNI funcionando correctamente!');
        data.data.forEach((vuelo, index) => {
          console.log(`✈️ Vuelo ${index + 1}:`, {
            id: vuelo.idcompra,
            codigo: vuelo.flightNumber,
            ruta: vuelo.route,
            fecha: vuelo.fechasalida,
            pasajero: `${vuelo.nombres} ${vuelo.apellidos}`,
            checkIn: vuelo.checkInStatus
          });
        });
      } else {
        console.log('⚠️ No se encontraron vuelos');
      }
    } else {
      const error = await response.text();
      console.log('❌ Error:', error);
    }
  } catch (error) {
    console.log('💥 Error de conexión:', error.message);
    console.log('ℹ️ Asegúrate de que el backend esté corriendo en puerto 4000');
  }
}

testCheckInEndpoint();