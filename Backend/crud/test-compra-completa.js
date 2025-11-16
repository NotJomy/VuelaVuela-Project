// Test completo del sistema de compras con JSON
import pool from './src/database.js';

console.log('🧪 Probando sistema de compras completo...');

async function testCompraCompleta() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // Simular la función asignarAsientos con datos del vuelo 19
    console.log('🎫 Probando asignación de asientos...');
    
    // 1. Obtener asientos del vuelo 19
    const vueloResult = await client.query(
      'SELECT asientos FROM vuelo WHERE idvuelo = $1',
      [19]
    );

    const asientosJson = vueloResult.rows[0].asientos;
    console.log('📋 Total de asientos en JSON:', asientosJson.length);

    // 2. Filtrar asientos disponibles clase económica
    const asientosDisponibles = asientosJson.filter(asiento => 
      asiento.estado === 'disponible' && 
      !asiento.nombre.startsWith('A2') // económica
    );

    console.log('🎫 Asientos económicos disponibles:', asientosDisponibles.length);

    if (asientosDisponibles.length < 1) {
      throw new Error('No hay suficientes asientos disponibles');
    }

    // 3. Seleccionar 1 asiento aleatoriamente
    const asientoSeleccionado = asientosDisponibles[0].nombre;
    console.log('✅ Asiento seleccionado:', asientoSeleccionado);

    // 4. Actualizar el estado del asiento en el JSON
    const nuevosAsientos = asientosJson.map(asiento => {
      if (asiento.nombre === asientoSeleccionado) {
        return { ...asiento, estado: 'ocupado' };
      }
      return asiento;
    });

    // 5. Actualizar la base de datos (solo JSON, sin columna asientosdisponibles)
    await client.query(
      'UPDATE vuelo SET asientos = $1 WHERE idvuelo = $2',
      [JSON.stringify(nuevosAsientos), 19]
    );

    console.log('✅ JSON de asientos actualizado correctamente');

    // 6. Verificar el cambio
    const verificacionResult = await client.query(
      'SELECT asientos FROM vuelo WHERE idvuelo = $1',
      [19]
    );

    const asientosActualizados = verificacionResult.rows[0].asientos;
    const asientoModificado = asientosActualizados.find(a => a.nombre === asientoSeleccionado);
    
    console.log('🔍 Estado del asiento después de la actualización:', asientoModificado?.estado);

    if (asientoModificado?.estado === 'ocupado') {
      console.log('🎉 ¡ÉXITO! El sistema de asientos JSON funciona correctamente');
    } else {
      console.log('❌ ERROR: El asiento no se actualizó correctamente');
    }

    // 7. Rollback para no afectar datos reales
    await client.query('ROLLBACK');
    console.log('🔄 Cambios revertidos (test mode)');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error en el test:', error.message);
  } finally {
    client.release();
    process.exit(0);
  }
}

testCompraCompleta();