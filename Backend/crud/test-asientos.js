// Test script para verificar que las correcciones funcionan
import pool from './src/database.js';

console.log('🧪 Probando correcciones de asientos JSON...');

async function testAsientosJSON() {
  try {
    // 1. Verificar que podemos leer los asientos del vuelo 19
    const result = await pool.query('SELECT idvuelo, asientos FROM vuelo WHERE idvuelo = 19');
    
    if (result.rows.length === 0) {
      console.log('❌ Vuelo 19 no encontrado');
      return;
    }
    
    const vuelo = result.rows[0];
    console.log('✅ Vuelo encontrado:', vuelo.idvuelo);
    
    const asientos = vuelo.asientos;
    console.log('📋 Asientos JSON disponibles:', asientos ? asientos.length : 0);
    
    // 2. Contar asientos disponibles por clase
    if (asientos && Array.isArray(asientos)) {
      const economicaDisponible = asientos.filter(a => 
        a.estado === 'disponible' && !a.nombre.startsWith('A2')
      ).length;
      
      const primeraDisponible = asientos.filter(a => 
        a.estado === 'disponible' && a.nombre.startsWith('A2')
      ).length;
      
      console.log('🎫 Asientos económicos disponibles:', economicaDisponible);
      console.log('💎 Asientos primera clase disponibles:', primeraDisponible);
      
      // 3. Mostrar algunos asientos de ejemplo
      console.log('📝 Ejemplo de asientos (primeros 3):');
      asientos.slice(0, 3).forEach(asiento => {
        console.log(`  - ${asiento.nombre}: ${asiento.estado}`);
      });
      
    } else {
      console.log('❌ Los asientos no están en formato JSON válido');
    }
    
  } catch (error) {
    console.error('❌ Error en el test:', error.message);
  } finally {
    process.exit(0);
  }
}

testAsientosJSON();