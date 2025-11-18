// Script de prueba para verificar los endpoints de vuelos y asientos
import fetch from 'node-fetch';

const API_BASE = 'http://localhost:4000/api';

async function testEndpoints() {
  console.log('🧪 === PRUEBA DE ENDPOINTS DE VUELOS Y ASIENTOS ===\n');

  try {
    // 1. Probar endpoint de vuelos
    console.log('1️⃣ Probando endpoint de vuelos...');
    const vuelosResponse = await fetch(`${API_BASE}/vuelos`);
    if (!vuelosResponse.ok) {
      throw new Error(`Error ${vuelosResponse.status}: ${vuelosResponse.statusText}`);
    }
    
    const vuelos = await vuelosResponse.json();
    console.log(`✅ Vuelos encontrados: ${vuelos.length}`);
    
    if (vuelos.length > 0) {
      // Mostrar primer vuelo como ejemplo
      const primerVuelo = vuelos[0];
      console.log(`📋 Primer vuelo: ${primerVuelo.codigovuelo} (ID: ${primerVuelo.idvuelo})`);
      console.log(`   Ruta: ${primerVuelo.origen} → ${primerVuelo.destino}`);
      console.log(`   Estado: ${primerVuelo.estado}\n`);
      
      // 2. Probar endpoint de asientos para el primer vuelo
      console.log('2️⃣ Probando endpoint de asientos...');
      const asientosResponse = await fetch(`${API_BASE}/vuelos/${primerVuelo.idvuelo}/asientos`);
      if (!asientosResponse.ok) {
        throw new Error(`Error ${asientosResponse.status}: ${asientosResponse.statusText}`);
      }
      
      const asientosData = await asientosResponse.json();
      console.log(`✅ Asientos obtenidos para vuelo ${primerVuelo.idvuelo}`);
      console.log(`📊 Estadísticas:`);
      console.log(`   - Total: ${asientosData.stats.total}`);
      console.log(`   - Disponibles: ${asientosData.stats.disponibles}`);
      console.log(`   - Reservados: ${asientosData.stats.reservados}`);
      console.log(`   - Ocupados: ${asientosData.stats.ocupados}\n`);
      
      // Mostrar algunos asientos de ejemplo
      console.log(`📋 Primeros 10 asientos:`);
      asientosData.asientos.slice(0, 10).forEach((asiento, index) => {
        console.log(`   ${index + 1}. ${asiento.nombre}: ${asiento.estado}`);
      });
      
      console.log('\n🎉 ¡Todos los endpoints funcionan correctamente!');
      console.log('✨ La página de selección de asientos puede cargar datos reales.\n');
      
    } else {
      console.log('⚠️ No hay vuelos disponibles en la base de datos');
    }
    
  } catch (error) {
    console.error('❌ Error probando endpoints:', error.message);
    console.log('\n🔧 Posibles soluciones:');
    console.log('   1. Verificar que el servidor backend esté ejecutándose');
    console.log('   2. Comprobar la URL del API (debe ser http://localhost:4000/api)');
    console.log('   3. Verificar que haya vuelos en la base de datos\n');
  }
}

// Ejecutar pruebas
testEndpoints();