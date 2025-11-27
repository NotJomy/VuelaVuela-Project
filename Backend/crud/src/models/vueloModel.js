import pool from "../database.js";
import { generateAsientos, getCapacidadByTipo, countAsientosDisponibles } from "../utils/asientosGenerator.js";
import { executeQuery, executeMultipleQueries, executeTransaction } from "../utils/dbUtils.js";

// Las funciones utilitarias de DB ahora están en dbUtils.js

/**
 * Obtiene la condición SQL para filtrar vuelos que salen en al menos 1 hora
 */
export const getTimeFilterSQL = () => {
  return `AND (fechaSalida || ' ' || horaSalida)::timestamp >= NOW() + INTERVAL '1 hour'`;
};

/**
 * Filtro centralizado para excluir vuelos que salen en menos de 1 hora
 * @param {Array} flights - Array de vuelos a filtrar
 * @returns {Array} - Array de vuelos filtrados
 */
export const filterFlightsByTimeMinimum = (flights) => {
  const now = new Date();
  const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000); // 1 hora desde ahora
  
  return flights.filter(vuelo => {
    try {
      // Crear objeto Date completo del vuelo
      const flightDateTime = new Date(`${vuelo.fechasalida}T${vuelo.horasalida}`);
      
      // Verificar si es válida
      if (isNaN(flightDateTime.getTime())) {
        console.warn(`⚠️ Fecha/hora de vuelo inválida: ${vuelo.codigovuelo}`);
        return false;
      }
      
      // El vuelo debe salir al menos 1 hora desde ahora
      const isValidTime = flightDateTime >= oneHourFromNow;
      
      if (!isValidTime) {
        console.log(`🕐 Filtrado vuelo ${vuelo.codigovuelo}: sale en ${Math.round((flightDateTime.getTime() - now.getTime()) / (1000 * 60))} minutos (menos de 60 min)`);
      }
      
      return isValidTime;
    } catch (error) {
      console.error(`❌ Error procesando tiempo de vuelo ${vuelo.codigovuelo}:`, error);
      return false; // Excluir vuelos con errores de procesamiento
    }
  });
};

/**
 * Genera un código de vuelo único
 */
export const generateUniqueFlightCode = async (tipo, origen, destino) => {
  let client = null;
  try {
    client = await pool.connect();
    
    // Generar código base
    const origenCode = origen.substring(0, 3).toUpperCase();
    const destinoCode = destino.substring(0, 3).toUpperCase();
    const tipoPrefix = tipo === 'nacional' ? 'VN' : 'VI'; // VN = Vuelo Nacional, VI = Vuelo Internacional
    
    let attempt = 1;
    let codigoVuelo = '';
    
    while (attempt <= 100) { // Máximo 100 intentos
      // Generar número aleatorio de 3 dígitos
      const randomNum = Math.floor(100 + Math.random() * 900);
      codigoVuelo = `${tipoPrefix}${origenCode}${destinoCode}${randomNum}`;
      
      // Verificar si ya existe
      const existingResult = await client.query(
        "SELECT idvuelo FROM Vuelo WHERE codigovuelo = $1",
        [codigoVuelo]
      );
      
      if (existingResult.rows.length === 0) {
        console.log(`✅ Código único generado: ${codigoVuelo} (intento ${attempt})`);
        return codigoVuelo;
      }
      
      attempt++;
    }
    
    throw new Error('No se pudo generar un código de vuelo único después de 100 intentos');
  } catch (error) {
    console.error('❌ Error generando código único:', error);
    throw error;
  } finally {
    if (client) {
      client.release();
    }
  }
};

/**
 * Versión optimizada de searchVuelos que puede ejecutar múltiples búsquedas
 * usando una sola conexión con filtro de tiempo en SQL
 */
export const searchVuelosOptimized = async (searches) => {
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
     ${getTimeFilterSQL()}
     ORDER BY horaSalida ASC`;
  
  // Preparar consultas para el batch
  const queries = searches.map(({ origen, destino, fechaSalida }) => ({
    text: searchQuery,
    params: [origen, destino, fechaSalida],
    name: `searchVuelos(${origen} → ${destino}, ${fechaSalida})`
  }));
  
  const results = await executeMultipleQueries(queries);
  
  // Procesar resultados para filtrar solo vuelos con asientos disponibles
  // El filtro de tiempo ya se aplicó en SQL
  return results.map(result => {
    const vuelosConAsientos = result.rows.filter(vuelo => {
      const asientosDisponibles = vuelo.asientos_disponibles_calculados || 0;
      return asientosDisponibles > 0;
    });
    
    console.log(`🕐 searchVuelosOptimized: ${result.rows.length} vuelos de DB → ${vuelosConAsientos.length} vuelos con asientos (filtro de tiempo aplicado en SQL)`);
    
    return vuelosConAsientos;
  });
};

export const getAllVuelos = async () => {
  const query = `SELECT *, 
    CASE 
      WHEN asientos IS NOT NULL THEN (
        SELECT COUNT(*)::integer 
        FROM json_array_elements(asientos) AS asiento 
        WHERE asiento->>'estado' = 'disponible'
      )
      ELSE 0
    END as asientos_disponibles_calculados
    FROM Vuelo 
    WHERE estado = 'disponible' 
    ${getTimeFilterSQL()}
    ORDER BY fechaSalida, horaSalida`;
  
  const result = await executeQuery(query, [], 'getAllVuelos');
  console.log(`✅ getAllVuelos: ${result.rows.length} vuelos (filtro de tiempo aplicado en SQL)`);
  return result.rows;
};

export const getVueloById = async (id) => {
  const result = await executeQuery("SELECT * FROM Vuelo WHERE idVuelo=$1", [id], `getVueloById(${id})`);
  return result.rows[0];
};

export const createVuelo = async (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo) => {
  let client = null;
  try {
    console.log('🔗 Obteniendo conexión para createVuelo...');
    client = await pool.connect();
    
    let finalCodigoVuelo = codigoVuelo;
    
    // VERIFICAR SI EL CÓDIGO DE VUELO YA EXISTE
    const existingFlightResult = await client.query(
      "SELECT idvuelo, codigovuelo FROM Vuelo WHERE codigovuelo = $1",
      [codigoVuelo]
    );
    
    if (existingFlightResult.rows.length > 0) {
      console.log(`⚠️ El código '${codigoVuelo}' ya existe, generando uno nuevo...`);
      
      // Liberar la conexión actual para usar la función generateUniqueFlightCode
      client.release();
      client = null;
      
      // Generar un código único
      finalCodigoVuelo = await generateUniqueFlightCode(tipo, origen, destino);
      
      // Obtener nueva conexión
      client = await pool.connect();
      console.log(`✅ Nuevo código generado: ${finalCodigoVuelo}`);
    }
    
    // Generar asientos automáticamente según el tipo de vuelo
    const asientosGenerados = generateAsientos(tipo);
    const asientosJSON = JSON.stringify(asientosGenerados);
    
    // Obtener capacidad automáticamente
    const capacidadTotal = getCapacidadByTipo(tipo);
    const asientosDisponibles = countAsientosDisponibles(asientosGenerados);
    
    console.log(`🎯 Creando vuelo ${tipo}:`);
    console.log(`   - Código: ${finalCodigoVuelo} ${finalCodigoVuelo !== codigoVuelo ? '(auto-generado)' : '(original)'}`);
    console.log(`   - Capacidad total: ${capacidadTotal}`);
    console.log(`   - Asientos disponibles: ${asientosDisponibles}`);
    console.log(`   - Asientos generados: ${asientosGenerados.length}`);
    
    const result = await client.query(
      `INSERT INTO Vuelo (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, precio_original, tipo, asientos, estado) 
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
      [finalCodigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, costo, tipo, asientosJSON, 'disponible']
    );
    
    console.log(`✅ Vuelo creado exitosamente con ID: ${result.rows[0].idvuelo}`);
    return {
      ...result.rows[0],
      originalCode: codigoVuelo,
      finalCode: finalCodigoVuelo,
      codeGenerated: finalCodigoVuelo !== codigoVuelo
    };
  } catch (error) {
    console.error('❌ Error creando vuelo:', error);
    throw error;
  } finally {
    if (client) {
      client.release();
      console.log('✅ Conexión liberada en createVuelo');
    }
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
       SET origen=$1, destino=$2, fechaSalida=$3, horaSalida=$4, fechaLlegada=$5, horaLlegada=$6, duracion=$7, costo=$8, precio_original=$9, tipo=$10, estado=$11, asientos=$12
       WHERE idVuelo=$13 RETURNING *`,
      [origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, costo, tipo, estado, asientosJSON, id]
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
         SET origen=$1, destino=$2, fechaSalida=$3, horaSalida=$4, fechaLlegada=$5, horaLlegada=$6, duracion=$7, costo=$8, precio_original=$9, tipo=$10, estado=$11, asientos=$12
         WHERE idVuelo=$13 RETURNING *`,
        [origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, costo, tipo, estado, asientosJSON, id]
      );
      
      console.log(`✅ Vuelo ${id} actualizado con nuevo tipo y asientos regenerados`);
      return result.rows[0];
    } else {
      console.log(`✅ Tipo de vuelo no cambió (${tipo}), actualizando SIN tocar asientos`);
      
      // Actualizar TODO EXCEPTO asientos cuando el tipo no cambia
      const result = await client.query(
        `UPDATE Vuelo 
         SET origen=$1, destino=$2, fechaSalida=$3, horaSalida=$4, fechaLlegada=$5, horaLlegada=$6, duracion=$7, costo=$8, precio_original=$9, tipo=$10, estado=$11
         WHERE idVuelo=$12 RETURNING *`,
        [origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, costo, tipo, estado, id]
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
  const result = await executeQuery("DELETE FROM Vuelo WHERE idVuelo=$1 RETURNING *", [id], `deleteVuelo(${id})`);
  return result.rows[0];
};

export const searchVuelos = async (origen, destino, fechaSalida) => {
  let client = null;
  try {
    console.log(`🔗 Obteniendo conexión para searchVuelos: ${origen} → ${destino} (${fechaSalida})...`);
    client = await pool.connect();
    
    const result = await client.query(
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
       ${getTimeFilterSQL()}
       ORDER BY horaSalida ASC`,
      [origen, destino, fechaSalida]
    );
    
    // Filtrar solo vuelos con asientos disponibles
    // El filtro de tiempo ya se aplicó en SQL
    const vuelosConAsientos = result.rows.filter(vuelo => {
      const asientosDisponibles = vuelo.asientos_disponibles_calculados || 0;
      return asientosDisponibles > 0;
    });
    
    console.log(`✅ Búsqueda completada: ${result.rows.length} vuelos de DB → ${vuelosConAsientos.length} vuelos finales (filtro de tiempo aplicado en SQL)`);
    return vuelosConAsientos;
  } catch (error) {
    console.error(`❌ Error buscando vuelos ${origen} → ${destino} (${fechaSalida}):`, error);
    throw error;
  } finally {
    if (client) {
      client.release();
      console.log('✅ Conexión liberada en searchVuelos');
    }
  }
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
 * @param {string|number} vueloId - Puede ser el ID numérico o el código de vuelo (ej: "VV9760")
 */
export const getAsientosByVueloId = async (vueloId) => {
  // Determinar si es un ID numérico o un código de vuelo
  const isNumericId = !isNaN(vueloId);
  const query = isNumericId 
    ? "SELECT asientos FROM Vuelo WHERE idVuelo=$1"
    : "SELECT asientos FROM Vuelo WHERE codigoVuelo=$1";
    
  const result = await executeQuery(query, [vueloId], `getAsientosByVueloId(${vueloId})`);
  const vuelo = result.rows[0];
  
  if (!vuelo) {
    throw new Error('Vuelo no encontrado');
  }
  
  let asientos = [];
  if (vuelo.asientos) {
    asientos = typeof vuelo.asientos === 'string' ? JSON.parse(vuelo.asientos) : vuelo.asientos;
  }
  
  return asientos;
};

/**
 * Obtiene estadísticas de asientos de un vuelo usando una sola consulta optimizada
 * @param {string|number} vueloId - Puede ser el ID numérico o el código de vuelo (ej: "VV9760")
 */
export const getAsientosStats = async (vueloId) => {
  let client = null;
  try {
    console.log(`🔗 Obteniendo conexión para getAsientosStats: ${vueloId}...`);
    client = await pool.connect();
    
    // Determinar si es un ID numérico o un código de vuelo
    const isNumericId = !isNaN(vueloId);
    const whereClause = isNumericId ? "WHERE idVuelo=$1" : "WHERE codigoVuelo=$1";
    
    // CORRECCIÓN: Usar una consulta más simple sin CASE anidado problemático
    const result = await client.query(
      `SELECT 
         COALESCE(
           (SELECT COUNT(*)::integer 
            FROM json_array_elements(asientos) AS asiento),
           0
         ) as total,
         COALESCE(
           (SELECT COUNT(*)::integer 
            FROM json_array_elements(asientos) AS asiento 
            WHERE asiento->>'estado' = 'disponible'),
           0
         ) as disponibles,
         COALESCE(
           (SELECT COUNT(*)::integer 
            FROM json_array_elements(asientos) AS asiento 
            WHERE asiento->>'estado' = 'reservado'),
           0
         ) as reservados,
         COALESCE(
           (SELECT COUNT(*)::integer 
            FROM json_array_elements(asientos) AS asiento 
            WHERE asiento->>'estado' = 'ocupado'),
           0
         ) as ocupados
       FROM Vuelo ${whereClause}`,
      [vueloId]
    );
    
    if (!result.rows[0]) {
      throw new Error('Vuelo no encontrado');
    }
    
    const stats = {
      total: result.rows[0].total || 0,
      disponibles: result.rows[0].disponibles || 0,
      reservados: result.rows[0].reservados || 0,
      ocupados: result.rows[0].ocupados || 0
    };
    
    console.log(`✅ Estadísticas obtenidas para vuelo ${vueloId}:`, stats);
    return stats;
  } catch (error) {
    console.error(`❌ Error obteniendo estadísticas de asientos del vuelo ${vueloId}:`, error);
    throw error;
  } finally {
    if (client) {
      client.release();
      console.log(`✅ Conexión liberada en getAsientosStats para vuelo ${vueloId}`);
    }
  }
};
