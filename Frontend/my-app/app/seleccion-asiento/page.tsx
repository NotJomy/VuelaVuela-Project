"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Seat, SeatStatus, SeatType } from '../../src/components/Seat';
import { useAuth } from '../../src/contexts/AuthContext';
import { Header } from '../../src/components';
import { cn } from '../../src/styles/tailwind-components';

interface SeatData {
  nombre: string;
  estado: 'disponible' | 'reservado' | 'ocupado' | 'selected';
  row: number;
  column: string;
  type: SeatType;
}

interface Flight {
  idvuelo: number;
  codigovuelo: string;
  origen: string;
  destino: string;
  fechasalida: string;
  horasalida: string;
  fechallegada: string;
  horallegada: string;
  costo: number;
  tipo: string;
  estado: string;
}

interface AsientoResponse {
  vueloId: string;
  asientos: Array<{
    nombre: string;
    estado: 'disponible' | 'reservado' | 'ocupado';
  }>;
  stats: {
    disponibles: number;
    reservados: number;
    ocupados: number;
    total: number;
  };
}

const COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F'];

const FLIGHT_CONFIG = {
  nacional: {
    totalRows: 28, // Premium: filas 1-7, Económico: filas 8-28 (21 filas × 6 - 1 = 125 asientos)
    premiumRows: 7, // 7 filas × 4 asientos = 28, pero limitado a 25 asientos premium
    premiumSeatsTotal: 25,
    economyRows: 21, // Filas 8-28 para completar 125 asientos económicos
    totalSeats: 150,
    width: 'w-[380px]',
    label: 'Avión Nacional (Airbus A320)'
  },
  internacional: {
    totalRows: 47, // Premium: filas 1-13, Económico: filas 14-47 (34 filas para 200 asientos)
    premiumRows: 13, // 13 filas × 4 asientos = 52, pero limitado a 50 asientos premium
    premiumSeatsTotal: 50,
    economyRows: 34, // Filas 14-47 para completar 200 asientos económicos
    totalSeats: 250,
    width: 'w-[600px]',
    label: 'Avión Internacional (Boeing 787)'
  }
};

const API_BASE_URL = 'https://vuelavuela-project.onrender.com/api';
console.log('🌐 Selección asiento API_BASE_URL:', API_BASE_URL);

// Funciones de mapeo de estados entre español (backend) e inglés (componente)
const mapBackendToFrontend = (backendStatus: string): SeatStatus => {
  switch (backendStatus) {
    case 'disponible': return 'available';
    case 'reservado': return 'reserved';
    case 'ocupado': return 'occupied';
    case 'selected': return 'selected';
    case 'blocked': return 'blocked';
    default: return 'available';
  }
};

const mapFrontendToBackend = (frontendStatus: SeatStatus): string => {
  switch (frontendStatus) {
    case 'available': return 'disponible';
    case 'reserved': return 'reservado';
    case 'occupied': return 'ocupado';
    case 'selected': return 'selected';
    case 'blocked': return 'disponible'; // Los bloqueados son técnicamente disponibles en el backend
    default: return 'disponible';
  }
};

function SeleccionAsientoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, token } = useAuth();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [seats, setSeats] = useState<SeatData[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [currentUserSeat, setCurrentUserSeat] = useState<string | null>(null); // Asiento actual del usuario
  const [checkInFlightData, setCheckInFlightData] = useState<any>(null); // Datos del vuelo del check-in
  const [loading, setLoading] = useState(true);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Obtener parámetros de URL del check-in
  const flightIdParam = searchParams.get('flightId');
  const returnTo = searchParams.get('returnTo');
  
  // Estado para la clase del usuario (se actualiza después del montaje)
  const [userClass, setUserClass] = useState<string>(() => {
    // Inicialización segura que no accede a sessionStorage durante SSR
    if (typeof window === 'undefined') {
      return 'Económica'; // Valor por defecto durante SSR
    }
    return 'Económica'; // Valor inicial, se actualizará en useEffect
  });
  
  // Función para obtener la clase del usuario (completamente segura para SSR/CSR)
  const getUserClass = () => {
    // Verificar que estemos en el cliente y el componente esté montado
    if (typeof window === 'undefined' || !mounted) {
      // Si estamos en el servidor o no está montado, usar valores por defecto basados en rol
      if (user?.rol === 'admin' || user?.rol === 'root') {
        return 'Premium';
      }
      return 'Económica';
    }
    
    // Lógica del cliente (solo después del montaje)
    try {
      const checkInFlightData = sessionStorage.getItem('checkInFlightData');
      if (checkInFlightData && returnTo === 'checkin') {
        const flightData = JSON.parse(checkInFlightData);
        
        // Verificar si hay información de viajeros con clase
        if (flightData.viajeros && flightData.viajeros.length > 0) {
          const firstTravelerClass = flightData.viajeros[0].clase;
          console.log('🎫 Clase del primer viajero desde viajeros:', firstTravelerClass);
          
          if (firstTravelerClass) {
            // Normalizar la clase (puede venir como 'primera', 'premium', 'economica', etc.)
            const normalizedClass = firstTravelerClass.toLowerCase();
            if (normalizedClass === 'primera' || normalizedClass === 'premium') {
              return 'Premium';
            } else if (normalizedClass === 'economica' || normalizedClass === 'economy') {
              return 'Económica';
            }
          }
        }
        
        // Fallback: usar la clase del vuelo si está disponible
        const flightClass = flightData.class || flightData.clase;
        console.log('🎫 Clase del vuelo desde flightData:', flightClass);
        
        if (flightClass) {
          const normalizedClass = flightClass.toLowerCase();
          if (normalizedClass === 'primera' || normalizedClass === 'premium') {
            return 'Premium';
          }
        }
        
        // Si llegamos aquí y no hay información clara, asumir Económica
        return 'Económica';
      }
    } catch (e) {
      console.error('Error parsing check-in flight data:', e);
    }
    
    // Fallback: por defecto económica, pero los admin/root pueden acceder a premium
    if (user?.rol === 'admin' || user?.rol === 'root') {
      return 'Premium'; // Admin y root pueden acceder a cualquier clase
    }
    return 'Económica'; // Por defecto económica para clientes
  };
  
  // Marcar el componente como montado y actualizar la clase del usuario
  useEffect(() => {
    setMounted(true);
    
    // Si viene del check-in, cargar la información del vuelo y asiento actual
    if (returnTo === 'checkin' && typeof window !== 'undefined') {
      try {
        const checkInData = sessionStorage.getItem('checkInFlightData');
        
        if (checkInData) {
          const flightData = JSON.parse(checkInData);
          setCheckInFlightData(flightData);
          
          console.log('🔍 Datos del check-in cargados:', flightData);
          console.log('👥 Viajeros:', flightData.viajeros);
          
          // Determinar el ID correcto del vuelo - PRIORIZAR flightIdParam de la URL
          let vueloId;
          
          if (flightIdParam) {
            vueloId = flightIdParam;
          } else if (flightData.idvuelo) {
            vueloId = flightData.idvuelo;
          } else if (flightData.vueloId) {
            vueloId = flightData.vueloId;
          } else if (flightData.id) {
            vueloId = flightData.id;
          }
          
          // Convertir a número si es string
          if (typeof vueloId === 'string') {
            vueloId = parseInt(vueloId, 10);
          }
          
          // Validar que el ID sea válido
          if (!vueloId || vueloId === 0 || isNaN(vueloId)) {
            setError('No se pudo identificar el vuelo. Por favor, vuelve a iniciar el check-in.');
            setLoading(false);
            return;
          }
          
          // Configurar el vuelo seleccionado desde el check-in
          // IMPORTANTE: Extraer correctamente el tipo de vuelo (puede venir como 'type' o 'tipo')
          let tipoVuelo = flightData.tipo || flightData.type;
          
          // Si no está disponible, intentar inferirlo de otras propiedades
          if (!tipoVuelo) {
            // Intentar obtenerlo del vuelo si viene en los datos
            if (flightData.vuelo) {
              tipoVuelo = flightData.vuelo.tipo || flightData.vuelo.type;
            }
          }
          
          // Valor por defecto: nacional
          tipoVuelo = tipoVuelo || 'nacional';
          
          console.log('✈️ Tipo de vuelo detectado:', tipoVuelo);
          
          const checkInFlight: Flight = {
            idvuelo: vueloId,
            codigovuelo: flightData.flightNumber || flightData.codigo || flightData.codigoVuelo || 'N/A',
            origen: flightData.origin || flightData.origen || 'N/A',
            destino: flightData.destination || flightData.destino || 'N/A',
            fechasalida: flightData.departureDate || flightData.fechaSalida || flightData.fechasalida || 'N/A',
            horasalida: flightData.departureTime || flightData.horaSalida || flightData.horasalida || 'N/A',
            fechallegada: flightData.arrivalDate || flightData.fechaLlegada || flightData.fechallegada || 'N/A',
            horallegada: flightData.arrivalTime || flightData.horaLlegada || flightData.horallegada || 'N/A',
            costo: flightData.cost || flightData.costo || 0,
            tipo: tipoVuelo,
            estado: 'disponible'
          };
          
          setSelectedFlight(checkInFlight);
          setFlights([checkInFlight]); // Solo mostrar el vuelo del check-in
          
          // Si hay información de viajeros, obtener el asiento actual
          if (flightData.viajeros && flightData.viajeros.length > 0) {
            const userSeat = flightData.viajeros[0].numerosilla;
            const userClase = flightData.viajeros[0].clase;
            
            console.log('🪑 Asiento del primer viajero:', userSeat);
            console.log('🎫 Clase del primer viajero:', userClase);
            
            if (userSeat) {
              console.log('🪑 Asiento actual del usuario desde check-in:', userSeat);
              setCurrentUserSeat(userSeat);
            }
            
            // IMPORTANTE: Actualizar la clase del usuario basándose en los datos del viajero
            if (userClase) {
              const normalizedClass = userClase.toLowerCase();
              let detectedClass = 'Económica';
              
              if (normalizedClass === 'primera' || normalizedClass === 'premium') {
                detectedClass = 'Premium';
              }
              
              console.log('✅ Clase detectada del viajero:', detectedClass);
              console.log('🎯 Estableciendo clase final del usuario:', detectedClass);
              setUserClass(detectedClass);
            } else {
              // Si no hay clase en viajeros, intentar obtenerla de getUserClass
              const fallbackClass = getUserClass();
              console.log('⚠️ No hay clase en viajeros, usando fallback:', fallbackClass);
              setUserClass(fallbackClass);
            }
          }
          
          console.log('✈️ Vuelo configurado para check-in:', { 
            vueloId, 
            userSeat: currentUserSeat,
            tipoVuelo: checkInFlight.tipo 
          });
          
          // NO marcar como cargado aquí - esperar a que se carguen los asientos
          // El loading se marcará como false después de que fetchSeats termine
        } else {
          // Si no hay datos de check-in, mostrar error
          setError('No se encontraron datos del check-in. Por favor, vuelve a iniciar el proceso.');
          setLoading(false);
        }
      } catch (e) {
        console.error('Error cargando datos del check-in:', e);
        setError('Error al cargar los datos del check-in.');
        setLoading(false);
      }
    } else {
      // Si no viene del check-in, actualizar la clase normalmente
      setUserClass(getUserClass());
    }
  }, []); // Solo ejecutar una vez al montar
  
  // Manejar el retorno de las páginas de selección (solo en el cliente)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const handleReturnFromSelection = () => {
      // Verificar si volvemos de selección de asiento
      const selectedSeat = sessionStorage.getItem('selectedSeat');
      if (selectedSeat) {
        // Actualizar el estado con el asiento seleccionado
        setSelectedSeat(selectedSeat);
        sessionStorage.removeItem('selectedSeat');
      }

      // Verificar si volvemos de selección de equipaje
      const selectedBaggage = sessionStorage.getItem('selectedBaggage');
      if (selectedBaggage) {
        try {
          const baggage = JSON.parse(selectedBaggage);
          // Aquí podrías manejar el equipaje si fuera necesario
          console.log('Equipaje seleccionado:', baggage);
          sessionStorage.removeItem('selectedBaggage');
        } catch (e) {
          console.error('Error parsing selected baggage:', e);
        }
      }
    };

    handleReturnFromSelection();
  }, []);
  
  // Función para verificar si un asiento está disponible según la clase del usuario
  const canSelectSeat = (seatType: SeatType, seatStatus: string) => {
    // Si el asiento no está disponible, no se puede seleccionar
    if (seatStatus !== 'disponible') {
      return false;
    }
    
    // Si es admin o root, puede seleccionar cualquier asiento
    if (user?.rol === 'admin' || user?.rol === 'root') {
      return true;
    }
    
    // Restricción estricta por clase: cada clase solo puede seleccionar su propio tipo
    if (userClass === 'Premium') {
      return seatType === 'premium'; // Solo asientos premium
    }
    
    if (userClass === 'Económica') {
      return seatType === 'economy'; // Solo asientos económicos
    }
    
    // Por defecto, denegar acceso
    return false;
  };

  // Cargar vuelos disponibles al montar el componente (solo si no viene del check-in)
  useEffect(() => {
    if (returnTo !== 'checkin') {
      fetchFlights();
    }
  }, [returnTo]);

  // Cargar asientos cuando se selecciona un vuelo
  useEffect(() => {
    if (selectedFlight && mounted) {
      // Si viene del check-in, usar el flightId de la URL, sino usar el id del vuelo
      const flightId = returnTo === 'checkin' && flightIdParam ? flightIdParam : selectedFlight.idvuelo.toString();
      fetchSeats(flightId);
    }
  }, [selectedFlight?.idvuelo, mounted]); // Solo cuando cambie el ID del vuelo o se monte

  const fetchFlights = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/vuelos`);
      if (!response.ok) {
        throw new Error('Error al cargar vuelos');
      }
      
      const data = await response.json();
      
      // Filtrar vuelos disponibles
      const availableFlights = data.filter((flight: Flight) => 
        flight.estado === 'disponible'
      );
      
      setFlights(availableFlights);
      
      // Si viene del check-in con un flightId específico, seleccionar ese vuelo
      if (flightIdParam && availableFlights.length > 0) {
        const targetFlight = availableFlights.find((f: Flight) => f.idvuelo.toString() === flightIdParam);
        if (targetFlight) {
          setSelectedFlight(targetFlight);
        } else {
          // Si no se encuentra el vuelo específico, usar el primero
          setSelectedFlight(availableFlights[0]);
        }
      } else if (availableFlights.length > 0) {
        // Si no hay flightId específico, seleccionar el primero por defecto
        setSelectedFlight(availableFlights[0]);
      }
    } catch (error) {
      console.error('Error fetching flights:', error);
      setError('Error al cargar los vuelos. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSeats = async (flightId: string) => {
    try {
      setLoadingSeats(true);
      setError(null);
      
      // PASO 1: Obtener información del vuelo desde el backend para asegurar el tipo correcto
      let flightType = 'nacional'; // Valor por defecto
      
      try {
        const flightResponse = await fetch(`${API_BASE_URL}/vuelos/${flightId}`);
        if (flightResponse.ok) {
          const flightInfo = await flightResponse.json();
          flightType = flightInfo.tipo || 'nacional';
          console.log('✈️ Tipo de vuelo obtenido del backend:', flightType);
          
          // Actualizar selectedFlight si viene del check-in para tener el tipo correcto
          if (returnTo === 'checkin' && selectedFlight) {
            setSelectedFlight({
              ...selectedFlight,
              tipo: flightType
            });
          }
        } else {
          console.warn('⚠️ No se pudo obtener info del vuelo desde backend, usando tipo desde selectedFlight');
          // Fallback: usar el tipo de selectedFlight o flights
          const flight = returnTo === 'checkin' ? selectedFlight : flights.find(f => f.idvuelo.toString() === flightId);
          flightType = flight?.tipo || 'nacional';
        }
      } catch (fetchError) {
        console.error('❌ Error al obtener tipo de vuelo:', fetchError);
        // Fallback: usar el tipo de selectedFlight o flights
        const flight = returnTo === 'checkin' ? selectedFlight : flights.find(f => f.idvuelo.toString() === flightId);
        flightType = flight?.tipo || 'nacional';
      }
      
      // PASO 2: Obtener los asientos
      const response = await fetch(`${API_BASE_URL}/vuelos/${flightId}/asientos`);
      
      if (!response.ok) {
        const errorText = await response.text().catch(() => 'No se pudo leer el error');
        throw new Error(`Error al cargar asientos: ${response.status} - ${errorText}`);
      }
      
      const data: AsientoResponse = await response.json();
      
      // Convertir los asientos del backend al formato del frontend
      const formattedSeats: SeatData[] = [];
      
      // PASO 3: Determinar configuración según el tipo de vuelo obtenido del backend
      const isInternational = flightType.toLowerCase() === 'internacional';
      const config = isInternational ? FLIGHT_CONFIG.internacional : FLIGHT_CONFIG.nacional;
      
      console.log('🛫 Configuración de asientos:', {
        flightId,
        flightType,
        isInternational,
        config: config.label,
        totalSeats: config.totalSeats,
        premiumSeats: config.premiumSeatsTotal
      });
      
      // Generar asientos premium (filas 1 a premiumRows, columnas A, C, D, F)
      let premiumCount = 0;
      for (let row = 1; row <= config.premiumRows && premiumCount < config.premiumSeatsTotal; row++) {
        for (const column of ['A', 'C', 'D', 'F']) {
          if (premiumCount >= config.premiumSeatsTotal) break;
          
          const seatName = `${column}${row}`;
          const backendSeat = data.asientos.find(s => s.nombre === seatName);
          
          formattedSeats.push({
            nombre: seatName,
            estado: backendSeat ? backendSeat.estado : 'disponible',
            row,
            column,
            type: 'premium'
          });
          premiumCount++;
        }
      }
      
      // Generar asientos económicos (resto de filas, todas las columnas)
      const economyStartRow = config.premiumRows + 1;
      const economyTargetSeats = config.totalSeats - config.premiumSeatsTotal;
      let economyCount = 0;
      
      for (let row = economyStartRow; row <= config.totalRows; row++) {
        let seatsInThisRow = 0;
        
        for (const column of COLUMNS) {
          if (economyCount >= economyTargetSeats) break;
          
          // Para aviones nacionales: en la última fila (28) solo poner 5 asientos (omitir F) para llegar exactamente a 125
          if (!isInternational && row === config.totalRows && column === 'F') {
            continue; // Omitir el asiento F en la fila 28 para nacional
          }
          
          // Para vuelos internacionales: ajustar las últimas filas para llegar exactamente a 200
          if (isInternational && economyCount >= economyTargetSeats - 4 && (column === 'E' || column === 'F')) {
            continue; // Omitir E y F en las últimas filas para internacional
          }

          const seatName = `${column}${row}`;
          const backendSeat = data.asientos.find(s => s.nombre === seatName);
          
          formattedSeats.push({
            nombre: seatName,
            estado: backendSeat ? backendSeat.estado : 'disponible',
            row,
            column,
            type: 'economy'
          });
          economyCount++;
          seatsInThisRow++;
        }
        
        // Si no se agregaron asientos en esta fila, detener la generación
        if (seatsInThisRow === 0) {
          break;
        }
      }
      
      // Debug: contar estados
      const estadosCount = {
        disponible: formattedSeats.filter(s => s.estado === 'disponible').length,
        reservado: formattedSeats.filter(s => s.estado === 'reservado').length,
        ocupado: formattedSeats.filter(s => s.estado === 'ocupado').length
      };
      
      setSeats(formattedSeats);
      
      // Si venimos del check-in, marcar como cargado después de configurar asientos
      if (returnTo === 'checkin' && loading) {
        console.log('✅ Asientos cargados exitosamente para check-in');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching seats:', error);
      setError('Error al cargar los asientos. Por favor, intenta de nuevo.');
      // Marcar como no cargando incluso si hay error
      if (returnTo === 'checkin' && loading) {
        setLoading(false);
      }
    } finally {
      setLoadingSeats(false);
    }
  };

  const handleSeatSelect = (row: number, column: string) => {
    const seatId = `${column}${row}`;
    const seat = getSeatByPosition(row, column);
    
    console.log('🎯 handleSeatSelect:', { seatId, currentUserSeat, selectedSeat, seatEstado: seat?.estado });
    
    if (!seat) return;
    
    // Si es el asiento actual del usuario, permitir seleccionarlo siempre
    const isCurrentUserSeat = currentUserSeat && seat.nombre === currentUserSeat;
    
    // Si el asiento ya está seleccionado, deseleccionarlo
    if (selectedSeat === seatId) {
      setSelectedSeat(null);
      console.log('✅ Asiento deseleccionado');
      return;
    }
    
    // Verificar si el usuario puede seleccionar este asiento
    // El asiento actual del usuario siempre se puede seleccionar
    if (!isCurrentUserSeat) {
      // Si el asiento no está disponible (ocupado por otro usuario), no permitir selección
      if (seat.estado === 'ocupado') {
        alert('Este asiento no está disponible.');
        return;
      }
      
      // Si el asiento está reservado por OTRO usuario, no permitir
      if (seat.estado === 'reservado') {
        alert('Este asiento está reservado por otro pasajero.');
        return;
      }
      
      // Verificar restricciones de clase
      if (!canSelectSeat(seat.type, 'disponible')) {
        if (seat.type === 'premium' && userClass === 'Económica') {
          alert('No tienes acceso a asientos de clase Premium. Tu reserva es de clase Económica.');
          return;
        }
        if (seat.type === 'economy' && userClass === 'Premium') {
          alert('No puedes seleccionar asientos de clase Económica. Tu reserva es de clase Premium.');
          return;
        }
      }
    }
    
    // Seleccionar el nuevo asiento (esto automáticamente deselecciona el anterior)
    setSelectedSeat(seatId);
    console.log('✅ Nuevo asiento seleccionado:', seatId);
  };

  const handleFlightChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const flightId = parseInt(event.target.value);
    const flight = flights.find(f => f.idvuelo === flightId);
    if (flight) {
      setSelectedFlight(flight);
      setSelectedSeat(null); // Limpiar selección anterior
    }
  };

  const getSeatByPosition = (row: number, column: string) => {
    return seats.find(seat => seat.row === row && seat.column === column);
  };

  // Función auxiliar para determinar el estado visual de un asiento
  const getSeatDisplayStatus = (seat: SeatData): SeatStatus => {
    const seatId = seat.nombre;
    
    // Si este asiento está actualmente seleccionado, mostrarlo como selected
    if (selectedSeat === seatId) {
      return 'selected';
    }
    
    // Si es el asiento actual del usuario, mostrarlo como reserved (siempre disponible para reselección)
    if (currentUserSeat && seatId === currentUserSeat) {
      console.log('🔵 Mostrando asiento actual como reserved:', seatId);
      return 'reserved';
    }
    
    // Bloquear asientos no accesibles por clase
    if (seat.estado === 'disponible' && !canSelectSeat(seat.type, seat.estado)) {
      return 'blocked';
    }
    
    // Para todos los demás casos, usar el estado del backend
    return mapBackendToFrontend(seat.estado);
  };

  const getStats = (type: SeatType) => {
    const typeSeats = seats.filter(s => s.type === type);
    return {
      available: typeSeats.filter(s => s.estado === 'disponible').length,
      reserved: typeSeats.filter(s => s.estado === 'reservado').length,
      occupied: typeSeats.filter(s => s.estado === 'ocupado').length,
    };
  };

  const premiumStats = getStats('premium');
  const economyStats = getStats('economy');

  const config = selectedFlight?.tipo?.toLowerCase() === 'internacional' 
    ? FLIGHT_CONFIG.internacional 
    : FLIGHT_CONFIG.nacional;

  const handleConfirm = async () => {
    if (selectedSeat && selectedFlight) {
      try {
        // Si viene del check-in, solo guardar la selección y continuar
        if (returnTo === 'checkin') {
          // Guardar la selección del asiento para el check-in
          if (typeof window !== 'undefined') {
            sessionStorage.setItem('selectedSeat', selectedSeat);
            // También guardar información del asiento seleccionado
            const seatInfo = {
              seatNumber: selectedSeat,
              seatType: getSeatByPosition(parseInt(selectedSeat.slice(1)), selectedSeat[0])?.type || 'economy'
            };
            sessionStorage.setItem('checkInSeatInfo', JSON.stringify(seatInfo));
          }
          
          // Mostrar mensaje de confirmación más específico
          const seatChangedMessage = currentUserSeat && currentUserSeat !== selectedSeat 
            ? 'Asiento cambiado de ' + currentUserSeat + ' a ' + selectedSeat
            : 'Asiento ' + selectedSeat + ' confirmado';
          
          alert('¡' + seatChangedMessage + ' para el check-in!');
          
          // Regresar a la URL específica del check-in
          const returnUrl = sessionStorage.getItem('checkInReturnUrl');
          if (returnUrl) {
            window.location.href = returnUrl;
          } else {
            // Usar el flightId correcto del check-in
            const checkInFlightId = flightIdParam || selectedFlight.idvuelo.toString();
            router.push(`/check-in/online/process?flightId=${checkInFlightId}`);
          }
          return; // Salir temprano para el flujo de check-in
        }

        // Para reservas normales (no check-in), verificar autenticación y enviar al backend
        if (!token) {
          alert('Necesitas estar autenticado para reservar asientos. Por favor, inicia sesión.');
          return;
        }

        // Enviar la selección al backend
        const response = await fetch(API_BASE_URL + '/vuelos/' + selectedFlight.idvuelo + '/asientos', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + token, // Agregar token de autenticación
          },
          body: JSON.stringify({
            nombreAsiento: selectedSeat,
            estado: 'reservado'  // Backend espera español
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.error || 'Error ' + response.status + ': ' + response.statusText;
          throw new Error(errorMessage);
        }

        const result = await response.json();
        console.log('Asiento reservado exitosamente:', result);

        // Para reservas normales
        {
          alert('¡Asiento ' + selectedSeat + ' reservado exitosamente!');
          // Recargar los asientos para mostrar el estado actualizado
          fetchSeats(selectedFlight.idvuelo.toString());
          setSelectedSeat(null);
        }
      } catch (error) {
        console.error('Error:', error);
        alert('Error al reservar el asiento. Por favor, intenta de nuevo.');
      }
    }
  };

  if (loading || !mounted) {
    return (
      <div className="min-h-screen bg-gray-200 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-slate-900 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">
            {!mounted ? "Inicializando..." : returnTo === 'checkin' ? "Cargando datos del check-in..." : "Cargando vuelos..."}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-200 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => {
              setError(null);
              fetchFlights();
            }}
            className="bg-slate-900 text-white px-6 py-2 rounded-lg hover:bg-slate-800 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header showCartButton={true} />
      <div className={cn("min-h-screen bg-white pt-20 pb-12")}>
        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 py-8">
        <div className={cn("text-center mb-8")}>
          <h2 className={cn(
            "text-4xl font-bold text-gray-900 mb-3",
            "md:text-5xl"
          )}>Selecciona tu asiento</h2>
          <p className={cn("text-gray-600 text-lg")}>Elige un vuelo y selecciona tu asiento preferido</p>
          
          {/* Selector de vuelos - Solo mostrar si no viene del check-in o hay múltiples vuelos */}
          {(returnTo !== 'checkin' && flights.length > 1) && (
            <div className={cn("mt-6 max-w-2xl mx-auto")}>
              <label htmlFor="flight-selector" className={cn(
                "block text-sm font-semibold text-gray-700 mb-2"
              )}>
                Selecciona un vuelo:
              </label>
              <select
                id="flight-selector"
                value={selectedFlight?.idvuelo || ''}
                onChange={handleFlightChange}
                className={cn(
                  "w-full px-4 py-3 border border-gray-300 rounded-xl",
                  "focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                  "bg-white text-gray-900 font-medium transition-all"
                )}
              >
                {flights.map(flight => (
                  <option key={flight.idvuelo} value={flight.idvuelo}>
                    {flight.codigovuelo} - {flight.origen} → {flight.destino} - {flight.fechasalida} {flight.horasalida} - ${flight.costo.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>
          )}
            
            {selectedFlight && (
              <div className={cn(
                "mt-4 p-5 bg-blue-50 rounded-2xl border-2 border-blue-200",
                "shadow-sm"
              )}>
                <h3 className={cn("font-bold text-blue-900 text-lg mb-3")}>
                  {returnTo === 'checkin' ? 'Vuelo de tu check-in:' : 'Detalles del vuelo seleccionado:'}
                </h3>
                <div className={cn("grid grid-cols-2 gap-4 mt-2 text-sm")}>
                  <div key="codigo"><strong>Código:</strong> {selectedFlight.codigovuelo}</div>
                  <div key="ruta"><strong>Ruta:</strong> {selectedFlight.origen} → {selectedFlight.destino}</div>
                  <div key="salida"><strong>Salida:</strong> {selectedFlight.fechasalida} a las {selectedFlight.horasalida}</div>
                  <div key="llegada"><strong>Llegada:</strong> {selectedFlight.fechallegada} a las {selectedFlight.horallegada}</div>
                  <div key="precio"><strong>Precio:</strong> ${selectedFlight.costo.toLocaleString()}</div>
                  <div key="tipo"><strong>Tipo:</strong> {selectedFlight.tipo}</div>
                </div>
                {returnTo === 'checkin' && currentUserSeat && (
                  <div className={cn(
                    "mt-4 p-3 bg-green-50 rounded-xl border-2 border-green-200"
                  )}>
                    <span className={cn("text-green-800 font-semibold")}>Tu asiento actual: {currentUserSeat}</span>
                  </div>
                )}
                {returnTo === 'checkin' && (
                  <div className={cn(
                    "mt-4 p-3 rounded-xl border-2",
                    userClass === 'Premium' ? "bg-amber-50 border-amber-300" : "bg-sky-50 border-sky-300"
                  )}>
                    <span className={cn(
                      "font-semibold",
                      userClass === 'Premium' ? "text-amber-900" : "text-sky-900"
                    )}>
                      Tu clase: {userClass}
                    </span>
                    <span className={cn("text-xs ml-2", userClass === 'Premium' ? "text-amber-700" : "text-sky-700")}>
                      {userClass === 'Premium' ? '(Puedes seleccionar solo asientos Premium)' : '(Puedes seleccionar solo asientos Económicos)'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

        <div className={cn("grid lg:grid-cols-3 gap-8")}>
          {/* Mapa de asientos */}
          <div className={cn("lg:col-span-2")}>
            <div className={cn(
              "bg-blue-50 rounded-3xl shadow-lg overflow-visible",
              "border-2 border-blue-200"
            )}>
              {/* Airplane silhouette container */}
              <div className={cn(
                "relative bg-blue-50 px-4 py-20 flex justify-center min-h-[1200px] rounded-3xl"
              )}>
                {/* Airplane shape - Improved Model based on reference */}
                <div className={`relative transition-all duration-500 ${config.width}`}>
                  
                  {/* Main Wings - Massive Scale based on reference image */}
                  {/* Left Wing */}
                  <svg className="absolute top-[30%] -left-[680px] w-[700px] h-[900px] z-0 drop-shadow-md" viewBox="0 0 700 900">
                    {/* Wing Surface - Much wider root and longer span */}
                    <path d="M 700 150 L 0 750 L 100 800 L 700 500 Z" fill="white" stroke="#9ca3af" strokeWidth="1.5" />
                    {/* Blue Stripe */}
                    <path d="M 450 400 L 50 720 L 80 735 L 550 350 Z" fill="#003366" fillOpacity="0.9" />
                    {/* Flap Fairings - Adjusted for new scale */}
                    <path d="M 550 550 L 560 590 L 580 580 L 570 540 Z" fill="#d1d5db" />
                    <path d="M 400 630 L 410 670 L 430 660 L 420 620 Z" fill="#d1d5db" />
                    <path d="M 250 710 L 260 750 L 280 740 L 270 700 Z" fill="#d1d5db" />
                    {/* Winglet - Larger */}
                    <path d="M 0 750 L 10 700 L 35 710 L 100 800 Z" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1.5" />
                    <path d="M 10 700 L 15 680 L 25 685 L 20 705 Z" fill="#1e3a8a" fillOpacity="0.8" />
                  </svg>

                  {/* Right Wing */}
                  <svg className="absolute top-[30%] -right-[680px] w-[700px] h-[900px] z-0 drop-shadow-md transform -scale-x-100" viewBox="0 0 700 900">
                    {/* Wing Surface - Much wider root and longer span */}
                    <path d="M 700 150 L 0 750 L 100 800 L 700 500 Z" fill="white" stroke="#9ca3af" strokeWidth="1.5" />
                    {/* Blue Stripe */}
                    <path d="M 450 400 L 50 720 L 80 735 L 550 350 Z" fill="#003366" fillOpacity="0.9" />
                    {/* Flap Fairings - Adjusted for new scale */}
                    <path d="M 550 550 L 560 590 L 580 580 L 570 540 Z" fill="#d1d5db" />
                    <path d="M 400 630 L 410 670 L 430 660 L 420 620 Z" fill="#d1d5db" />
                    <path d="M 250 710 L 260 750 L 280 740 L 270 700 Z" fill="#d1d5db" />
                    {/* Winglet - Larger */}
                    <path d="M 0 750 L 10 700 L 35 710 L 100 800 Z" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="1.5" />
                    <path d="M 10 700 L 15 680 L 25 685 L 20 705 Z" fill="#1e3a8a" fillOpacity="0.8" />
                  </svg>

                  {/* Engines - Realistic Turbofan Design (Quad Layout) */}
                  {/* Left Inner Engine */}
                  <div className="absolute top-[42%] -left-[180px] z-20">
                    <svg width="100" height="250" viewBox="0 0 70 180" className="drop-shadow-xl">
                       {/* Pylon extended */}
                       <path d="M 35 50 L 35 0" stroke="#cbd5e1" strokeWidth="10" />
                       {/* Nacelle */}
                       <path d="M 5 25 C 0 25 0 90 10 105 L 20 115 L 50 115 L 60 105 C 75 90 75 25 65 25 Z" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1" />
                       {/* Intake */}
                       <ellipse cx="35" cy="25" rx="28" ry="10" fill="#1e293b" stroke="#e2e8f0" strokeWidth="2" />
                       <circle cx="35" cy="25" r="4" fill="#94a3b8" />
                    </svg>
                  </div>
                  

                  {/* Right Inner Engine */}
                  <div className="absolute top-[42%] -right-[180px] z-20">
                    <svg width="100" height="250" viewBox="0 0 70 180" className="drop-shadow-xl transform -scale-x-100">
                       <path d="M 35 50 L 35 0" stroke="#cbd5e1" strokeWidth="10" />
                       <path d="M 5 25 C 0 25 0 90 10 105 L 20 115 L 50 115 L 60 105 C 75 90 75 25 65 25 Z" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1" />
                       <ellipse cx="35" cy="25" rx="28" ry="10" fill="#1e293b" stroke="#e2e8f0" strokeWidth="2" />
                       <circle cx="35" cy="25" r="4" fill="#94a3b8" />
                    </svg>
                  </div>
                  

                  {/* Nose Section - Sharper Pointed Shape (Ogive) */}
                  <div className="w-full h-80 bg-white border-x-2 border-t-2 border-gray-300 rounded-t-full relative z-10 flex flex-col items-center justify-end pb-12 shadow-xl overflow-hidden">
                    {/* Cockpit Windows - Blue curved style */}
                    <div className="absolute top-24 flex gap-1">
                        <div className="w-14 h-12 bg-blue-800 rounded-tl-full rounded-bl-lg transform -skew-x-6 border-t-2 border-l-2 border-white border-opacity-30 shadow-inner"></div>
                        <div className="w-14 h-12 bg-blue-800 rounded-tr-full rounded-br-lg transform skew-x-6 border-t-2 border-r-2 border-white border-opacity-30 shadow-inner"></div>
                    </div>
                    
                    {/* Decorative dots/sensors */}
                    <div className="absolute bottom-8 w-full flex justify-between px-12 opacity-40">
                        <div className="flex flex-col gap-3">
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                        </div>
                        <div className="flex flex-col gap-3">
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                        </div>
                    </div>
                  </div>
                  
                  {/* Main Fuselage - Constant width */}
                  <div className="bg-white border-x-2 border-gray-300 relative z-10 min-h-[600px] shadow-xl">
                    {/* Decorative side lines */}
                    <div className="absolute top-0 bottom-0 left-2 w-0.5 bg-gray-100 border-l border-dashed border-gray-300"></div>
                    <div className="absolute top-0 bottom-0 right-2 w-0.5 bg-gray-100 border-r border-dashed border-gray-300"></div>

                    {loadingSeats ? (
                      <div className="flex items-center justify-center h-full py-20">
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-slate-900 mx-auto"></div>
                          <p className="mt-4 text-gray-600">Cargando asientos...</p>
                        </div>
                      </div>
                    ) : ( 
                    <div className="px-8 py-4 relative z-20">
                      {/* Premium Section */}
                      <div className="mb-8">
                        <div className="bg-amber-50/30 rounded-lg p-2 mb-4 border border-amber-100">
                          <h3 className="text-center text-amber-900/70 font-bold mb-4 text-xs uppercase tracking-wider">Clase Premium</h3>
                          
                          {/* Column headers */}
                          <div className="flex justify-center items-center gap-4 mb-2">
                            <div className="w-8 text-xs text-gray-500"></div>
                            {/* Encabezados lado izquierdo: A y C */}
                            {['A', 'C'].map(col => (
                              <div key={col} className="w-10 text-center text-gray-400 font-bold text-xs mx-2">{col}</div>
                            ))}
                            <div className="w-12 text-center text-gray-400 text-xs"></div>
                            {/* Encabezados lado derecho: D y F */}
                            {['D', 'F'].map(col => (
                              <div key={col} className="w-10 text-center text-gray-400 font-bold text-xs mx-2">{col}</div>
                            ))}
                          </div>

                          {/* Premium rows */}
                          {Array.from({ length: config.premiumRows }, (_, i) => i + 1).map(row => (
                            <div key={row} className="flex justify-center items-center gap-4 mb-3">
                              <div className="w-8 text-center text-gray-400 font-bold text-xs">{row}</div>
                              {/* Lado izquierdo: A y C */}
                              {['A', 'C'].map(column => {
                                const seat = getSeatByPosition(row, column);
                                return seat ? (
                                  <Seat
                                    key={`${row}-${column}`}
                                    row={row}
                                    column={column}
                                    status={getSeatDisplayStatus(seat)}
                                    type={seat.type}
                                    onSelect={() => handleSeatSelect(row, column)}
                                  />
                                ) : <div key={`${row}-${column}`} className="w-10 h-10 mx-2"></div>;
                              })}
                              {/* Pasillo más ancho para premium */}
                              <div className="w-12 flex items-center justify-center">
                                <div className="h-full w-px bg-gray-200"></div>
                              </div>
                              {/* Lado derecho: D y F */}
                              {['D', 'F'].map(column => {
                                const seat = getSeatByPosition(row, column);
                                return seat ? (
                                  <Seat
                                    key={`${row}-${column}`}
                                    row={row}
                                    column={column}
                                    status={getSeatDisplayStatus(seat)}
                                    type={seat.type}
                                    onSelect={() => handleSeatSelect(row, column)}
                                  />
                                ) : <div key={`${row}-${column}`} className="w-10 h-10 mx-2"></div>;
                              })}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Economy Section */}
                      <div className="bg-blue-50/20 rounded-lg p-2 border border-blue-100">
                        <h3 className="text-center text-blue-900/70 font-bold mb-4 text-xs uppercase tracking-wider">Clase Económica</h3>
                        
                        {/* Economy rows */}
                        {Array.from({ length: config.economyRows }, (_, i) => i + config.premiumRows + 1).map(row => (
                          <div key={row} className="flex justify-center items-center gap-2 mb-2">
                            <div className="w-8 text-center text-gray-400 font-bold text-xs">{row}</div>
                            {COLUMNS.slice(0, 3).map(column => {
                              const seat = getSeatByPosition(row, column);
                              return seat ? (
                                <Seat
                                  key={`${row}-${column}`}
                                  row={row}
                                  column={column}
                                  status={getSeatDisplayStatus(seat)}
                                  type={seat.type}
                                  onSelect={() => handleSeatSelect(row, column)}
                                />
                              ) : <div key={`${row}-${column}`} className="w-10 h-10"></div>;
                            })}
                            <div className="w-6 flex items-center justify-center">
                              <div className="h-full w-px bg-gray-200"></div>
                            </div>
                            {COLUMNS.slice(3, 6).map(column => {
                              const seat = getSeatByPosition(row, column);
                              return seat ? (
                                <Seat
                                  key={`${row}-${column}`}
                                  row={row}
                                  column={column}
                                  status={getSeatDisplayStatus(seat)}
                                  type={seat.type}
                                  onSelect={() => handleSeatSelect(row, column)}
                                />
                              ) : <div key={`${row}-${column}`} className="w-10 h-10"></div>;
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                    )}
                  </div>
                  
                  {/* Tail Section - Smoother Aerodynamic Design */}
                  <div className="relative w-full h-[450px] z-10 flex justify-center -mt-1">
                    {/* Tail Cone Shape (SVG for precise tapering) */}
                    <svg className="absolute top-0 w-full h-full z-10 drop-shadow-xl" viewBox="0 0 400 450" preserveAspectRatio="none">
                      {/* Main Cone Body - Smooth curve tapering */}
                      <path d="M 0 0 C 20 150 130 380 180 450 L 220 450 C 270 380 380 150 400 0 Z" fill="white" stroke="#d1d5db" strokeWidth="2" />
                    </svg>

                    {/* Vertical Stabilizer (Spine) - Extending into void */}
                    <div className="absolute -bottom-16 w-12 h-[500px] bg-gradient-to-b from-blue-600 to-blue-800 rounded-full shadow-lg z-20 border border-blue-900/20"></div>
                    
                    {/* Horizontal Stabilizers (Longer and Swept) */}
                    {/* Left Stabilizer */}
                    <svg className="absolute bottom-32 -left-[180px] w-[320px] h-[200px] z-0" viewBox="0 0 320 200">
                       <path d="M 320 60 L 0 180 L 40 200 L 320 120 Z" fill="white" stroke="#9ca3af" strokeWidth="2" />
                       <path d="M 320 60 L 0 180 L 20 185 L 320 90 Z" fill="#1e3a8a" fillOpacity="0.9" />
                    </svg>

                    {/* Right Stabilizer */}
                    <svg className="absolute bottom-32 -right-[180px] w-[320px] h-[200px] z-0 transform -scale-x-100" viewBox="0 0 320 200">
                       <path d="M 320 60 L 0 180 L 40 200 L 320 120 Z" fill="white" stroke="#9ca3af" strokeWidth="2" />
                       <path d="M 320 60 L 0 180 L 20 185 L 320 90 Z" fill="#1e3a8a" fillOpacity="0.9" />
                    </svg>
                  </div>

                </div>
              </div>
            </div>
          </div>

          {/* Sidebar with legends and confirmation */}
          <div className="space-y-6 relative z-10">
            {/* Selected seat and confirmation */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Confirmación</h3>
              
              {/* Mostrar asiento actual si viene del check-in */}
              {currentUserSeat && returnTo === 'checkin' && (
                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-blue-600 mb-1">Asiento actual:</p>
                  <p className="text-lg font-bold text-blue-900">{currentUserSeat}</p>
                  <p className="text-xs text-blue-500 mt-1">
                    {selectedSeat && selectedSeat !== currentUserSeat 
                      ? 'Selecciona otro asiento para cambiar' 
                      : 'Puedes mantener este asiento o elegir uno diferente'}
                  </p>
                </div>
              )}
              
              {selectedSeat ? (
                <div className="space-y-4">
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-600 mb-1">Asiento seleccionado:</p>
                    <p className="text-2xl font-bold text-blue-900">{selectedSeat}</p>
                  </div>
                  
                  {/* Botón para volver al asiento inicial (solo si viene del check-in y hay asiento actual) */}
                  {currentUserSeat && returnTo === 'checkin' && selectedSeat !== currentUserSeat && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('🔄 Deseleccionando asiento:', selectedSeat);
                        setSelectedSeat(null);
                      }}
                      className="w-full bg-yellow-500 text-white py-3 rounded-xl font-semibold text-lg hover:bg-yellow-600 transition-colors transform hover:scale-105 active:scale-95"
                    >
                      Deseleccionar asiento
                    </button>
                  )}
                  
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('✅ Confirmando asiento:', selectedSeat);
                      handleConfirm();
                    }}
                    className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold text-lg hover:bg-slate-800 transition-colors transform hover:scale-105 active:scale-95"
                  >
                    {returnTo === 'checkin' 
                      ? ((currentUserSeat && currentUserSeat === selectedSeat) 
                          ? 'Mantener Asiento y Continuar' 
                          : 'Cambiar Asiento y Continuar')
                      : 'Confirmar Selección'}
                  </button>
                </div>
              ) : (
                <div className="text-center py-8">
                  {/* Si tiene asiento actual y viene del check-in, mostrar opción de mantener */}
                  {currentUserSeat && returnTo === 'checkin' ? (
                    <div className="space-y-4">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15L5 12l1.41-1.41L10 14.17l7.59-7.59L19 8L12 17z"/>
                        </svg>
                      </div>
                      <p className="text-gray-600 font-medium">¿Mantener tu asiento actual?</p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (currentUserSeat) {
                            console.log('✅ Manteniendo asiento actual:', currentUserSeat);
                            // Configurar el asiento actual como seleccionado
                            setSelectedSeat(currentUserSeat);
                            // Llamar a handleConfirm después de un pequeño delay para asegurar el estado
                            setTimeout(() => {
                              handleConfirm();
                            }, 100);
                          }
                        }}
                        className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors"
                      >
                        Mantener Asiento {currentUserSeat}
                      </button>
                      <p className="text-sm text-gray-500">O selecciona un asiento diferente del mapa</p>
                    </div>
                  ) : (
                    <div>
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <p className="text-gray-500">Selecciona un asiento del mapa</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Legends */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Leyenda</h3>
              
              {/* Premium Legend */}
              <div className="mb-6">
                <h4 className="font-semibold text-amber-900 mb-3">Clase Premium</h4>
                <div className="space-y-3">
                  <div key="premium-available" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-500 rounded-lg"></div>
                    <span className="text-sm">Disponible ({premiumStats.available})</span>
                  </div>
                  <div key="premium-reserved" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-yellow-500 rounded-lg"></div>
                    <span className="text-sm">Reservado ({premiumStats.reserved})</span>
                  </div>
                  <div key="premium-occupied" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-red-500 rounded-lg"></div>
                    <span className="text-sm">Ocupado ({premiumStats.occupied})</span>
                  </div>
                </div>
              </div>

              {/* Economy Legend */}
              <div className="mb-6">
                <h4 className="font-semibold text-blue-900 mb-3">Clase Económica</h4>
                <div className="space-y-3">
                  <div key="economy-available" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-500 rounded-lg"></div>
                    <span className="text-sm">Disponible ({economyStats.available})</span>
                  </div>
                  <div key="economy-reserved" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-yellow-500 rounded-lg"></div>
                    <span className="text-sm">Reservado ({economyStats.reserved})</span>
                  </div>
                  <div key="economy-occupied" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-red-500 rounded-lg"></div>
                    <span className="text-sm">Ocupado ({economyStats.occupied})</span>
                  </div>
                </div>
              </div>

              {/* Estados Generales */}
              <div className="mb-4">
                <h4 className="font-semibold text-gray-900 mb-3">Estados</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-lg border-2 border-blue-700"></div>
                    <span className="text-sm">Seleccionado</span>
                  </div>
                  {currentUserSeat && returnTo === 'checkin' && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-yellow-400 rounded-lg border-2 border-yellow-600"></div>
                      <span className="text-sm">Tu asiento actual</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-300 rounded-lg opacity-50 relative flex items-center justify-center">
                      <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="text-sm">Bloqueado por clase</span>
                  </div>
                </div>
              </div>

              {/* Información del usuario */}
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-sm text-gray-600 mb-1">Tu clase actual:</div>
                <div className="text-lg font-semibold text-gray-900">{userClass}</div>
                {userClass === 'Económica' && (
                  <div className="text-xs text-gray-500 mt-1">
                    Los asientos Premium requieren una reserva de clase Premium
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}

export default function SeleccionAsientoPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-200 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-slate-900 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Cargando selección de asientos...</p>
        </div>
      </div>
    }>
      <SeleccionAsientoContent />
    </Suspense>
  );
}