// Servicio para el historial de vuelos
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export interface FlightHistoryItem {
  id: number;
  origen: string;
  destino: string;
  clase: string;
  fecha: string;
  pasajeros: number;
  precio: number;
  estado: "proximo" | "completado" | "cancelado";
  fechaCompleta: string;
  codigoVuelo: string;
  horaSalida: string;
  horaLlegada: string;
  codigoReserva?: string;
  codigoCompra?: string;
  tipo: 'compra' | 'reserva';
  viajeros?: any[];
}

export interface FlightHistoryResponse {
  success: boolean;
  data?: FlightHistoryItem[];
  message?: string;
  error?: string;
}

// Obtener historial completo de vuelos del usuario
export const getUserFlightHistory = async (clientId: string): Promise<FlightHistoryResponse> => {
  console.log('🔍 Iniciando búsqueda de historial para cliente:', clientId);
  
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('❌ No hay token de autenticación');
      return {
        success: false,
        error: 'No hay token de autenticación'
      };
    }

    console.log('📡 Realizando llamadas a las APIs...');
    
    // Obtener compras del cliente con timeout
    console.log('📞 Llamando API de compras:', `${API_BASE_URL}/api/compras/cliente/${clientId}`);
    const comprasController = new AbortController();
    const comprasTimeout = setTimeout(() => comprasController.abort(), 10000); // 10 segundos timeout
    
    const comprasResponse = await fetch(`${API_BASE_URL}/api/compras/cliente/${clientId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      signal: comprasController.signal
    });
    clearTimeout(comprasTimeout);

    // Obtener reservas del cliente con timeout
    console.log('📞 Llamando API de reservas:', `${API_BASE_URL}/api/reservas/cliente/${clientId}`);
    const reservasController = new AbortController();
    const reservasTimeout = setTimeout(() => reservasController.abort(), 10000); // 10 segundos timeout
    
    const reservasResponse = await fetch(`${API_BASE_URL}/api/reservas/cliente/${clientId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      signal: reservasController.signal
    });
    clearTimeout(reservasTimeout);

    console.log('📊 Respuestas recibidas:');
    console.log('- Compras status:', comprasResponse.status, comprasResponse.statusText);
    console.log('- Reservas status:', reservasResponse.status, reservasResponse.statusText);

    const flightHistory: FlightHistoryItem[] = [];

    // Procesar compras
    if (comprasResponse.ok) {
      const comprasData = await comprasResponse.json();
      console.log('✅ Datos de compras recibidos:', comprasData);
      
      if (comprasData.success && comprasData.data && comprasData.data.length > 0) {
        console.log(`🛒 Procesando ${comprasData.data.length} compras...`);
        comprasData.data.forEach((compra: any, index: number) => {
          try {
            const historyItem = transformCompraToHistoryItem(compra);
            flightHistory.push(historyItem);
            console.log(`✓ Compra ${index + 1} procesada:`, historyItem.codigoVuelo);
          } catch (err) {
            console.error(`❌ Error procesando compra ${index + 1}:`, err, compra);
          }
        });
      } else {
        console.log('ℹ️ No hay compras para este cliente');
      }
    } else {
      const errorText = await comprasResponse.text();
      console.log('❌ Error en API de compras:', comprasResponse.status, errorText);
    }

    // Procesar reservas
    if (reservasResponse.ok) {
      const reservasData = await reservasResponse.json();
      console.log('✅ Datos de reservas recibidos:', reservasData);
      
      if (Array.isArray(reservasData) && reservasData.length > 0) {
        console.log(`📋 Procesando ${reservasData.length} reservas...`);
        reservasData.forEach((reserva: any, index: number) => {
          try {
            const historyItem = transformReservaToHistoryItem(reserva);
            flightHistory.push(historyItem);
            console.log(`✓ Reserva ${index + 1} procesada:`, historyItem.codigoVuelo);
          } catch (err) {
            console.error(`❌ Error procesando reserva ${index + 1}:`, err, reserva);
          }
        });
      } else {
        console.log('ℹ️ No hay reservas para este cliente');
      }
    } else {
      const errorText = await reservasResponse.text();
      console.log('❌ Error en API de reservas:', reservasResponse.status, errorText);
    }

    // Ordenar por fecha de salida (más recientes primero)
    flightHistory.sort((a, b) => new Date(b.fechaCompleta).getTime() - new Date(a.fechaCompleta).getTime());

    console.log(`🎯 Historial completo procesado: ${flightHistory.length} vuelos`);
    console.log('📝 Vuelos encontrados:', flightHistory.map(f => f.codigoVuelo));

    return {
      success: true,
      data: flightHistory
    };

  } catch (error) {
    console.error('💥 Error obteniendo historial de vuelos:', error);
    
    let errorMessage = 'Error al obtener el historial de vuelos';
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        errorMessage = 'Timeout: La solicitud tardó demasiado en responder';
      } else {
        errorMessage = 'Error: ' + error.message;
      }
    }
    
    return {
      success: false,
      error: errorMessage
    };
  }
};

// Transformar compra a FlightHistoryItem
const transformCompraToHistoryItem = (compra: any): FlightHistoryItem => {
  const fechaSalida = new Date(compra.fechasalida);
  const fechaActual = new Date();
  
  // Determinar estado del vuelo
  let estado: "proximo" | "completado" | "cancelado" = "proximo";
  if (fechaSalida < fechaActual) {
    estado = "completado";
  }

  // Calcular número de pasajeros
  const pasajeros = compra.viajeros ? compra.viajeros.length : 1;

  // Calcular precio total
  const precioTotal = compra.precio || (compra.viajeros ? 
    compra.viajeros.reduce((sum: number, v: any) => sum + (v.precio || 0), 0) : 0);

  return {
    id: compra.idcompra,
    origen: compra.origen,
    destino: compra.destino,
    clase: compra.viajeros?.[0]?.clase === 'primera' ? 'Primera Clase' : 'Económica',
    fecha: fechaSalida.toLocaleDateString('es-CO', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }),
    pasajeros: pasajeros,
    precio: precioTotal,
    estado: estado,
    fechaCompleta: compra.fechasalida.split('T')[0], // Formato YYYY-MM-DD
    codigoVuelo: compra.codigovuelo || compra.codigoVuelo || 'ERROR: Código no disponible',
    horaSalida: compra.horasalida,
    horaLlegada: compra.horallegada,
    codigoCompra: compra.codigocompra,
    tipo: 'compra',
    viajeros: compra.viajeros
  };
};

// Transformar reserva a FlightHistoryItem
const transformReservaToHistoryItem = (reserva: any): FlightHistoryItem => {
  const fechaSalida = new Date(reserva.fechasalida);
  const fechaActual = new Date();
  const fechaExpiracion = new Date(reserva.fechaexpiracion);
  
  // Determinar estado del vuelo
  let estado: "proximo" | "completado" | "cancelado" = "proximo";
  
  if (reserva.estado === 'expirada' || fechaExpiracion < fechaActual) {
    estado = "cancelado";
  } else if (fechaSalida < fechaActual) {
    estado = "completado";
  }

  // Calcular número de pasajeros
  const pasajeros = reserva.viajeros ? reserva.viajeros.length : 1;

  // Calcular precio total (para reservas puede estar en el campo preciototal o calculado)
  const precioTotal = reserva.preciototal || (reserva.viajeros ? 
    reserva.viajeros.reduce((sum: number, v: any) => sum + (v.precio || 0), 0) : 0);

  return {
    id: reserva.idreserva,
    origen: reserva.origen,
    destino: reserva.destino,
    clase: reserva.viajeros?.[0]?.clase === 'primera' ? 'Primera Clase' : 'Económica',
    fecha: fechaSalida.toLocaleDateString('es-CO', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }),
    pasajeros: pasajeros,
    precio: precioTotal,
    estado: estado,
    fechaCompleta: reserva.fechasalida.split('T')[0], // Formato YYYY-MM-DD
    codigoVuelo: reserva.codigovuelo || reserva.codigoVuelo || 'ERROR: Código no disponible',
    horaSalida: reserva.horasalida,
    horaLlegada: reserva.horallegada,
    codigoReserva: reserva.codigoreserva,
    tipo: 'reserva',
    viajeros: reserva.viajeros
  };
};

export default {
  getUserFlightHistory
};