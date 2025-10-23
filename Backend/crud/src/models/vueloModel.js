import pool from "../database.js";
import { generateAsientos, getCapacidadByTipo, countAsientosDisponibles } from "../utils/asientosGenerator.js";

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
  try {
    // Si se cambia el tipo de vuelo, regenerar asientos
    const vueloActual = await getVueloById(id);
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
    
    const result = await pool.query(
      `UPDATE Vuelo 
       SET origen=$1, destino=$2, fechaSalida=$3, horaSalida=$4, fechaLlegada=$5, horaLlegada=$6, duracion=$7, costo=$8, tipo=$9, estado=$10, asientos=$11
       WHERE idVuelo=$12 RETURNING *`,
      [origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosJSON, id]
    );
    
    console.log(`✅ Vuelo ${id} actualizado exitosamente`);
    return result.rows[0];
  } catch (error) {
    console.error('❌ Error actualizando vuelo:', error);
    throw error;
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
       ELSE asientosdisponibles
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
    const asientosDisponibles = vuelo.asientos_disponibles_calculados || vuelo.asientosdisponibles || 0;
    return asientosDisponibles > 0;
  });
  
  return vuelosConAsientos;
};

/**
 * Actualiza el estado de un asiento específico
 */
export const updateAsientoEstado = async (vueloId, nombreAsiento, nuevoEstado) => {
  try {
    const vuelo = await getVueloById(vueloId);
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
    
    const result = await pool.query(
      `UPDATE Vuelo SET asientos = $1 WHERE idVuelo = $2 RETURNING *`,
      [asientosJSON, vueloId]
    );
    
    console.log(`✅ Asiento ${nombreAsiento} actualizado a ${nuevoEstado} en vuelo ${vueloId}`);
    return result.rows[0];
  } catch (error) {
    console.error('❌ Error actualizando asiento:', error);
    throw error;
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
