import * as VueloModel from "../models/vueloModel.js";
import pool from "../database.js";
import { getPoolStats, generatePoolReport } from "../utils/connectionMonitor.js";

// Importar función de filtro de tiempo del modelo
const { getTimeFilterSQL } = VueloModel;

// Función helper para crear noticia de vuelo nuevo
const crearNoticiaVueloNuevo = async (vuelo) => {
  try {
    console.log('📰 Creando noticia para nuevo vuelo:', vuelo.codigovuelo);
    
    // La noticia se guarda en una tabla temporal en memoria para todos los usuarios
    // Se mostrará en el carrusel de la página principal
    const noticia = {
      tipo: 'Información',
      titulo: `Nuevo Vuelo Disponible: ${vuelo.origen} → ${vuelo.destino}`,
      descripcion: `Ya puedes reservar tu viaje a ${vuelo.destino}. ¡No te pierdas esta oportunidad de volar con nosotros!`,
      ubicacion: `${vuelo.origen} → ${vuelo.destino}`,
      codigoVuelo: vuelo.codigovuelo,
      fecha: new Date().toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' }),
      precio: vuelo.costo,
      fechaSalida: vuelo.fechasalida,
      horaSalida: vuelo.horasalida,
      tipo_vuelo: vuelo.tipo,
      color: '#0ea5e9',
      bgColor: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
      imageStyle: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
      icon: '✈️',
      prioridad: 1,
      created_at: new Date().toISOString()
    };
    
    console.log('✅ Noticia de vuelo nuevo creada exitosamente');
    return noticia;
  } catch (error) {
    console.error('❌ Error creando noticia de vuelo nuevo:', error);
    return null;
  }
};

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
    
    // Crear noticia automática para todos los clientes
    const noticia = await crearNoticiaVueloNuevo(nuevo);
    
    // Mensaje personalizado si se generó un código automáticamente
    let message = `Vuelo ${tipo} creado exitosamente con ${asientosStats.total} asientos generados automáticamente`;
    if (nuevo.codeGenerated) {
      message += `. Nota: El código '${nuevo.originalCode}' ya existía, se generó automáticamente '${nuevo.finalCode}'`;
    }
    
    if (noticia) {
      message += '. Noticia creada para clientes.';
    }
    
    res.status(201).json({
      ...nuevo,
      asientosStats,
      noticia,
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

  // 🧪 DEBUGGING: Log de parámetros recibidos
  console.log('🧪 DEBUGGING - Parámetros recibidos en backend:', {
    origin,
    destination, 
    departureDate,
    returnDate,
    passengers,
    isOneWay,
    queryCompleta: req.query
  });

  // Variable para manejar una sola conexión
  let client = null;

  try {
    // Validar que al menos un parámetro de búsqueda esté presente
    if (!origin && !destination && !departureDate) {
      return res.status(400).json({ 
        error: "Debe proporcionar al menos un parámetro de búsqueda",
        options: ["origin", "destination", "departureDate"]
      });
    }

    // Verificar si es vuelo único
    const isOneWayFlight = isOneWay === 'true';
    
    // Normalizar returnDate - si viene como "undefined" o está vacío, tratarlo como null
    const normalizedReturnDate = returnDate && returnDate !== 'undefined' && returnDate.trim() !== '' ? returnDate : null;

    // Si no es vuelo único, validar returnDate solo si es requerido para vuelos de ida y vuelta completos
    if (!isOneWayFlight && normalizedReturnDate === null && origin && destination) {
      console.log('⚠️ Vuelo de ida y vuelta sin fecha de regreso, se buscará solo ida');
    }

    console.log(`🔍 Tipo de vuelo: ${isOneWayFlight ? 'Solo ida' : 'Ida y vuelta'}`);
    console.log(`🔍 Parámetros de búsqueda:`, { origin, destination, departureDate, normalizedReturnDate });
    
    // ===== OPTIMIZACIÓN: Usar una sola conexión para todas las consultas =====
    console.log('🔗 Obteniendo conexión del pool...');
    client = await pool.connect();
    console.log('✅ Conexión obtenida exitosamente');

    // Construir consulta SQL dinámica basada en parámetros disponibles
    let flightSearchQuery = `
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
       WHERE estado = 'disponible'
       ${getTimeFilterSQL()}`;
    
    const queryParams = [];
    let paramIndex = 1;

    // Agregar condiciones según los parámetros proporcionados
    if (origin) {
      flightSearchQuery += ` AND LOWER(origen) = LOWER($${paramIndex})`;
      queryParams.push(origin);
      paramIndex++;
    }

    if (destination) {
      flightSearchQuery += ` AND LOWER(destino) = LOWER($${paramIndex})`;
      queryParams.push(destination);
      paramIndex++;
    }

    if (departureDate) {
      flightSearchQuery += ` AND fechaSalida = $${paramIndex}`;
      queryParams.push(departureDate);
      paramIndex++;
    }

    flightSearchQuery += ` ORDER BY horaSalida ASC`;

    // Buscar vuelos de ida usando la conexión compartida
    console.log(`🔍 Buscando vuelos con parámetros flexibles:`);
    console.log(`   - Origen: ${origin || 'cualquiera'}`);
    console.log(`   - Destino: ${destination || 'cualquiera'}`);  
    console.log(`   - Fecha: ${departureDate || 'cualquiera'}`);
    console.log(`   - Consulta SQL: ${flightSearchQuery}`);
    console.log(`   - Parámetros: [${queryParams.join(', ')}]`);
    
    const outboundResult = await client.query(flightSearchQuery, queryParams);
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
      
      // Debug adicional: Buscar vuelos similares sin filtros estrictos (solo si tenemos origen o destino)
      if (origin || destination) {
        console.log(`🔍 Buscando vuelos similares para debug...`);
        const debugQuery = `
          SELECT idvuelo, codigovuelo, origen, destino, fechasalida, estado 
          FROM Vuelo 
          WHERE (LOWER(origen) LIKE LOWER($1) OR LOWER(destino) LIKE LOWER($1))
          LIMIT 10`;
        
        const searchTerm = origin || destination;
        const debugResult = await client.query(debugQuery, [`%${searchTerm}%`]);
        if (debugResult.rows.length > 0) {
          console.log(`📋 Vuelos similares encontrados:`);
          debugResult.rows.forEach((vuelo, index) => {
            console.log(`   ${index + 1}. ${vuelo.codigovuelo}: ${vuelo.origen} → ${vuelo.destino} (${vuelo.fechasalida}) - Estado: ${vuelo.estado}`);
          });
        } else {
          console.log(`❌ No se encontraron vuelos similares`);
        }
      }
    }
    
    const outboundFlights = outboundResult.rows.filter(vuelo => {
      const asientosDisponibles = vuelo.asientos_disponibles_calculados || 0;
      return asientosDisponibles > 0;
    });
    console.log(`✅ Vuelos de ida encontrados (filtro de tiempo aplicado en SQL, solo filtro de asientos): ${outboundFlights.length}`);
    
    // 🧪 DEBUGGING: Mostrar vuelos encontrados con detalles completos
    console.log('🧪 DEBUGGING - Vuelos encontrados después de filtros:', outboundFlights.map(f => ({
      codigo: f.codigovuelo,
      origen: f.origen,
      destino: f.destino,
      fecha: f.fechasalida,
      asientos: f.asientos_disponibles_calculados
    })));

    // Buscar vuelos de regreso usando la MISMA conexión (si es necesario y se tienen los parámetros)
    let returnFlights = [];
    if (!isOneWayFlight && normalizedReturnDate && origin && destination) {
      console.log(`🔍 Buscando vuelos de regreso: ${destination} → ${origin} (${normalizedReturnDate})`);
      
      // Construir consulta para vuelos de regreso
      let returnSearchQuery = `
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
         WHERE estado = 'disponible'
         ${getTimeFilterSQL()}
         AND LOWER(origen) = LOWER($1) 
         AND LOWER(destino) = LOWER($2) 
         AND fechaSalida = $3
         ORDER BY horaSalida ASC`;
      
      const returnResult = await client.query(returnSearchQuery, [destination, origin, normalizedReturnDate]);
      returnFlights = returnResult.rows.filter(vuelo => {
        const asientosDisponibles = vuelo.asientos_disponibles_calculados || 0;
        return asientosDisponibles > 0;
      });
      
      console.log(`✅ Vuelos de regreso encontrados (filtro de tiempo aplicado en SQL): ${returnFlights.length}`);
    } else if (isOneWayFlight) {
      console.log(`ℹ️ Vuelo de solo ida - no se buscan vuelos de regreso`);
    } else {
      console.log(`ℹ️ Búsqueda sin vuelos de regreso - faltan parámetros completos para ida y vuelta`);
    }

    // Formatear respuesta con asientos disponibles calculados y filtros de tiempo aplicados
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
        hasResults: outboundFlights.length > 0,
        searchType: isOneWayFlight ? 'Solo ida' : 'Ida y vuelta',
        searchParameters: {
          hasOrigin: !!origin,
          hasDestination: !!destination, 
          hasDepartureDate: !!departureDate,
          hasReturnDate: !!normalizedReturnDate
        },
        message: `Búsqueda flexible realizada con ${queryParams.length} parámetro(s). Filtrados vuelos que salen en menos de 1 hora.`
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

// Obtener últimos vuelos creados para el carrusel de la página principal
export const getRecentFlights = async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 6;
    
    console.log(`📰 Obteniendo últimos ${limit} vuelos creados para carrusel...`);
    
    const query = `
      SELECT 
        idvuelo, 
        codigovuelo, 
        origen, 
        destino, 
        fechasalida, 
        horasalida,
        fechallegada,
        horallegada,
        duracion,
        costo,
        estado,
        tipo,
        created_at,
        CASE 
          WHEN asientos IS NOT NULL THEN (
            SELECT COUNT(*)::integer 
            FROM json_array_elements(asientos) AS asiento 
            WHERE asiento->>'estado' = 'disponible'
          )
          ELSE 0
        END as asientos_disponibles
      FROM Vuelo 
      WHERE estado = 'disponible'
      AND fechasalida >= CURRENT_DATE
      ORDER BY created_at DESC
      LIMIT $1
    `;
    
    const result = await pool.query(query, [limit]);
    
    // Formatear los vuelos como noticias para el carrusel
    const vuelosFormateados = result.rows.map((vuelo, index) => ({
      id: vuelo.idvuelo,
      type: 'Información',
      date: new Date(vuelo.created_at).toLocaleDateString('es-CO', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }),
      title: `Nuevo Vuelo: ${vuelo.origen} → ${vuelo.destino}`,
      description: `¡Busca ahora tu vuelo ${vuelo.tipo}! ${vuelo.asientos_disponibles} asientos disponibles.`,
      location: `${vuelo.origen} → ${vuelo.destino}`,
      flightCode: vuelo.codigovuelo,
      flightDate: vuelo.fechasalida,
      flightTime: vuelo.horasalida,
      price: vuelo.costo,
      color: '#0ea5e9',
      bgColor: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
      imageStyle: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
      icon: '✈️',
      priority: 1,
      priceButton: 'Buscar Vuelo'
    }));
    
    console.log(`✅ ${vuelosFormateados.length} vuelos formateados para carrusel`);
    
    res.json({
      success: true,
      data: vuelosFormateados
    });
  } catch (error) {
    console.error('❌ Error obteniendo vuelos recientes:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

// Obtener recomendaciones personalizadas basadas en historial de vuelos
export const getRecomendaciones = async (req, res) => {
  try {
    const { idcliente } = req.params;
    
    console.log(`🎯 Generando recomendaciones para cliente: ${idcliente}`);

    // 1. Obtener historial de vuelos del cliente (destinos visitados)
    const historialQuery = `
      SELECT DISTINCT v.destino, v.origen
      FROM compra c
      INNER JOIN vuelo v ON c.idvuelo = v.idvuelo
      WHERE c.idcliente = $1 AND c.estado = 'completada'
    `;
    
    const historialResult = await pool.query(historialQuery, [idcliente]);
    
    // Si no tiene historial, retornar destinos populares por defecto
    if (historialResult.rows.length === 0) {
      console.log('📊 Cliente sin historial - retornando destinos populares');
      
      const popularesQuery = `
        SELECT 
          v.destino,
          MIN(v.costo) as precio_minimo,
          COUNT(*) as popularidad
        FROM vuelo v
        WHERE v.estado = 'disponible'
        AND v.fechasalida >= CURRENT_DATE
        GROUP BY v.destino
        ORDER BY popularidad DESC, precio_minimo ASC
        LIMIT 4
      `;
      
      const popularesResult = await pool.query(popularesQuery);
      
      const recomendaciones = popularesResult.rows.map(row => ({
        destino: row.destino,
        precio: parseFloat(row.precio_minimo),
        tipo: 'popular',
        razon: 'Destino popular'
      }));
      
      return res.json({
        success: true,
        data: recomendaciones
      });
    }

    // 2. Extraer destinos únicos del historial
    const destinosVisitados = [...new Set(historialResult.rows.map(row => row.destino))];
    console.log(`✈️ Destinos visitados: ${destinosVisitados.join(', ')}`);

    // 3. Buscar vuelos más baratos a ciudades ya visitadas
    const vuelosBaratosQuery = `
      SELECT 
        v.destino,
        MIN(v.costo) as precio_minimo
      FROM vuelo v
      WHERE v.destino = ANY($1)
      AND v.estado = 'disponible'
      AND v.fechasalida >= CURRENT_DATE
      GROUP BY v.destino
      ORDER BY precio_minimo ASC
      LIMIT 2
    `;
    
    const vuelosBaratosResult = await pool.query(vuelosBaratosQuery, [destinosVisitados]);

    // 4. Buscar destinos similares o populares que aún no ha visitado
    const destinosInteresQuery = `
      SELECT 
        v.destino,
        MIN(v.costo) as precio_minimo,
        COUNT(c.idcompra) as popularidad
      FROM vuelo v
      LEFT JOIN compra c ON v.idvuelo = c.idvuelo
      WHERE v.destino != ALL($1)
      AND v.estado = 'disponible'
      AND v.fechasalida >= CURRENT_DATE
      GROUP BY v.destino
      ORDER BY popularidad DESC, precio_minimo ASC
      LIMIT 4
    `;
    
    const destinosInteresResult = await pool.query(destinosInteresQuery, [destinosVisitados]);

    // 5. Combinar recomendaciones
    const recomendaciones = [];

    // Agregar vuelos baratos a destinos visitados
    vuelosBaratosResult.rows.forEach(row => {
      recomendaciones.push({
        destino: row.destino,
        precio: parseFloat(row.precio_minimo),
        tipo: 'repetir',
        razon: 'Mejor precio a destino visitado'
      });
    });

    // Agregar destinos de interés
    destinosInteresResult.rows.forEach(row => {
      if (recomendaciones.length < 4) {
        recomendaciones.push({
          destino: row.destino,
          precio: parseFloat(row.precio_minimo),
          tipo: 'nuevo',
          razon: 'Destino recomendado'
        });
      }
    });

    // Si no hay suficientes recomendaciones, completar con populares
    if (recomendaciones.length < 4) {
      const faltantes = 4 - recomendaciones.length;
      const destinosYaRecomendados = recomendaciones.map(r => r.destino);
      
      const complementoQuery = `
        SELECT 
          v.destino,
          MIN(v.costo) as precio_minimo
        FROM vuelo v
        WHERE v.destino != ALL($1)
        AND v.estado = 'disponible'
        AND v.fechasalida >= CURRENT_DATE
        GROUP BY v.destino
        ORDER BY precio_minimo ASC
        LIMIT $2
      `;
      
      const complementoResult = await pool.query(complementoQuery, [destinosYaRecomendados, faltantes]);
      
      complementoResult.rows.forEach(row => {
        recomendaciones.push({
          destino: row.destino,
          precio: parseFloat(row.precio_minimo),
          tipo: 'sugerencia',
          razon: 'Sugerencia'
        });
      });
    }

    console.log(`✅ ${recomendaciones.length} recomendaciones generadas`);
    
    res.json({
      success: true,
      data: recomendaciones
    });

  } catch (error) {
    console.error('❌ Error generando recomendaciones:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
};

