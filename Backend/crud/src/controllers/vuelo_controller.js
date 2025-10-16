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
  const { codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientosTotales, asientosDisponibles, aerolinea } = req.body;
  try {
    const nuevo = await VueloModel.createVuelo(codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientosTotales, asientosDisponibles, aerolinea);
    res.status(201).json(nuevo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const editVuelo = async (req, res) => {
  const { origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosTotales, asientosDisponibles, aerolinea } = req.body;
  try {
    const actualizado = await VueloModel.updateVuelo(req.params.id, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, estado, asientosTotales, asientosDisponibles, aerolinea);
    if (!actualizado) return res.status(404).json({ message: "Vuelo no encontrado" });
    res.json(actualizado);
  } catch (error) {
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
    // Debug de parámetros recibidos
    console.log('📋 Parámetros recibidos:', {
      origin,
      destination,
      departureDate,
      returnDate,
      passengers,
      isOneWay,
      isOneWayType: typeof isOneWay,
      returnDateType: typeof returnDate
    });

    // Validar parámetros requeridos
    if (!origin || !destination || !departureDate) {
      return res.status(400).json({ 
        error: "Faltan parámetros requeridos",
        required: ["origin", "destination", "departureDate"]
      });
    }

    // Si no es vuelo único, validar returnDate
    const isOneWayFlight = isOneWay === 'true';
    console.log('🔍 Determinando tipo de vuelo:', { isOneWay, isOneWayFlight, returnDate });
    
    // Verificar si returnDate es el string "undefined" o está vacío
    const validReturnDate = returnDate && returnDate !== 'undefined' && returnDate.trim() !== '';
    console.log('📅 Validación de fecha de retorno:', { returnDate, validReturnDate });
    
    if (!isOneWayFlight && !validReturnDate) {
      return res.status(400).json({ 
        error: "returnDate es requerido para vuelos de ida y vuelta",
        required: ["returnDate"]
      });
    }

    // Buscar vuelos de ida
    console.log(`🔍 Buscando vuelos de ida: ${origin} → ${destination} (${departureDate})`);
    const outboundFlights = await VueloModel.searchVuelos(origin, destination, departureDate);
    console.log(`✅ Vuelos de ida encontrados: ${outboundFlights.length}`);

    // Buscar vuelos de regreso solo si no es vuelo único
    let returnFlights = [];
    if (!isOneWayFlight && validReturnDate) {
      console.log(`🔍 Buscando vuelos de regreso: ${destination} → ${origin} (${returnDate})`);
      returnFlights = await VueloModel.searchVuelos(destination, origin, returnDate);
      console.log(`✅ Vuelos de regreso encontrados: ${returnFlights.length}`);
    } else {
      console.log('⏭️ Saltando búsqueda de vuelos de regreso:', { isOneWayFlight, validReturnDate });
    }

    // Formatear respuesta
    const response = {
      searchCriteria: {
        origin,
        destination,
        departureDate,
        returnDate: isOneWayFlight ? null : validReturnDate ? returnDate : null,
        passengers: passengers || "1",
        isOneWay: isOneWayFlight
      },
      outboundFlights: outboundFlights.map(flight => ({
        id: flight.idvuelo.toString(),
        airline: flight.aerolinea,
        flightNumber: flight.codigovuelo,
        origin: flight.origen,
        destination: flight.destino,
        departureTime: flight.horasalida,
        arrivalTime: flight.horallegada,
        duration: flight.duracion,
        price: parseFloat(flight.costo),
        availableSeats: flight.asientosdisponibles,
        class: flight.tipo,
        departureDate: flight.fechasalida,
        arrivalDate: flight.fechallegada,
        costo: parseFloat(flight.costo) // Para compatibilidad con frontend
      })),
      returnFlights: returnFlights.map(flight => ({
        id: flight.idvuelo.toString(),
        airline: flight.aerolinea,
        flightNumber: flight.codigovuelo,
        origin: flight.origen,
        destination: flight.destino,
        departureTime: flight.horasalida,
        arrivalTime: flight.horallegada,
        duration: flight.duracion,
        price: parseFloat(flight.costo),
        availableSeats: flight.asientosdisponibles,
        class: flight.tipo,
        departureDate: flight.fechasalida,
        arrivalDate: flight.fechallegada,
        costo: parseFloat(flight.costo) // Para compatibilidad con frontend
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
