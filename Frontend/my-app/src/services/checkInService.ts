// Servicio para funciones de check-in
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface Flight {
  id: string;
  flightNumber: string;
  route: string;
  origin: string;
  destination: string;
  date: string;
  departureTime: string;
  arrivalTime?: string;
  duration: string;
  aircraft: string;
  class: string;
  terminal: string;
  gate?: string;
  status: "available" | "not_available" | "completed";
  checkInStatus: "pending" | "available" | "closed" | "completed";
  checkInWindow?: string;
  timeUntilCheckIn?: string;
  codigoReserva?: string;
  codigoCompra?: string;
  viajeros?: any[];
}

export interface CheckInResponse {
  success: boolean;
  data?: any;
  message?: string;
  error?: string;
}

// Buscar reserva o compra por código
export const searchByCode = async (code: string): Promise<CheckInResponse> => {
  try {
    // Intentar buscar primero como código de compra
    let response = await fetch(`${API_BASE_URL}/compras/codigo/${code}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        data: transformCompraToFlight(data.data)
      };
    }

    // Si no se encuentra como compra, buscar como reserva
    response = await fetch(`${API_BASE_URL}/reservas/codigo/${code}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        data: transformReservaToFlight(data)
      };
    }

    // Si no se encuentra en ningún lado
    return {
      success: false,
      message: 'No se encontró ninguna reserva o compra con ese código'
    };

  } catch (error) {
    console.error('Error buscando por código:', error);
    return {
      success: false,
      error: 'Error al buscar el código de reserva/compra'
    };
  }
};

// Buscar reservas/compras por documento
export const searchByDocument = async (document: string): Promise<CheckInResponse> => {
  try {
    console.log(`🔍 Buscando vuelos para documento: ${document}`);
    
    // Buscar compras por documento
    console.log(`📞 Llamando a: ${API_BASE_URL}/compras/documento/${document}`);
    const comprasResponse = await fetch(`${API_BASE_URL}/compras/documento/${document}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log(`📊 Respuesta compras - Status: ${comprasResponse.status}`);
    
    // Buscar reservas por documento
    console.log(`📞 Llamando a: ${API_BASE_URL}/reservas/documento/${document}`);
    const reservasResponse = await fetch(`${API_BASE_URL}/reservas/documento/${document}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log(`📊 Respuesta reservas - Status: ${reservasResponse.status}`);

    const flights: Flight[] = [];

    // Procesar compras
    if (comprasResponse.ok) {
      const comprasData = await comprasResponse.json();
      console.log('📦 Datos de compras recibidos:', comprasData);
      
      if (comprasData.success && comprasData.data && comprasData.data.length > 0) {
        console.log(`✅ ${comprasData.data.length} compras encontradas`);
        comprasData.data.forEach((compra: any) => {
          const flight = transformCompraToFlight(compra);
          console.log('✈️ Vuelo transformado:', flight);
          flights.push(flight);
        });
      } else {
        console.log('⚠️ No se encontraron compras para este documento');
      }
    } else {
      const errorData = await comprasResponse.text();
      console.log('❌ Error en respuesta de compras:', errorData);
    }

    // Procesar reservas
    if (reservasResponse.ok) {
      const reservasData = await reservasResponse.json();
      console.log('📦 Datos de reservas recibidos:', reservasData);
      
      if (reservasData && reservasData.length > 0) {
        console.log(`✅ ${reservasData.length} reservas encontradas`);
        reservasData.forEach((reserva: any) => {
          const flight = transformReservaToFlight(reserva);
          console.log('✈️ Reserva transformada:', flight);
          flights.push(flight);
        });
      } else {
        console.log('⚠️ No se encontraron reservas para este documento');
      }
    } else {
      const errorData = await reservasResponse.text();
      console.log('❌ Error en respuesta de reservas:', errorData);
    }

    console.log(`🎯 Total de vuelos encontrados: ${flights.length}`);

    return {
      success: true,
      data: flights
    };

  } catch (error) {
    console.error('❌ Error buscando por documento:', error);
    return {
      success: false,
      error: 'Error al buscar vuelos por documento'
    };
  }
};

// Obtener vuelos del cliente autenticado
export const getUserFlights = async (clientId: string): Promise<CheckInResponse> => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      return {
        success: false,
        error: 'No hay token de autenticación'
      };
    }

    // Obtener compras del cliente
    const comprasResponse = await fetch(`${API_BASE_URL}/compras/cliente/${clientId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    });

    // Obtener reservas del cliente
    const reservasResponse = await fetch(`${API_BASE_URL}/reservas/cliente/${clientId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    });

    const flights: Flight[] = [];

    // Procesar compras
    if (comprasResponse.ok) {
      const comprasData = await comprasResponse.json();
      if (comprasData.success && comprasData.data.length > 0) {
        comprasData.data.forEach((compra: any) => {
          flights.push(transformCompraToFlight(compra));
        });
      }
    }

    // Procesar reservas
    if (reservasResponse.ok) {
      const reservasData = await reservasResponse.json();
      if (reservasData.length > 0) {
        reservasData.forEach((reserva: any) => {
          flights.push(transformReservaToFlight(reserva));
        });
      }
    }

    // Ordenar por fecha de salida
    flights.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return {
      success: true,
      data: flights
    };

  } catch (error) {
    console.error('Error obteniendo vuelos del usuario:', error);
    return {
      success: false,
      error: 'Error al obtener tus vuelos'
    };
  }
};

// Transformar datos de compra a formato Flight
const transformCompraToFlight = (compra: any): Flight => {
  const fechaSalida = new Date(compra.fechasalida);
  const fechaActual = new Date();
  const horasHastaVuelo = (fechaSalida.getTime() - fechaActual.getTime()) / (1000 * 60 * 60);
  
  // Determinar estado del check-in
  let checkInStatus: Flight['checkInStatus'] = 'pending';
  let checkInWindow = '';
  
  if (horasHastaVuelo <= 24 && horasHastaVuelo > 1) {
    checkInStatus = 'available';
    checkInWindow = 'Check-in disponible';
  } else if (horasHastaVuelo <= 1) {
    checkInStatus = 'closed';
    checkInWindow = 'Check-in cerrado';
  } else {
    checkInStatus = 'pending';
    checkInWindow = `Disponible en ${Math.ceil(horasHastaVuelo - 24)} horas`;
  }

  return {
    id: compra.idcompra.toString(),
    flightNumber: `VV-${compra.idvuelo}`,
    route: `${compra.origen} → ${compra.destino}`,
    origin: compra.origen,
    destination: compra.destino,
    date: fechaSalida.toLocaleDateString('es-CO', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }),
    departureTime: compra.horasalida,
    arrivalTime: compra.horallegada,
    duration: `${Math.floor(compra.duracion / 60)}h ${compra.duracion % 60}m`,
    aircraft: compra.aerolinea || 'Boeing 737',
    class: compra.viajeros?.[0]?.clase === 'primera' ? 'Primera Clase' : 'Económica',
    terminal: 'Terminal 1',
    gate: undefined,
    status: 'available',
    checkInStatus,
    checkInWindow,
    timeUntilCheckIn: `${Math.ceil(horasHastaVuelo)}h`,
    codigoCompra: compra.codigocompra,
    viajeros: compra.viajeros
  };
};

// Transformar datos de reserva a formato Flight
const transformReservaToFlight = (reserva: any): Flight => {
  const fechaSalida = new Date(reserva.fechasalida);
  const fechaActual = new Date();
  const horasHastaVuelo = (fechaSalida.getTime() - fechaActual.getTime()) / (1000 * 60 * 60);
  
  // Las reservas no pueden hacer check-in hasta que se conviertan en compras
  let checkInStatus: Flight['checkInStatus'] = 'closed';
  let checkInWindow = 'Debe completar el pago para hacer check-in';
  
  // Verificar si la reserva está vencida
  if (reserva.estado === 'expirada' || new Date(reserva.fechaexpiracion) < fechaActual) {
    checkInWindow = 'Reserva expirada';
  } else if (reserva.estado === 'pendiente') {
    checkInWindow = 'Pendiente de pago';
  }

  return {
    id: reserva.idreserva.toString(),
    flightNumber: `VV-${reserva.idvuelo}`,
    route: `${reserva.origen} → ${reserva.destino}`,
    origin: reserva.origen,
    destination: reserva.destino,
    date: fechaSalida.toLocaleDateString('es-CO', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }),
    departureTime: reserva.horasalida,
    arrivalTime: reserva.horallegada,
    duration: `${Math.floor(reserva.duracion / 60)}h ${reserva.duracion % 60}m`,
    aircraft: reserva.aerolinea || 'Boeing 737',
    class: reserva.viajeros?.[0]?.clase === 'primera' ? 'Primera Clase' : 'Económica',
    terminal: 'Terminal 1',
    gate: undefined,
    status: reserva.estado === 'pendiente' ? 'not_available' : 'available',
    checkInStatus,
    checkInWindow,
    timeUntilCheckIn: 'No disponible',
    codigoReserva: reserva.codigoreserva,
    viajeros: reserva.viajeros
  };
};

export default {
  searchByCode,
  searchByDocument,
  getUserFlights
};