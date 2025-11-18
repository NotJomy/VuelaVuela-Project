// Script para debuggear los estados de asientos del vuelo ID 6
console.log('🔍 === DEBUG: Estados de Asientos Vuelo ID 6 ===\n');

async function debugVuelo6() {
  const API_BASE = 'http://localhost:4000/api';
  const VUELO_ID = 6; // Cartagena → Pereira
  
  try {
    console.log(`1️⃣ Obteniendo información del vuelo ${VUELO_ID}...`);
    
    // Obtener información básica del vuelo
    const vueloResponse = await fetch(`${API_BASE}/vuelos/${VUELO_ID}`);
    if (!vueloResponse.ok) {
      throw new Error(`Error ${vueloResponse.status}: ${vueloResponse.statusText}`);
    }
    
    const vuelo = await vueloResponse.json();
    console.log(`✅ Vuelo encontrado: ${vuelo.codigovuelo}`);
    console.log(`   Ruta: ${vuelo.origen} → ${vuelo.destino}`);
    console.log(`   Estado: ${vuelo.estado}`);
    console.log(`   Fecha: ${vuelo.fechasalida} ${vuelo.horasalida}\n`);
    
    // Obtener asientos del vuelo
    console.log(`2️⃣ Obteniendo asientos del vuelo ${VUELO_ID}...`);
    const asientosResponse = await fetch(`${API_BASE}/vuelos/${VUELO_ID}/asientos`);
    
    if (!asientosResponse.ok) {
      throw new Error(`Error ${asientosResponse.status}: ${asientosResponse.statusText}`);
    }
    
    const asientosData = await asientosResponse.json();
    
    console.log('📊 Estadísticas de asientos:');
    console.log(`   - Total: ${asientosData.stats.total}`);
    console.log(`   - Disponibles: ${asientosData.stats.disponibles} (esperado: 149)`);
    console.log(`   - Reservados: ${asientosData.stats.reservados} (esperado: 0)`);
    console.log(`   - Ocupados: ${asientosData.stats.ocupados} (esperado: 1)\n`);
    
    // Verificar que las estadísticas coinciden con lo esperado
    const expected = { disponibles: 149, reservados: 0, ocupados: 1 };
    const actual = asientosData.stats;
    
    console.log('🎯 Verificación de expectativas:');
    Object.keys(expected).forEach(key => {
      const isCorrect = actual[key] === expected[key];
      const icon = isCorrect ? '✅' : '❌';
      console.log(`   ${icon} ${key}: ${actual[key]} (esperado: ${expected[key]})`);
    });
    
    // Mostrar asientos ocupados
    const asientosOcupados = asientosData.asientos.filter(a => a.estado === 'ocupado');
    if (asientosOcupados.length > 0) {
      console.log('\n🔴 Asientos ocupados:');
      asientosOcupados.forEach(asiento => {
        console.log(`   - ${asiento.nombre}: ${asiento.estado}`);
      });
    }
    
    // Mostrar asientos reservados (si los hay)
    const asientosReservados = asientosData.asientos.filter(a => a.estado === 'reservado');
    if (asientosReservados.length > 0) {
      console.log('\n🟡 Asientos reservados:');
      asientosReservados.forEach(asiento => {
        console.log(`   - ${asiento.nombre}: ${asiento.estado}`);
      });
    } else {
      console.log('\n🟡 No hay asientos reservados (correcto)');
    }
    
    // Mostrar muestra de asientos disponibles
    const asientosDisponibles = asientosData.asientos.filter(a => a.estado === 'disponible');
    console.log(`\n🟢 Muestra de asientos disponibles (primeros 5 de ${asientosDisponibles.length}):`);
    asientosDisponibles.slice(0, 5).forEach(asiento => {
      console.log(`   - ${asiento.nombre}: ${asiento.estado}`);
    });
    
    // Verificar estructura para el frontend
    console.log('\n🛠️ Verificación para el frontend:');
    console.log('   Estados que debe mapear:');
    console.log('   - disponible → available (verde)');
    console.log('   - reservado → reserved (amarillo)');
    console.log('   - ocupado → occupied (rojo)');
    
    // Mapear estados como lo hace el frontend
    const mapBackendToFrontend = (estado) => {
      switch (estado) {
        case 'disponible': return 'available';
        case 'reservado': return 'reserved';
        case 'ocupado': return 'occupied';
        default: return 'available';
      }
    };
    
    console.log('\n🎨 Estados mapeados para colores:');
    const estadosMapeados = {
      verde: asientosData.asientos.filter(a => mapBackendToFrontend(a.estado) === 'available').length,
      amarillo: asientosData.asientos.filter(a => mapBackendToFrontend(a.estado) === 'reserved').length,
      rojo: asientosData.asientos.filter(a => mapBackendToFrontend(a.estado) === 'occupied').length
    };
    
    console.log(`   🟢 Verde (available): ${estadosMapeados.verde}`);
    console.log(`   🟡 Amarillo (reserved): ${estadosMapeados.amarillo}`);
    console.log(`   🔴 Rojo (occupied): ${estadosMapeados.rojo}`);
    
    if (estadosMapeados.verde === 149 && estadosMapeados.amarillo === 0 && estadosMapeados.rojo === 1) {
      console.log('\n🎉 ¡Perfecto! Los estados están correctos para el frontend.');
    } else {
      console.log('\n⚠️ Los estados no coinciden con lo esperado.');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n🔧 Posibles causas:');
    console.log('   1. El servidor backend no está corriendo');
    console.log('   2. El vuelo ID 6 no existe');
    console.log('   3. Problema de conectividad');
  }
}

// Ejecutar en Node.js con fetch
if (typeof fetch === 'undefined') {
  import('node-fetch').then(({ default: fetch }) => {
    global.fetch = fetch;
    debugVuelo6();
  }).catch(() => {
    console.log('⚠️ Para ejecutar este script, instala node-fetch:');
    console.log('   npm install node-fetch');
  });
} else {
  debugVuelo6();
}