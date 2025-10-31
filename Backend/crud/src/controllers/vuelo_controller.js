import * as VueloModel from "../models/vueloModel.js";
import pool from "../database.js";
import { getPoolStats, generatePoolReport } from "../utils/connectionMonitor.js";

export const getVuelos = async (req, res) => {
  try {
    const vuelos = await VueloModel.getAllVuelos();
    res.json(vuelos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getVuelo = async (req, res) => {
  try {
    const vuelo = await VueloModel.getVueloById(req.params.id);
    if (!vuelo) return res.status(404).json({ message: "Vuelo no encontrado" });
    res.json(vuelo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const addVuelo = async (req, res) => {
  const { codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo } = req.body;
  
  try {
    // Validar datos requeridos
    if (!codigoVuelo || !origen || !destino || !fechaSalida || !horaSalida || !fechaLlegada || !horaLlegada || !duracion || !costo || !tipo) {
      return res.status(400).json({ 
        error: "Faltan campos requeridos",
        required: ["codigoVuelo", "origen", "destino", "fechaSalida", "horaSalida", "fechaLlegada", "horaLlegada", "duracion", "costo", "tipo"]
      });
    }
    
    // Validar tipo de vuelo
    if (tipo !== 'nacional' && tipo !== 'internacional') {
      return res.status(400).json({ 
        error: "Tipo de vuelo inválido. Debe ser 'nacional' o 'internacional'"
      });
    }
    
    console.log(`🛫 Creando nuevo vuelo ${tipo}: ${codigoVuelo} (${origen} → ${destino})`);
    
    const nuevo = await VueloModel.createVuelo(codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo);
    
    // Obtener estadísticas de asientos para respuesta
    const asientosStats = await VueloModel.getAsientosStats(nuevo.idvuelo);
    
    // Mensaje personalizado si se generó un código automáticamente
    let message = `Vuelo ${tipo} creado exitosamente con ${asientosStats.total} asientos generados automáticamente`;
    if (nuevo.codeGenerated) {
      message += `. Nota: El código '${nuevo.originalCode}' ya existía, se generó automáticamente '${nuevo.finalCode}'`;
    }
    
    res.status(201).json({
      ...nuevo,
      asientosStats,
      message
    });
  } catch (error) {
    console.error('❌ Error creando vuelo:', error);
    res.status(500).json({ error: error.message });
  }
};

export const editVuelo = async (req, res) => {
  const { origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado } = req.body;
  
  try {
    // Validar tipo de vuelo si se proporciona
    if (tipo && tipo !== 'nacional' && tipo !== 'internacional') {
      return res.status(400).json({ 
        error: "Tipo de vuelo inválido. Debe ser 'nacional' o 'internacional'"
      });
    }
    
    console.log(`🔄 Actualizando vuelo ID: ${req.params.id}`);
    console.log(`🔄 Método: ${req.method}`);
    console.log(`🔄 Datos recibidos:`, req.body);
    
    // Usar siempre el método de actualización que preserva asientos
    const actualizado = await VueloModel.updateVueloSafe(req.params.id, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado);
    
    if (!actualizado) {
      return res.status(404).json({ message: "Vuelo no encontrado" });
    }
    
    res.json({
      ...actualizado,
      message: "Vuelo actualizado exitosamente"
    });
  } catch (error) {
    console.error('❌ Error actualizando vuelo:', error);
    res.status(500).json({ error: error.message });
  }
};

export const removeVuelo = async (req, res) => {
  try {
    const eliminado = await VueloModel.deleteVuelo(req.params.id);
    if (!eliminado) return res.status(404).json({ message: "Vuelo no encontrado" });
    res.json(eliminado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const searchVuelos = async (req, res) => {
  const { origin, destination, departureDate, returnDate, passengers, isOneWay } = req.query;

  // Variable para manejar una sola conexión
  let client = null;

  try {
    // Validar parámetros requeridos
    if (!origin || !destination || !departureDate) {
      return res.status(400).json({ 
        error: "Faltan parámetros requeridos",
        required: ["origin", "destination", "departureDate"]
      });
    }

    // Verificar si es vuelo único
    const isOneWayFlight = isOneWay === 'true';
    
    // Normalizar returnDate - si viene como "undefined" o está vacío, tratarlo como null
    const normalizedReturnDate = returnDate && returnDate !== 'undefined' && returnDate.trim() !== '' ? returnDate : null;

    // Si no es vuelo único, validar returnDate
    if (!isOneWayFlight && !normalizedReturnDate) {
      return res.status(400).json({ 
        error: "returnDate es requerido para vuelos de ida y vuelta",
        required: ["returnDate"]
      });
    }

    console.log(`🔍 Tipo de vuelo: ${isOneWayFlight ? 'Solo ida' : 'Ida y vuelta'}`);
    
    // ===== OPTIMIZACIÓN: Usar una sola conexión para todas las consultas =====
    console.log('🔗 Obteniendo conexión del pool...');
    client = await pool.connect();
    console.log('✅ Conexión obtenida exitosamente');

    // Consulta SQL optimizada para vuelos con cálculo de asientos disponibles
    const flightSearchQuery = `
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

    // Buscar vuelos de ida usando la conexión compartida
    console.log(`🔍 Buscando vuelos de ida: ${origin} → ${destination} (${departureDate})`);
    console.log(`🔍 Parámetros de búsqueda exactos:`);
    console.log(`   - Origen (LOWER): "${origin.toLowerCase()}"`);
    console.log(`   - Destino (LOWER): "${destination.toLowerCase()}"`);
    console.log(`   - Fecha: "${departureDate}"`);
    console.log(`   - Tipo: isOneWay = ${isOneWayFlight}`);
    
    const outboundResult = await client.query(flightSearchQuery, [origin, destination, departureDate]);
    console.log(`🔍 Vuelos encontrados (antes de filtro asientos): ${outboundResult.rows.length}`);
    
    // Debug: Mostrar todos los vuelos encontrados
    if (outboundResult.rows.length > 0) {
      console.log(`📋 Vuelos encontrados en BD:`);
      outboundResult.rows.forEach((vuelo, index) => {
        console.log(`   ${index + 1}. ID: ${vuelo.idvuelo}, Código: ${vuelo.codigovuelo}`);
        console.log(`      Ruta: ${vuelo.origen} → ${vuelo.destino}`);
        console.log(`      Fecha: ${vuelo.fechasalida}, Hora: ${vuelo.horasalida}`);
        console.log(`      Estado: ${vuelo.estado}`);
        console.log(`      Asientos disponibles: ${vuelo.asientos_disponibles_calculados || 0}`);
      });
    } else {
      console.log(`❌ No se encontraron vuelos en la BD con estos criterios`);
      
      // Debug adicional: Buscar vuelos similares sin filtros estrictos
      console.log(`🔍 Buscando vuelos similares para debug...`);
      const debugQuery = `
        SELECT idvuelo, codigovuelo, origen, destino, fechasalida, estado 
        FROM Vuelo 
        WHERE (LOWER(origen) LIKE LOWER($1) OR LOWER(destino) LIKE LOWER($2))
        LIMIT 10`;
      
      const debugResult = await client.query(debugQuery, [`%${origin}%`, `%${destination}%`]);
      if (debugResult.rows.length > 0) {
        console.log(`📋 Vuelos similares encontrados:`);
        debugResult.rows.forEach((vuelo, index) => {
          console.log(`   ${index + 1}. ${vuelo.codigovuelo}: ${vuelo.origen} → ${vuelo.destino} (${vuelo.fechasalida}) - Estado: ${vuelo.estado}`);
        });
      } else {
        console.log(`❌ No se encontraron vuelos similares`);
      }
    }
    
    const outboundFlights = outboundResult.rows.filter(vuelo => {
      const asientosDisponibles = vuelo.asientos_disponibles_calculados || 0;
      return asientosDisponibles > 0;
    });
    console.log(`✅ Vuelos de ida encontrados (después de filtro asientos): ${outboundFlights.length}`);

    // Buscar vuelos de regreso usando la MISMA conexión (si es necesario)
    let returnFlights = [];
    if (!isOneWayFlight && normalizedReturnDate) {
      console.log(`🔍 Buscando vuelos de regreso: ${destination} → ${origin} (${normalizedReturnDate})`);
      const returnResult = await client.query(flightSearchQuery, [destination, origin, normalizedReturnDate]);
      returnFlights = returnResult.rows.filter(vuelo => {
        const asientosDisponibles = vuelo.asientos_disponibles_calculados || 0;
        return asientosDisponibles > 0;
      });
      console.log(`✅ Vuelos de regreso encontrados: ${returnFlights.length}`);
    } else if (isOneWayFlight) {
      console.log(`ℹ️ Vuelo de solo ida - no se buscan vuelos de regreso`);
    }

    // Formatear respuesta con asientos disponibles calculados
    const response = {
      searchCriteria: {
        origin,
        destination,
        departureDate,
        returnDate: isOneWayFlight ? null : normalizedReturnDate,
        passengers: passengers || "1",
        isOneWay: isOneWayFlight
      },
      outboundFlights: outboundFlights.map(flight => ({
        id: flight.idvuelo.toString(),
        flightNumber: flight.codigovuelo,
        origin: flight.origen,
        destination: flight.destino,
        departureTime: flight.horasalida,
        arrivalTime: flight.horallegada,
        duration: flight.duracion,
        price: parseFloat(flight.costo),
        availableSeats: flight.asientos_disponibles_calculados || 0,
        class: flight.tipo === 'nacional' ? 'Económica' : 'Económica', // Derivado del tipo
        flightClass: flight.tipo === 'nacional' ? 'Económica' : 'Económica', // Para mayor claridad
        departureDate: flight.fechasalida,
        arrivalDate: flight.fechallegada,
        costo: parseFloat(flight.costo), // Para compatibilidad con frontend
        tipo: flight.tipo
      })),
      returnFlights: returnFlights.map(flight => ({
        id: flight.idvuelo.toString(),
        flightNumber: flight.codigovuelo,
        origin: flight.origen,
        destination: flight.destino,
        departureTime: flight.horasalida,
        arrivalTime: flight.horallegada,
        duration: flight.duracion,
        price: parseFloat(flight.costo),
        availableSeats: flight.asientos_disponibles_calculados || 0,
        class: flight.tipo === 'nacional' ? 'Económica' : 'Económica', // Derivado del tipo
        flightClass: flight.tipo === 'nacional' ? 'Económica' : 'Económica', // Para mayor claridad
        departureDate: flight.fechasalida,
        arrivalDate: flight.fechallegada,
        costo: parseFloat(flight.costo), // Para compatibilidad con frontend
        tipo: flight.tipo
      })),
      summary: {
        outboundCount: outboundFlights.length,
        returnCount: returnFlights.length,
        hasResults: isOneWayFlight ? outboundFlights.length > 0 : (outboundFlights.length > 0 && returnFlights.length > 0)
      }
    };

    console.log('✅ Búsqueda completada exitosamente');
    res.json(response);
    
  } catch (error) {
    console.error("❌ Error en búsqueda de vuelos:", error);
    res.status(500).json({ error: "Error al buscar vuelos", details: error.message });
  } finally {
    // ===== CRÍTICO: Liberar la conexión SIEMPRE =====
    if (client) {
      console.log('🔄 Liberando conexión del pool...');
      client.release();
      console.log('✅ Conexión liberada exitosamente');
    }
  }
};

/**
 * Obtener asientos de un vuelo específico
 */
export const getAsientos = async (req, res) => {
  try {
    const { id } = req.params;
    
    const asientos = await VueloModel.getAsientosByVueloId(id);
    const stats = await VueloModel.getAsientosStats(id);
    
    res.json({
      vueloId: id,
      asientos,
      stats,
      message: "Asientos obtenidos exitosamente"
    });
  } catch (error) {
    console.error('❌ Error obteniendo asientos:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Actualizar estado de un asiento
 */
export const updateAsiento = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombreAsiento, estado } = req.body;
    
    if (!nombreAsiento || !estado) {
      return res.status(400).json({
        error: "Faltan parámetros requeridos",
        required: ["nombreAsiento", "estado"]
      });
    }
    
    const estadosValidos = ['disponible', 'reservado', 'ocupado'];
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        error: "Estado inválido",
        validStates: estadosValidos
      });
    }
    
    const vueloActualizado = await VueloModel.updateAsientoEstado(id, nombreAsiento, estado);
    const statsActualizadas = await VueloModel.getAsientosStats(id);
    
    res.json({
      vuelo: vueloActualizado,
      asientoActualizado: { nombre: nombreAsiento, estado },
      stats: statsActualizadas,
      message: `Asiento ${nombreAsiento} actualizado a ${estado}`
    });
  } catch (error) {
    console.error('❌ Error actualizando asiento:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Obtener estadísticas de asientos de un vuelo
 */
export const getAsientosStats = async (req, res) => {
  try {
    const { id } = req.params;
    
    const stats = await VueloModel.getAsientosStats(id);
    
    res.json({
      vueloId: id,
      stats,
      message: "Estadísticas de asientos obtenidas exitosamente"
    });
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * ENDPOINT DE DEBUGGING: Obtener estadísticas del pool de conexiones
 */
export const getConnectionStats = async (req, res) => {
  try {
    console.log('🔍 === ENDPOINT DEBUG: Estadísticas de conexiones ===');
    
    const report = generatePoolReport();
    
    res.json({
      success: true,
      message: "Estadísticas del pool obtenidas exitosamente",
      connectionStats: report,
      recommendations: report.hasLeak ? [
        "Verificar que todas las conexiones se liberan correctamente",
        "Revisar funciones que usan client.release()",
        "Considerar reducir el tiempo de idle timeout"
      ] : [
        "Pool funcionando correctamente",
        "Conexiones se están liberando apropiadamente"
      ]
    });
  } catch (error) {
    console.error('❌ Error obteniendo estadísticas de conexiones:', error);
    res.status(500).json({ 
      success: false,
      error: "Error al obtener estadísticas de conexiones",
      details: error.message 
    });
  }
};

/**
 * ENDPOINT DE DEBUGGING: Listar todos los vuelos en la base de datos
 */
export const debugAllFlights = async (req, res) => {
  let client = null;
  try {
    console.log('🔍 === ENDPOINT DEBUG: Listando todos los vuelos ===');
    
    client = await pool.connect();
    
    const query = `
      SELECT 
        idvuelo, 
        codigovuelo, 
        origen, 
        destino, 
        fechasalida, 
        horasalida,
        estado,
        tipo,
        CASE 
          WHEN asientos IS NOT NULL THEN (
            SELECT COUNT(*)::integer 
            FROM json_array_elements(asientos) AS asiento 
            WHERE asiento->>'estado' = 'disponible'
          )
          ELSE 0
        END as asientos_disponibles
      FROM Vuelo 
      ORDER BY fechasalida DESC`;
    
    const result = await client.query(query);
    
    console.log(`📋 Total de vuelos en BD: ${result.rows.length}`);
    
    res.json({
      success: true,
      message: `Se encontraron ${result.rows.length} vuelos en la base de datos`,
      totalFlights: result.rows.length,
      flights: result.rows.map(flight => ({
        id: flight.idvuelo,
        codigo: flight.codigovuelo,
        ruta: `${flight.origen} → ${flight.destino}`,
        fecha: flight.fechasalida,
        hora: flight.horasalida,
        estado: flight.estado,
        tipo: flight.tipo,
        asientosDisponibles: flight.asientos_disponibles
      }))
    });
    
  } catch (error) {
    console.error('❌ Error obteniendo todos los vuelos:', error);
    res.status(500).json({ 
      success: false,
      error: "Error al obtener lista de vuelos",
      details: error.message 
    });
  } finally {
    if (client) {
      client.release();
    }
  }
};
