// Script para probar la nueva implementación de selección de asientos
console.log('🧪 === PRUEBA DE ESTRUCTURA DE DATOS DEL BACKEND ===\n');

async function testDataStructure() {
  const API_BASE = 'http://localhost:4000/api';
  
  try {
    console.log('1️⃣ Probando estructura de datos de vuelos...');
    const vuelosResponse = await fetch(`${API_BASE}/vuelos`);
    
    if (!vuelosResponse.ok) {
      throw new Error(`Error ${vuelosResponse.status}: ${vuelosResponse.statusText}`);
    }
    
    const vuelos = await vuelosResponse.json();
    console.log(`✅ Total vuelos encontrados: ${vuelos.length}\n`);
    
    if (vuelos.length > 0) {
      const primerVuelo = vuelos[0];
      console.log('📋 Estructura del primer vuelo:');
      console.log('   Campos esperados para frontend:');
      console.log(`   - idvuelo: ${primerVuelo.idvuelo} (${typeof primerVuelo.idvuelo})`);
      console.log(`   - codigovuelo: ${primerVuelo.codigovuelo}`);
      console.log(`   - origen: ${primerVuelo.origen}`);
      console.log(`   - destino: ${primerVuelo.destino}`);
      console.log(`   - fechasalida: ${primerVuelo.fechasalida}`);
      console.log(`   - horasalida: ${primerVuelo.horasalida}`);
      console.log(`   - fechallegada: ${primerVuelo.fechallegada}`);
      console.log(`   - horallegada: ${primerVuelo.horallegada}`);
      console.log(`   - costo: ${primerVuelo.costo} (${typeof primerVuelo.costo})`);
      console.log(`   - tipo: ${primerVuelo.tipo}`);
      console.log(`   - estado: ${primerVuelo.estado}\n`);
      
      // Verificar que idvuelo sea número
      if (typeof primerVuelo.idvuelo !== 'number') {
        console.log('⚠️  ADVERTENCIA: idvuelo debería ser número, pero es:', typeof primerVuelo.idvuelo);
      }
      
      console.log('2️⃣ Probando estructura de asientos...');
      const asientosResponse = await fetch(`${API_BASE}/vuelos/${primerVuelo.idvuelo}/asientos`);
      
      if (!asientosResponse.ok) {
        throw new Error(`Error ${asientosResponse.status}: ${asientosResponse.statusText}`);
      }
      
      const asientosData = await asientosResponse.json();
      console.log('📋 Estructura de respuesta de asientos:');
      console.log(`   - vueloId: ${asientosData.vueloId} (${typeof asientosData.vueloId})`);
      console.log(`   - Total asientos: ${asientosData.asientos.length}`);
      console.log(`   - Stats disponibles: ${asientosData.stats.disponibles}`);
      console.log(`   - Stats reservados: ${asientosData.stats.reservados}`);
      console.log(`   - Stats ocupados: ${asientosData.stats.ocupados}`);
      console.log(`   - Stats total: ${asientosData.stats.total}\n`);
      
      if (asientosData.asientos.length > 0) {
        const primerAsiento = asientosData.asientos[0];
        console.log('📋 Estructura del primer asiento:');
        console.log(`   - nombre: ${primerAsiento.nombre}`);
        console.log(`   - estado: ${primerAsiento.estado}\n`);
        
        // Mostrar algunos asientos de ejemplo
        console.log('📋 Primeros 5 asientos:');
        asientosData.asientos.slice(0, 5).forEach((asiento, index) => {
          console.log(`   ${index + 1}. ${asiento.nombre}: ${asiento.estado}`);
        });
      }
      
      console.log('\n✅ Estructura de datos verificada correctamente!');
      console.log('✨ Frontend debería funcionar con estos datos.\n');
      
      // Verificar vuelos disponibles específicamente
      const vuelosDisponibles = vuelos.filter(v => v.estado === 'disponible');
      console.log(`🎯 Vuelos con estado 'disponible': ${vuelosDisponibles.length}`);
      
      if (vuelosDisponibles.length === 0) {
        console.log('⚠️  ADVERTENCIA: No hay vuelos disponibles. Asegúrate de tener vuelos con estado "disponible"');
      } else {
        console.log('✅ Hay vuelos disponibles para seleccionar asientos');
      }
      
    } else {
      console.log('❌ No hay vuelos en la base de datos');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n🔧 Posibles soluciones:');
    console.log('   1. Verificar que el servidor backend esté corriendo en puerto 4000');
    console.log('   2. Comprobar que la base de datos tenga vuelos');
    console.log('   3. Verificar la conectividad de red\n');
  }
}

// Ejecutar en Node.js con fetch
if (typeof fetch === 'undefined') {
  import('node-fetch').then(({ default: fetch }) => {
    global.fetch = fetch;
    testDataStructure();
  }).catch(() => {
    console.log('⚠️  Para ejecutar este script, instala node-fetch:');
    console.log('   npm install node-fetch');
  });
} else {
  testDataStructure();
}