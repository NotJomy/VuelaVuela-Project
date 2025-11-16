// Prueba simple del check-in por documento
const testDocument = '1287237801';
const API_URL = 'http://localhost:4000';

async function testCheckInByDocument() {
  try {
    console.log(`🧪 Probando check-in para documento: ${testDocument}`);
    
    // Probar endpoint de compras
    const comprasUrl = `${API_URL}/api/compras/documento/${testDocument}`;
    console.log(`📞 Llamando a: ${comprasUrl}`);
    
    const response = await fetch(comprasUrl);
    console.log(`📊 Status: ${response.status}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Respuesta exitosa:', JSON.stringify(data, null, 2));
      
      if (data.success && data.data && data.data.length > 0) {
        console.log(`🛫 ${data.data.length} vuelo(s) encontrado(s) para el documento`);
        data.data.forEach((vuelo, index) => {
          console.log(`Vuelo ${index + 1}:`, {
            id: vuelo.idcompra,
            codigo: `VV-${vuelo.idvuelo}`,
            ruta: `${vuelo.origen} → ${vuelo.destino}`,
            fecha: vuelo.fechasalida,
            pasajero: `${vuelo.nombres} ${vuelo.apellidos}`
          });
        });
      } else {
        console.log('⚠️ No se encontraron vuelos');
      }
    } else {
      const errorText = await response.text();
      console.log('❌ Error:', errorText);
    }
  } catch (error) {
    console.log('💥 Error de conexión:', error.message);
  }
}

// Ejecutar si es llamado directamente
if (typeof window === 'undefined') {
  testCheckInByDocument();
}

export { testCheckInByDocument };