import * as VueloModel from "../models/vueloModel.js";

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
    
    res.status(201).json({
      ...nuevo,
      asientosStats,
      message: `Vuelo ${tipo} creado exitosamente con ${asientosStats.total} asientos generados automáticamente`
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
    
    const actualizado = await VueloModel.updateVuelo(req.params.id, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado);
    
    if (!actualizado) {
      return res.status(404).json({ message: "Vuelo no encontrado" });
    }
    
    // Obtener estadísticas de asientos actualizadas
    const asientosStats = await VueloModel.getAsientosStats(actualizado.idvuelo);
    
    res.json({
      ...actualizado,
      asientosStats,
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
    
    // Buscar vuelos de ida
    console.log(`🔍 Buscando vuelos de ida: ${origin} → ${destination} (${departureDate})`);
    const outboundFlights = await VueloModel.searchVuelos(origin, destination, departureDate);
    console.log(`✅ Vuelos de ida encontrados: ${outboundFlights.length}`);

    // Buscar vuelos de regreso solo si no es vuelo único y hay fecha de regreso válida
    let returnFlights = [];
    if (!isOneWayFlight && normalizedReturnDate) {
      console.log(`🔍 Buscando vuelos de regreso: ${destination} → ${origin} (${normalizedReturnDate})`);
      returnFlights = await VueloModel.searchVuelos(destination, origin, normalizedReturnDate);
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

    res.json(response);
  } catch (error) {
    console.error("Error en búsqueda de vuelos:", error);
    res.status(500).json({ error: "Error al buscar vuelos", details: error.message });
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
