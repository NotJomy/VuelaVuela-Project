// Versión simplificada del servicio para testing con fallback
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 
  (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
    ? 'https://vuelavuela-project.onrender.com/api' 
    : 'http://localhost:4000/api');

export interface FlightHistoryItem {
  id: number; // ID de la compra o reserva
  idvuelo: number; // ID del vuelo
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

// Datos de fallback para testing (simulando el vuelo de)
const createFallbackData = (clientId: string): FlightHistoryItem[] => {
  const currentDate = new Date();
  const futureDate = new Date();
  futureDate.setDate(currentDate.getDate() + 30); // 30 días en el futuro

  return [
    {
      id: parseInt(clientId) || 1,
      idvuelo: 99, // ID de vuelo ficticio para fallback
      origen: "Bogotá",
      destino: "Madrid", 
      clase: "Económica",
      fecha: futureDate.toLocaleDateString('es-CO', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }),
      pasajeros: 1,
      precio: 2850000,
      estado: "proximo" as const,
      fechaCompleta: futureDate.toISOString().split('T')[0],
      codigoVuelo: "VV-" + (parseInt(clientId) || 1),
      horaSalida: "23:30",
      horaLlegada: "16:00+1",
      codigoCompra: "COMP" + clientId.padStart(3, '0'),
      tipo: 'compra' as const,
      viajeros: [{
        nombre: "Usuario",
        clase: "economica"
      }]
    }
  ];
};

// Función para probar conectividad
const testBackendConnection = async (): Promise<boolean> => {
  try {
    // Intentar varios endpoints para verificar que el backend esté funcionando
    const endpoints = [
      `${API_BASE_URL}/health`,
      `${API_BASE_URL.replace('/api', '')}/health`, 
      `${API_BASE_URL.replace('/api', '')}/`
    ];
    
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: 'GET',
          signal: AbortSignal.timeout(2000) // 2 segundos timeout por endpoint
        });
        if (response.ok || response.status === 404) { // 404 también indica que el servidor está activo
          console.log('✅ Backend disponible en:', endpoint);
          return true;
        }
      } catch (e) {
        console.log('❌ Falló endpoint:', endpoint, e instanceof Error ? e.message : String(e));
      }
    }
    return false;
  } catch {
    return false;
  }
};

// Obtener historial completo de vuelos del usuario
export const getUserFlightHistory = async (clientId: string): Promise<FlightHistoryResponse> => {
  console.log('🔍 Iniciando búsqueda de historial para cliente:', clientId);
  
  try {
    console.log('🔗 API Base URL:', API_BASE_URL);
    
    // Primero probar si el backend está disponible
    console.log('⏳ Verificando conectividad con el backend...');
    const backendAvailable = await testBackendConnection();
    console.log('🌐 Backend disponible:', backendAvailable);
    
    if (!backendAvailable) {
      console.log('⚠️ Backend no disponible, usando datos de fallback');
      console.log('💡 Asegúrate de que el backend esté corriendo en el puerto 4000');
      return {
        success: true,
        data: createFallbackData(clientId),
        message: 'Usando datos de demostración (backend no disponible)'
      };
    }

    const token = localStorage.getItem('token');
    if (!token) {
      console.log('❌ No hay token de autenticación');
      return {
        success: false,
        error: 'No hay token de autenticación'
      };
    }

    console.log('📡 Realizando llamadas a las APIs...');
    
    // Crear un controller para timeout global
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    
    try {
      // Obtener compras del cliente
      console.log('📞 Llamando API de compras:', `${API_BASE_URL}/compras/cliente/${clientId}`);
      const comprasResponse = await fetch(`${API_BASE_URL}/compras/cliente/${clientId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        signal: controller.signal
      });

      // Obtener reservas del cliente
      console.log('📞 Llamando API de reservas:', `${API_BASE_URL}/reservas/cliente/${clientId}`);
      const reservasResponse = await fetch(`${API_BASE_URL}/reservas/cliente/${clientId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      console.log('📊 Respuestas recibidas:');
      console.log('- Compras status:', comprasResponse.status, comprasResponse.statusText);
      console.log('- Reservas status:', reservasResponse.status, reservasResponse.statusText);

      const flightHistory: FlightHistoryItem[] = [];

      // Procesar compras
      if (comprasResponse.ok) {
        try {
          const comprasData = await comprasResponse.json();
          console.log('✅ Datos de compras recibidos:', comprasData);
          console.log('📊 Estructura completa de comprasData:', JSON.stringify(comprasData, null, 2));
          
          if (comprasData.success && comprasData.data && comprasData.data.length > 0) {
            console.log(`🛒 Procesando ${comprasData.data.length} compras...`);
            comprasData.data.forEach((compra: any, index: number) => {
              try {
                console.log(`📋 Compra ${index + 1} datos originales:`, compra);
                const historyItem = transformCompraToHistoryItem(compra);
                flightHistory.push(historyItem);
                console.log(`✓ Compra ${index + 1} procesada:`, historyItem);
              } catch (err) {
                console.error(`❌ Error procesando compra ${index + 1}:`, err, compra);
              }
            });
          } else {
            console.log('ℹ️ No hay compras para este cliente o estructura de datos incorrecta');
            console.log('🔍 comprasData.success:', comprasData.success);
            console.log('🔍 comprasData.data:', comprasData.data);
            console.log('🔍 comprasData.data.length:', comprasData.data?.length);
          }
        } catch (err) {
          console.error('❌ Error parseando respuesta de compras:', err);
        }
      } else {
        console.log('❌ Respuesta de compras no OK:', comprasResponse.status, comprasResponse.statusText);
        try {
          const errorText = await comprasResponse.text();
          console.log('❌ Error text:', errorText);
        } catch (e) {
          console.log('❌ No se pudo obtener texto del error');
        }
      }

      // Procesar reservas
      if (reservasResponse.ok) {
        try {
          const reservasData = await reservasResponse.json();
          console.log('✅ Datos de reservas recibidos:', reservasData);
          console.log('📊 Estructura completa de reservasData:', JSON.stringify(reservasData, null, 2));
          
          if (Array.isArray(reservasData) && reservasData.length > 0) {
            console.log(`📋 Procesando ${reservasData.length} reservas...`);
            reservasData.forEach((reserva: any, index: number) => {
              try {
                console.log(`📋 Reserva ${index + 1} datos originales:`, reserva);
                const historyItem = transformReservaToHistoryItem(reserva);
                flightHistory.push(historyItem);
                console.log(`✓ Reserva ${index + 1} procesada:`, historyItem);
              } catch (err) {
                console.error(`❌ Error procesando reserva ${index + 1}:`, err, reserva);
              }
            });
          } else {
            console.log('ℹ️ No hay reservas para este cliente o estructura de datos incorrecta');
            console.log('🔍 Es array:', Array.isArray(reservasData));
            console.log('🔍 Longitud:', reservasData?.length);
          }
        } catch (err) {
          console.error('❌ Error parseando respuesta de reservas:', err);
        }
      } else {
        console.log('❌ Respuesta de reservas no OK:', reservasResponse.status, reservasResponse.statusText);
        try {
          const errorText = await reservasResponse.text();
          console.log('❌ Error text:', errorText);
        } catch (e) {
          console.log('❌ No se pudo obtener texto del error');
        }
      }

      // Si no hay datos y las APIs respondieron OK, mostrar mensaje apropiado
      if (flightHistory.length === 0 && comprasResponse.ok && reservasResponse.ok) {
        console.log('ℹ️ No se encontraron vuelos para este cliente');
      }

      // Ordenar por fecha de salida (más recientes primero)
      flightHistory.sort((a, b) => new Date(b.fechaCompleta).getTime() - new Date(a.fechaCompleta).getTime());

      console.log(`🎯 Historial completo procesado: ${flightHistory.length} vuelos`);

      return {
        success: true,
        data: flightHistory
      };

    } catch (fetchError) {
      clearTimeout(timeoutId);
      throw fetchError;
    }

  } catch (error) {
    console.error('💥 Error obteniendo historial de vuelos:', error);
    
    let errorMessage = 'Error al obtener el historial de vuelos';
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        console.log('⏰ Timeout detectado, usando datos de fallback');
        return {
          success: true,
          data: createFallbackData(clientId),
          message: 'Usando datos de demostración (timeout de conexión)'
        };
      } else {
        errorMessage = 'Error: ' + error.message;
      }
    }
    
    console.log('🔄 Usando datos de fallback debido a error');
    return {
      success: true,
      data: createFallbackData(clientId),
      message: 'Usando datos de demostración (error de conexión)'
    };
  }
};

// Helper para formatear fecha sin conversión de zona horaria
const formatDateWithoutTimezone = (dateString: string): string => {
  // dateString debe estar en formato YYYY-MM-DD
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day); // Mes es 0-indexed en JavaScript
  
  return date.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Transformar compra a FlightHistoryItem
const transformCompraToHistoryItem = (compra: any): FlightHistoryItem => {
  console.log('🔄 Transformando compra:', compra);
  
  // Combinar fecha y hora para obtener el momento exacto de salida
  const fechaCompleta = compra.fechasalida.split('T')[0]; // Obtener solo la fecha YYYY-MM-DD
  const horaSalida = compra.horasalida || '00:00:00';
  
  // Normalizar la hora para que sea HH:MM
  let horaNormalizada = horaSalida;
  if (horaSalida.length === 8 && horaSalida.includes(':')) {
    // Si viene como HH:MM:SS, tomar solo HH:MM
    horaNormalizada = horaSalida.substring(0, 5);
  }
  
  // Crear fecha completa con hora en zona horaria de Colombia
  const fechaHoraSalidaStr = `${fechaCompleta}T${horaNormalizada}:00-05:00`;
  const fechaSalida = new Date(fechaHoraSalidaStr);
  const fechaActual = new Date();
  
  console.log('📅 Fecha salida completa:', fechaSalida.toISOString());
  console.log('⏰ Fecha actual:', fechaActual.toISOString());
  
  let estado: "proximo" | "completado" | "cancelado" = "proximo";
  if (fechaSalida < fechaActual) {
    estado = "completado";
  }

  // Manejar el estado de la compra
  if (compra.estado === 'cancelada') {
    estado = "cancelado";
  }

  // Obtener información de pasajeros
  const pasajeros = compra.viajeros && compra.viajeros.length > 0 ? compra.viajeros.length : 1;
  
  // El precio viene directamente de totalpagado en la compra
  // Asegurar que siempre sea un número válido
  let precioTotal = 0;
  
  // Intentar obtener el precio de múltiples fuentes
  if (typeof compra.totalpagado === 'number' && !isNaN(compra.totalpagado)) {
    precioTotal = compra.totalpagado;
  } else if (typeof compra.precio === 'number' && !isNaN(compra.precio)) {
    precioTotal = compra.precio;
  } else if (typeof compra.costo === 'number' && !isNaN(compra.costo)) {
    precioTotal = compra.costo;
  } else {
    // Intentar parsear como número si viene como string
    const totalParsed = parseFloat(compra.totalpagado || compra.precio || compra.costo || '0');
    precioTotal = !isNaN(totalParsed) ? totalParsed : 0;
  }
  
  console.log('💰 Precio calculado para compra:', precioTotal, '(fuente: totalpagado:', compra.totalpagado, ', precio:', compra.precio, ', costo:', compra.costo, ')');

  // Determinar clase basándose en viajeros si existen
  let claseVuelo = 'Económica';
  if (compra.viajeros && compra.viajeros.length > 0) {
    claseVuelo = compra.viajeros[0].clase === 'primera' ? 'Primera Clase' : 'Económica';
  }

  console.log('🎫 Información de viajeros:', compra.viajeros);
  console.log('💺 Asiento del primer viajero:', compra.viajeros?.[0]?.numerosilla || compra.viajeros?.[0]?.asiento);

  return {
    id: compra.idcompra,
    idvuelo: compra.idvuelo,
    origen: compra.origen,
    destino: compra.destino,
    clase: claseVuelo,
    fecha: formatDateWithoutTimezone(fechaCompleta),
    pasajeros: pasajeros,
    precio: precioTotal,
    estado: estado,
    fechaCompleta: compra.fechasalida.split('T')[0],
    codigoVuelo: compra.codigovuelo || compra.codigoVuelo || compra.numeroVuelo || 'ERROR: Código no disponible',
    horaSalida: compra.horasalida || '00:00',
    horaLlegada: compra.horallegada || '00:00',
    codigoCompra: compra.codigocompra,
    tipo: 'compra',
    viajeros: compra.viajeros
  };
};

// Transformar reserva a FlightHistoryItem
const transformReservaToHistoryItem = (reserva: any): FlightHistoryItem => {
  // Combinar fecha y hora para obtener el momento exacto de salida
  const fechaCompleta = reserva.fechasalida.split('T')[0]; // Obtener solo la fecha YYYY-MM-DD
  const horaSalida = reserva.horasalida || '00:00:00';
  
  // Normalizar la hora para que sea HH:MM
  let horaNormalizada = horaSalida;
  if (horaSalida.length === 8 && horaSalida.includes(':')) {
    // Si viene como HH:MM:SS, tomar solo HH:MM
    horaNormalizada = horaSalida.substring(0, 5);
  }
  
  // Crear fechas completas con hora en zona horaria de Colombia
  const fechaHoraSalidaStr = `${fechaCompleta}T${horaNormalizada}:00-05:00`;
  const fechaSalida = new Date(fechaHoraSalidaStr);
  const fechaActual = new Date();
  const fechaExpiracion = new Date(reserva.fechaexpiracion);
  
  console.log('📅 Reserva - Fecha salida completa:', fechaSalida.toISOString());
  console.log('⏰ Reserva - Fecha actual:', fechaActual.toISOString());
  
  let estado: "proximo" | "completado" | "cancelado" = "proximo";
  
  if (reserva.estado === 'expirada' || fechaExpiracion < fechaActual) {
    estado = "cancelado";
  } else if (fechaSalida < fechaActual) {
    estado = "completado";
  }

  const pasajeros = reserva.viajeros && reserva.viajeros.length > 0 ? reserva.viajeros.length : 1;
  
  // Calcular precio total de manera robusta
  let precioTotal = 0;
  
  if (typeof reserva.totalreserva === 'number' && !isNaN(reserva.totalreserva)) {
    precioTotal = reserva.totalreserva;
  } else if (typeof reserva.preciototal === 'number' && !isNaN(reserva.preciototal)) {
    precioTotal = reserva.preciototal;
  } else if (reserva.viajeros && Array.isArray(reserva.viajeros)) {
    precioTotal = reserva.viajeros.reduce((sum: number, v: any) => {
      const precio = parseFloat(v.precio || 0);
      return sum + (!isNaN(precio) ? precio : 0);
    }, 0);
  } else {
    // Intentar parsear como número si viene como string
    const totalParsed = parseFloat(reserva.totalreserva || reserva.preciototal || '0');
    precioTotal = !isNaN(totalParsed) ? totalParsed : 0;
  }
  
  console.log('💰 Precio calculado para reserva:', precioTotal, '(fuente: totalreserva:', reserva.totalreserva, ', preciototal:', reserva.preciototal, ')');

  return {
    id: reserva.idreserva,
    idvuelo: reserva.idvuelo,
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
    fechaCompleta: reserva.fechasalida.split('T')[0],
    codigoVuelo: reserva.codigovuelo || reserva.codigoVuelo || reserva.numeroVuelo || 'ERROR: Código no disponible',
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