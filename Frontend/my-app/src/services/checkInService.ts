// Servicio para funciones de check-in
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
    ? 'https://vuelavuela-project.onrender.com/api' 
    : 'http://localhost:4000/api');

export interface Flight {
  id: string;
  uniqueKey?: string; // Key única para React (tipo-id)
  flightNumber: string;
  route: string;
  origin: string;
  destination: string;
  date: string;
  departureTime: string;
  arrivalTime?: string;
  duration: string;
  class: string;
  seat?: string;
  status: "available" | "not_available" | "completed";
  checkInStatus: "pending" | "available" | "closed" | "completed";
  checkInWindow?: string;
  timeUntilCheckIn?: string;
  idcompra?: number; // ID de la compra (solo compras, no reservas)
  idreserva?: number; // ID de la reserva (solo reservas, no compras)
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
    console.log(`🔍 searchByCode: Buscando código ${code}`);
    console.log(`🌐 API Base URL: ${API_BASE_URL}`);
    
    // Intentar buscar primero como código de compra
    console.log(`📞 Intentando buscar como compra: ${API_BASE_URL}/compras/codigo/${code}`);
    let response = await fetch(`${API_BASE_URL}/compras/codigo/${code}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log(`📊 Respuesta compras - Status: ${response.status}, OK: ${response.ok}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('📆 Datos de compra encontrados:', data);
      if (data.success && data.data) {
        const transformedFlight = transformCompraToFlight(data.data);
        console.log('✈️ Vuelo transformado desde compra:', transformedFlight);
        return {
          success: true,
          data: transformedFlight
        };
      } else if (data.success === false) {
        console.log('❌ Búsqueda de compra sin resultados:', data.message);
      }
    } else if (response.status === 404) {
      console.log('🔍 Compra no encontrada (404)');
    } else {
      const errorText = await response.text();
      console.log(`❌ Error en respuesta de compras: ${response.status} - ${errorText}`);
    }

    // Si no se encuentra como compra, buscar como reserva
    console.log(`📞 Intentando buscar como reserva: ${API_BASE_URL}/reservas/codigo/${code}`);
    response = await fetch(`${API_BASE_URL}/reservas/codigo/${code}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log(`📊 Respuesta reservas - Status: ${response.status}, OK: ${response.ok}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('📅 Datos de reserva encontrados:', data);
      if (data.success && data.data) {
        const transformedFlight = transformReservaToFlight(data.data);
        console.log('✈️ Vuelo transformado desde reserva:', transformedFlight);
        return {
          success: true,
          data: transformedFlight
        };
      } else if (data.success === false) {
        console.log('❌ Búsqueda de reserva sin resultados:', data.message);
      }
    } else if (response.status === 404) {
      console.log('🔍 Reserva no encontrada (404)');
    } else {
      const errorText = await response.text();
      console.log(`❌ Error en respuesta de reservas: ${response.status} - ${errorText}`);
    }

    // Si no se encuentra en ningún lado
    console.log('❌ No se encontró el código en compras ni reservas');
    return {
      success: false,
      message: `No se encontró ninguna reserva o compra con el código "${code}". Verifique que el código sea correcto y que corresponda a una compra confirmada.`
    };

  } catch (error) {
    console.error('❌ Error buscando por código:', error);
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
  console.log('🔄 Transformando compra:', compra);
  console.log('  ↳ compra.idcompra:', compra.idcompra, '(tipo:', typeof compra.idcompra, ')');
  console.log('  ↳ compra.idvuelo:', compra.idvuelo, '(tipo:', typeof compra.idvuelo, ')');
  console.log('  ↳ compra.codigocompra:', compra.codigocompra);
  
  // Construir fecha y hora completa del vuelo
  const fechaVuelo = new Date(compra.fechasalida);
  const horaVuelo = compra.horasalida || '00:00';
  
  // Crear fecha completa con hora
  const [horas, minutos] = horaVuelo.split(':').map(Number);
  fechaVuelo.setHours(horas, minutos, 0, 0);
  
  const fechaActual = new Date();
  const horasHastaVuelo = (fechaVuelo.getTime() - fechaActual.getTime()) / (1000 * 60 * 60);
  
  console.log(`📅 Fecha del vuelo: ${fechaVuelo.toLocaleString('es-CO')}`);
  console.log(`🕐 Fecha actual: ${fechaActual.toLocaleString('es-CO')}`);
  console.log(`⏰ Horas hasta el vuelo: ${horasHastaVuelo.toFixed(2)}`);
  
  // Determinar estado del check-in
  let checkInStatus: Flight['checkInStatus'] = 'pending';
  let checkInWindow = '';
  
  if (horasHastaVuelo <= 24 && horasHastaVuelo > 0.5) {
    checkInStatus = 'available';
    checkInWindow = 'Check-in disponible';
  } else if (horasHastaVuelo <= 0.5 && horasHastaVuelo > 0) {
    checkInStatus = 'closed';
    checkInWindow = 'Check-in cerrado - Faltan menos de 30 minutos para el vuelo';
  } else if (horasHastaVuelo <= 0) {
    checkInStatus = 'closed';
    checkInWindow = 'Vuelo ya partió';
  } else {
    checkInStatus = 'pending';
    checkInWindow = `Check-in disponible en ${Math.ceil(horasHastaVuelo - 24)} horas`;
  }
  
  console.log(`🎫 Estado del check-in: ${checkInStatus} - ${checkInWindow}`);

  const transformedFlight: Flight = {
    id: (compra.idvuelo || compra.id || 'unknown').toString(), // Usar idvuelo como ID principal
    flightNumber: compra.codigovuelo || compra.codigoVuelo || compra.numeroVuelo || 'ERROR: Código de vuelo no disponible',
    route: `${compra.origen || 'N/A'} → ${compra.destino || 'N/A'}`,
    origin: compra.origen || 'N/A',
    destination: compra.destino || 'N/A',
    date: fechaVuelo.toLocaleDateString('es-CO', { 
      weekday: 'long',
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }),
    departureTime: compra.horasalida || 'N/A',
    arrivalTime: compra.horallegada,
    duration: compra.duracion ? `${Math.floor(compra.duracion / 60)}h ${compra.duracion % 60}m` : 'N/A',
    class: (compra.viajeros && compra.viajeros[0] && compra.viajeros[0].clase === 'primera') ? 'Primera Clase' : 'Económica',
    status: 'available',
    checkInStatus,
    checkInWindow,
    timeUntilCheckIn: `${Math.ceil(Math.max(0, horasHastaVuelo))}h`,
    idcompra: compra.idcompra, // DEBE existir - viene de la tabla compra
    codigoCompra: compra.codigocompra || compra.codigoCompra,
    viajeros: compra.viajeros || []
  };
  
  console.log('✈️ Vuelo transformado desde compra:');
  console.log('  ↳ transformedFlight.idcompra:', transformedFlight.idcompra);
  console.log('  ↳ transformedFlight.codigoCompra:', transformedFlight.codigoCompra);
  
  // Validar que idcompra existe
  if (!transformedFlight.idcompra) {
    console.error('❌ ERROR: No se pudo obtener idcompra de la compra', compra);
    throw new Error('Datos de compra inválidos: falta idcompra');
  }
  
  return transformedFlight;
};

// Transformar datos de reserva a formato Flight
const transformReservaToFlight = (reserva: any): Flight => {
  console.log('🔄 Transformando reserva:', reserva);
  
  // Construir fecha y hora completa del vuelo
  const fechaVuelo = new Date(reserva.fechasalida);
  const horaVuelo = reserva.horasalida || '00:00';
  
  // Crear fecha completa con hora
  const [horas, minutos] = horaVuelo.split(':').map(Number);
  fechaVuelo.setHours(horas, minutos, 0, 0);
  
  const fechaActual = new Date();
  const horasHastaVuelo = (fechaVuelo.getTime() - fechaActual.getTime()) / (1000 * 60 * 60);
  
  console.log(`📅 Reserva - Fecha del vuelo: ${fechaVuelo.toLocaleString('es-CO')}`);
  console.log(`🕐 Reserva - Fecha actual: ${fechaActual.toLocaleString('es-CO')}`);
  console.log(`⏰ Reserva - Horas hasta el vuelo: ${horasHastaVuelo.toFixed(2)}`);
  
  // Las reservas no pueden hacer check-in hasta que se conviertan en compras
  let checkInStatus: Flight['checkInStatus'] = 'closed';
  let checkInWindow = 'Debe completar el pago para hacer check-in';
  
  // Verificar si la reserva está vencida
  if (reserva.estado === 'expirada' || (reserva.fechaexpiracion && new Date(reserva.fechaexpiracion) < fechaActual)) {
    checkInWindow = 'Reserva expirada';
  } else if (reserva.estado === 'pendiente' || reserva.estado === 'activa') {
    checkInWindow = 'Pendiente de pago - Complete el pago para hacer check-in';
  }

  const transformedFlight: Flight = {
    id: (reserva.idvuelo || reserva.id || 'unknown').toString(), // Usar idvuelo como ID principal
    flightNumber: reserva.codigovuelo || reserva.codigoVuelo || reserva.numeroVuelo || 'ERROR: Código de vuelo no disponible',
    route: `${reserva.origen || 'N/A'} → ${reserva.destino || 'N/A'}`,
    origin: reserva.origen || 'N/A',
    destination: reserva.destino || 'N/A',
    date: fechaVuelo.toLocaleDateString('es-CO', { 
      weekday: 'long',
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }),
    departureTime: reserva.horasalida || 'N/A',
    arrivalTime: reserva.horallegada,
    duration: reserva.duracion ? `${Math.floor(reserva.duracion / 60)}h ${reserva.duracion % 60}m` : 'N/A',
    class: (reserva.viajeros && reserva.viajeros[0] && reserva.viajeros[0].clase === 'primera') ? 'Primera Clase' : 'Económica',
    status: reserva.estado === 'pendiente' || reserva.estado === 'activa' ? 'not_available' : 'available',
    checkInStatus,
    checkInWindow,
    timeUntilCheckIn: 'No disponible',
    idreserva: reserva.idreserva || reserva.id, // Agregar idreserva
    codigoReserva: reserva.codigoreserva || reserva.codigoReserva,
    viajeros: reserva.viajeros || []
  };
  
  console.log('✈️ Vuelo transformado desde reserva:', transformedFlight);
  return transformedFlight;
};

// Interfaces para el sistema de check-in
export interface CheckinData {
  idcompra: number; // Requerido - el check-in solo es para compras
  idcliente: number;
  idvuelo: number;
  asiento: string; // Cambiado de 'numerosilla' a 'asiento'
  documento: string;
  maleta?: boolean; // Indica si compró maleta adicional en equipaje
  datosVuelo: {
    codigoVuelo: string;
    origen: string;
    destino: string;
    fecha: string;
    horaSalida: string;
    nombrePasajero: string;
    clase: string;
    codigoCompra?: string;
    codigoReserva?: string;
  };
}

// Verificar si ya se realizó check-in
export const verificarCheckinRealizado = async (idvuelo: number, idcliente: number): Promise<CheckInResponse> => {
  try {
    const token = localStorage.getItem('vuelavuela_token') || localStorage.getItem('token');
    
    if (!token) {
      console.warn('⚠️ No hay token de autenticación');
      return {
        success: true,
        data: { checkinRealizado: false }
      };
    }

    console.log(`🔍 Verificando check-in: vuelo=${idvuelo}, cliente=${idcliente}`);
    
    const response = await fetch(`${API_BASE_URL}/checkin/verificar/${idvuelo}/${idcliente}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Error al verificar check-in: ${response.status} - ${errorText}`);
      return {
        success: true,
        data: { checkinRealizado: false }
      };
    }

    const result = await response.json();
    console.log('✅ Resultado verificación check-in:', result);
    return result;
  } catch (error) {
    console.error('❌ Error verificando check-in:', error);
    return {
      success: true,
      data: { checkinRealizado: false }
    };
  }
};

// Registrar check-in
export const registrarCheckin = async (datos: CheckinData): Promise<CheckInResponse> => {
  try {
    const token = localStorage.getItem('vuelavuela_token') || localStorage.getItem('token');
    
    const response = await fetch(`${API_BASE_URL}/checkin/registrar`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(datos)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error al registrar check-in');
    }

    return await response.json();
  } catch (error: any) {
    console.error('Error registrando check-in:', error);
    return {
      success: false,
      error: error.message || 'Error al registrar el check-in'
    };
  }
};

// Obtener historial de check-ins
export const obtenerCheckinsCliente = async (idcliente: number): Promise<CheckInResponse> => {
  try {
    const token = localStorage.getItem('vuelavuela_token') || localStorage.getItem('token');
    
    const response = await fetch(`${API_BASE_URL}/checkin/cliente/${idcliente}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Error al obtener check-ins');
    }

    return await response.json();
  } catch (error) {
    console.error('Error obteniendo check-ins:', error);
    return {
      success: false,
      error: 'Error al obtener el historial de check-ins'
    };
  }
};

export default {
  searchByCode,
  searchByDocument,
  getUserFlights,
  verificarCheckinRealizado,
  registrarCheckin,
  obtenerCheckinsCliente
};