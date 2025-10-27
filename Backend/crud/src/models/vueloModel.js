import pool from "../database.js";
import { generateAsientos, getCapacidadByTipo, countAsientosDisponibles } from "../utils/asientosGenerator.js";

// ===== FUNCIONES UTILITARIAS PARA MANEJO DE CONEXIONES =====

/**
 * Ejecuta múltiples consultas usando una sola conexión
 * Esto reduce el número de conexiones concurrentes
 */
export const executeMultipleQueriesWithSingleConnection = async (queries) => {
  let client = null;
  try {
    console.log('🔗 Obteniendo conexión del pool para múltiples consultas...');
    client = await pool.connect();
    console.log('✅ Conexión obtenida para batch de consultas');
    
    const results = [];
    for (const { text, params } of queries) {
      const result = await client.query(text, params);
      results.push(result);
    }
    
    console.log(`✅ ${queries.length} consultas ejecutadas exitosamente`);
    return results;
  } catch (error) {
    console.error('❌ Error ejecutando múltiples consultas:', error);
    throw error;
  } finally {
    if (client) {
      console.log('🔄 Liberando conexión del pool...');
      client.release();
      console.log('✅ Conexión liberada exitosamente');
    }
  }
};

/**
 * Versión optimizada de searchVuelos que puede ejecutar múltiples búsquedas
 * usando una sola conexión
 */
export const searchVuelosOptimized = async (searches) => {
  let client = null;
  try {
    console.log('🔗 Obteniendo conexión del pool para búsqueda optimizada...');
    client = await pool.connect();
    console.log('✅ Conexión obtenida para búsquedas de vuelos');
    
    const searchQuery = `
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
       WHERE LOWER(origen) = LOWER($1) 
       AND LOWER(destino) = LOWER($2) 
       AND fechaSalida = $3 
       AND estado = 'disponible'
       ORDER BY horaSalida ASC`;
    
    const results = [];
    for (const { origen, destino, fechaSalida } of searches) {
      console.log(`🔍 Buscando: ${origen} → ${destino} (${fechaSalida})`);
      const result = await client.query(searchQuery, [origen, destino, fechaSalida]);
      
      // Filtrar solo vuelos con asientos disponibles
      const vuelosConAsientos = result.rows.filter(vuelo => {
        const asientosDisponibles = vuelo.asientos_disponibles_calculados || 0;
        return asientosDisponibles > 0;
      });
      
      results.push(vuelosConAsientos);
      console.log(`✅ Encontrados: ${vuelosConAsientos.length} vuelos`);
    }
    
    console.log(`✅ Todas las búsquedas completadas usando una sola conexión`);
    return results;
  } catch (error) {
    console.error('❌ Error en búsqueda optimizada:', error);
    throw error;
  } finally {
    if (client) {
      console.log('🔄 Liberando conexión del pool...');
      client.release();
      console.log('✅ Conexión liberada exitosamente');
    }
  }
};

export const getAllVuelos = async () => {
  const result = await pool.query("SELECT * FROM Vuelo");
  return result.rows;
};

export const getVueloById = async (id) => {
  const result = await pool.query("SELECT * FROM Vuelo WHERE idVuelo=$1", [id]);
  return result.rows[0];
};

export const createVuelo = async (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo) => {
  try {
    // Generar asientos automáticamente según el tipo de vuelo
    const asientosGenerados = generateAsientos(tipo);
    const asientosJSON = JSON.stringify(asientosGenerados);
    
    // Obtener capacidad automáticamente
    const capacidadTotal = getCapacidadByTipo(tipo);
    const asientosDisponibles = countAsientosDisponibles(asientosGenerados);
    
    console.log(`🎯 Creando vuelo ${tipo}:`);
    console.log(`   - Capacidad total: ${capacidadTotal}`);
    console.log(`   - Asientos disponibles: ${asientosDisponibles}`);
    console.log(`   - Asientos generados: ${asientosGenerados.length}`);
    
    const result = await pool.query(
      `INSERT INTO Vuelo (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientos, estado) 
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientosJSON, 'disponible']
    );
    
    console.log(`✅ Vuelo creado exitosamente con ID: ${result.rows[0].idvuelo}`);
    return result.rows[0];
  } catch (error) {
    console.error('❌ Error creando vuelo:', error);
    throw error;
  }
};

export const updateVuelo = async (id, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado) => {
  let client = null;
  try {
    console.log('🔗 Obteniendo conexión del pool para actualización de vuelo...');
    client = await pool.connect();
    console.log('✅ Conexión obtenida para actualización');
    
    // Obtener vuelo actual usando la misma conexión
    const vueloActualResult = await client.query("SELECT * FROM Vuelo WHERE idVuelo=$1", [id]);
    const vueloActual = vueloActualResult.rows[0];
    
    if (!vueloActual) {
      throw new Error('Vuelo no encontrado');
    }
    
    let asientosJSON = vueloActual.asientos;
    
    // Si el tipo de vuelo cambió, regenerar asientos
    if (vueloActual.tipo !== tipo) {
      console.log(`🔄 Tipo de vuelo cambió de ${vueloActual.tipo} a ${tipo}, regenerando asientos...`);
      const asientosGenerados = generateAsientos(tipo);
      asientosJSON = JSON.stringify(asientosGenerados);
    }
    
    // Actualizar vuelo usando la misma conexión
    const result = await client.query(
      `UPDATE Vuelo 
       SET origen=$1, destino=$2, fechaSalida=$3, horaSalida=$4, fechaLlegada=$5, horaLlegada=$6, duracion=$7, costo=$8, tipo=$9, estado=$10, asientos=$11
       WHERE idVuelo=$12 RETURNING *`,
      [origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosJSON, id]
    );
    
    console.log(`✅ Vuelo ${id} actualizado exitosamente usando una sola conexión`);
    return result.rows[0];
  } catch (error) {
    console.error('❌ Error actualizando vuelo:', error);
    throw error;
  } finally {
    if (client) {
      console.log('🔄 Liberando conexión del pool...');
      client.release();
      console.log('✅ Conexión liberada exitosamente');
    }
  }
};

export const updateVueloPartial = async (id, fields) => {
  let client = null;
  try {
    console.log('🔗 Obteniendo conexión del pool para actualización parcial...');
    client = await pool.connect();
    console.log('✅ Conexión obtenida para actualización parcial');
    
    // Obtener vuelo actual usando la misma conexión
    const vueloActualResult = await client.query("SELECT * FROM Vuelo WHERE idVuelo=$1", [id]);
    const vueloActual = vueloActualResult.rows[0];
    
    if (!vueloActual) {
      throw new Error('Vuelo no encontrado');
    }
    
    // Construir consulta dinámicamente solo con los campos proporcionados
    const validFields = ['origen', 'destino', 'fechasalida', 'horasalida', 'fechallegada', 'horallegada', 'duracion', 'costo', 'tipo', 'estado'];
    const fieldsToUpdate = [];
    const values = [];
    let paramCounter = 1;
    
    // Mapear nombres de campos del frontend al backend
    const fieldMapping = {
      'fechaSalida': 'fechasalida',
      'horaSalida': 'horasalida', 
      'fechaLlegada': 'fechallegada',
      'horaLlegada': 'horallegada'
    };
    
    for (const [key, value] of Object.entries(fields)) {
      const dbField = fieldMapping[key] || key.toLowerCase();
      
      if (validFields.includes(dbField) && value !== undefined) {
        fieldsToUpdate.push(`${dbField}=$${paramCounter}`);
        values.push(value);
        paramCounter++;
      }
    }
    
    if (fieldsToUpdate.length === 0) {
      throw new Error('No hay campos válidos para actualizar');
    }
    
    // Agregar el ID al final
    values.push(id);
    
    const query = `UPDATE Vuelo SET ${fieldsToUpdate.join(', ')} WHERE idVuelo=$${paramCounter} RETURNING *`;
    
    console.log('🔄 Consulta de actualización parcial:', query);
    console.log('🔄 Valores:', values);
    
    const result = await client.query(query, values);
    
    console.log(`✅ Vuelo ${id} actualizado parcialmente usando una sola conexión`);
    return result.rows[0];
  } catch (error) {
    console.error('❌ Error actualizando vuelo parcialmente:', error);
    throw error;
  } finally {
    if (client) {
      console.log('🔄 Liberando conexión del pool...');
      client.release();
      console.log('✅ Conexión liberada exitosamente');
    }
  }
};

export const updateVueloSafe = async (id, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado) => {
  let client = null;
  try {
    console.log('🔗 Obteniendo conexión del pool para actualización segura...');
    client = await pool.connect();
    console.log('✅ Conexión obtenida para actualización segura');
    
    // Obtener vuelo actual usando la misma conexión
    const vueloActualResult = await client.query("SELECT * FROM Vuelo WHERE idVuelo=$1", [id]);
    const vueloActual = vueloActualResult.rows[0];
    
    if (!vueloActual) {
      throw new Error('Vuelo no encontrado');
    }
    
    // Estrategia completamente diferente: NO tocar el campo asientos en absoluto
    // Si el tipo cambió, será una operación separada, pero para cambios de precio, no tocar asientos
    
    if (vueloActual.tipo !== tipo) {
      console.log(`🔄 Tipo de vuelo cambió de ${vueloActual.tipo} a ${tipo}, regenerando asientos...`);
      const asientosGenerados = generateAsientos(tipo);
      const asientosJSON = JSON.stringify(asientosGenerados);
      
      // Actualizar TODO incluyendo asientos cuando el tipo cambia
      const result = await client.query(
        `UPDATE Vuelo 
         SET origen=$1, destino=$2, fechaSalida=$3, horaSalida=$4, fechaLlegada=$5, horaLlegada=$6, duracion=$7, costo=$8, tipo=$9, estado=$10, asientos=$11
         WHERE idVuelo=$12 RETURNING *`,
        [origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosJSON, id]
      );
      
      console.log(`✅ Vuelo ${id} actualizado con nuevo tipo y asientos regenerados`);
      return result.rows[0];
    } else {
      console.log(`✅ Tipo de vuelo no cambió (${tipo}), actualizando SIN tocar asientos`);
      
      // Actualizar TODO EXCEPTO asientos cuando el tipo no cambia
      const result = await client.query(
        `UPDATE Vuelo 
         SET origen=$1, destino=$2, fechaSalida=$3, horaSalida=$4, fechaLlegada=$5, horaLlegada=$6, duracion=$7, costo=$8, tipo=$9, estado=$10
         WHERE idVuelo=$11 RETURNING *`,
        [origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, id]
      );
      
      console.log(`✅ Vuelo ${id} actualizado preservando asientos completamente intactos`);
      return result.rows[0];
    }
  } catch (error) {
    console.error('❌ Error actualizando vuelo de forma segura:', error);
    console.error('❌ Stack trace completo:', error.stack);
    throw error;
  } finally {
    if (client) {
      console.log('🔄 Liberando conexión del pool...');
      client.release();
      console.log('✅ Conexión liberada exitosamente');
    }
  }
};

export const deleteVuelo = async (id) => {
  const result = await pool.query("DELETE FROM Vuelo WHERE idVuelo=$1 RETURNING *", [id]);
  return result.rows[0];
};

export const searchVuelos = async (origen, destino, fechaSalida) => {
  const result = await pool.query(
    `SELECT *, 
     CASE 
       WHEN asientos IS NOT NULL THEN (
         SELECT COUNT(*)::integer 
         FROM json_array_elements(asientos) AS asiento 
         WHERE asiento->>'estado' = 'disponible'
       )
       ELSE 0
     END as asientos_disponibles_calculados
     FROM Vuelo 
     WHERE LOWER(origen) = LOWER($1) 
     AND LOWER(destino) = LOWER($2) 
     AND fechaSalida = $3 
     AND estado = 'disponible'
     ORDER BY horaSalida ASC`,
    [origen, destino, fechaSalida]
  );
  
  // Filtrar solo vuelos con asientos disponibles
  const vuelosConAsientos = result.rows.filter(vuelo => {
    const asientosDisponibles = vuelo.asientos_disponibles_calculados || 0;
    return asientosDisponibles > 0;
  });
  
  return vuelosConAsientos;
};

/**
 * Actualiza el estado de un asiento específico
 */
export const updateAsientoEstado = async (vueloId, nombreAsiento, nuevoEstado) => {
  let client = null;
  try {
    console.log('🔗 Obteniendo conexión del pool para actualización de asiento...');
    client = await pool.connect();
    console.log('✅ Conexión obtenida para actualización de asiento');
    
    // Obtener vuelo usando la misma conexión
    const vueloResult = await client.query("SELECT * FROM Vuelo WHERE idVuelo=$1", [vueloId]);
    const vuelo = vueloResult.rows[0];
    
    if (!vuelo) {
      throw new Error('Vuelo no encontrado');
    }
    
    let asientos = [];
    if (vuelo.asientos) {
      asientos = typeof vuelo.asientos === 'string' ? JSON.parse(vuelo.asientos) : vuelo.asientos;
    }
    
    // Actualizar el asiento específico
    const asientosActualizados = asientos.map(asiento => 
      asiento.nombre === nombreAsiento 
        ? { ...asiento, estado: nuevoEstado }
        : asiento
    );
    
    const asientosJSON = JSON.stringify(asientosActualizados);
    
    // Actualizar usando la misma conexión
    const result = await client.query(
      `UPDATE Vuelo SET asientos = $1 WHERE idVuelo = $2 RETURNING *`,
      [asientosJSON, vueloId]
    );
    
    console.log(`✅ Asiento ${nombreAsiento} actualizado a ${nuevoEstado} en vuelo ${vueloId} usando una sola conexión`);
    return result.rows[0];
  } catch (error) {
    console.error('❌ Error actualizando asiento:', error);
    throw error;
  } finally {
    if (client) {
      console.log('🔄 Liberando conexión del pool...');
      client.release();
      console.log('✅ Conexión liberada exitosamente');
    }
  }
};

/**
 * Obtiene los asientos de un vuelo específico
 */
export const getAsientosByVueloId = async (vueloId) => {
  try {
    const vuelo = await getVueloById(vueloId);
    if (!vuelo) {
      throw new Error('Vuelo no encontrado');
    }
    
    if (vuelo.asientos) {
      return typeof vuelo.asientos === 'string' ? JSON.parse(vuelo.asientos) : vuelo.asientos;
    }
    
    return [];
  } catch (error) {
    console.error('❌ Error obteniendo asientos:', error);
    throw error;
  }
};

/**
 * Obtiene estadísticas de asientos de un vuelo
 */
export const getAsientosStats = async (vueloId) => {
  try {
    const asientos = await getAsientosByVueloId(vueloId);
    
    const stats = {
      total: asientos.length,
      disponibles: asientos.filter(a => a.estado === 'disponible').length,
      reservados: asientos.filter(a => a.estado === 'reservado').length,
      ocupados: asientos.filter(a => a.estado === 'ocupado').length
    };
    
    return stats;
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas de asientos:', error);
    throw error;
  }
};
