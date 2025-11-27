"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Chip,
  Divider,
} from "@mui/material";
import { Icon } from "../index";
import { useAuth } from "../../contexts/AuthContext";
import { getUserFlights, type Flight, verificarCheckinRealizado } from "../../services/checkInService";
import { getUserFlightHistory, FlightHistoryItem } from "../../services/flightHistoryService_v2";
import { getTextFieldStyles } from "../../styles/tailwind-components";

// Los tipos vienen del servicio

export default function OnlineCheckIn() {
  const router = useRouter();
  const { user } = useAuth();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [realFlights, setRealFlights] = useState<FlightHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  // Función para transformar FlightHistoryItem a Flight para compatibilidad con la UI
  const transformHistoryToFlight = (historyItem: FlightHistoryItem): Flight => {
    console.log('🔄 Transformando historyItem:', historyItem);
    
    // Función para parsear y combinar fecha y hora correctamente
    const parseFlightDateTime = (fechaCompleta: string, horaSalida: string): Date => {
      try {
        // Limpiar y normalizar la hora
        let hora = horaSalida || '00:00';
        
        // Si la hora no tiene formato HH:MM, agregarle :00
        if (hora.length === 2) {
          hora = `${hora}:00`;
        } else if (hora.length === 5 && !hora.includes(':')) {
          // Si viene en formato HHMM, convertir a HH:MM
          hora = `${hora.substring(0, 2)}:${hora.substring(2)}`;
        } else if (hora.length === 8 && /^\d{2}:\d{2}:\d{2}$/.test(hora)) {
          // Si viene en formato HH:MM:SS, tomar solo HH:MM
          hora = hora.substring(0, 5);
        }
        
        // Asegurar formato HH:MM (acepta tanto HH:MM como HH:MM:SS)
        if (!/^\d{2}:\d{2}(:\d{2})?$/.test(hora)) {
          console.warn('⚠️ Formato de hora inválido:', hora, 'usando 00:00');
          hora = '00:00';
        } else if (hora.length === 8) {
          // Si aún tiene segundos, quitarlos
          hora = hora.substring(0, 5);
        }
        
        // Crear fecha ISO válida en zona horaria local de Colombia (UTC-5)
        const fechaISO = `${fechaCompleta}T${hora}:00-05:00`;
        console.log('📅 Fecha ISO creada (COT):', fechaISO);
        
        const fecha = new Date(fechaISO);
        
        // Verificar si la fecha es válida
        if (isNaN(fecha.getTime())) {
          console.error('❌ Fecha inválida generada:', fechaISO);
          return new Date(); // Retornar fecha actual como fallback
        }
        
        return fecha;
      } catch (error) {
        console.error('💥 Error parseando fecha:', error);
        return new Date(); // Retornar fecha actual como fallback
      }
    };
    
    // Obtener fecha y hora actuales
    const fechaActual = new Date();
    const fechaSalida = parseFlightDateTime(historyItem.fechaCompleta, historyItem.horaSalida);
    
    console.log('⏰ Fecha actual:', fechaActual.toISOString());
    console.log('✈️ Fecha salida:', fechaSalida.toISOString());
    
    // Calcular diferencia en milisegundos y convertir a horas
    const millisHastaVuelo = fechaSalida.getTime() - fechaActual.getTime();
    const horasHastaVuelo = millisHastaVuelo / (1000 * 60 * 60);
    
    console.log('🕒 Horas hasta vuelo:', horasHastaVuelo);
    
    // Determinar estado del check-in basado en el tiempo hasta el vuelo
    let checkInStatus: Flight['checkInStatus'] = 'pending';
    let checkInWindow = '';
    
    if (historyItem.estado === 'cancelado') {
      checkInStatus = 'closed';
      checkInWindow = 'Vuelo cancelado';
    } else if (historyItem.estado === 'completado') {
      checkInStatus = 'completed';
      checkInWindow = 'Vuelo ya realizado';
    } else if (horasHastaVuelo <= 0) {
      checkInStatus = 'closed';
      checkInWindow = 'Vuelo perdido';
    } else if (horasHastaVuelo <= 1) {
      checkInStatus = 'closed';
      checkInWindow = 'Check-in cerrado (menos de 1 hora)';
    } else if (horasHastaVuelo <= 24) {
      checkInStatus = 'available';
      checkInWindow = `Check-in disponible (${Math.floor(horasHastaVuelo)} horas hasta el vuelo)`;
    } else {
      checkInStatus = 'pending';
      checkInWindow = `Check-in disponible en ${Math.floor(horasHastaVuelo)} horas`;
    }

    // Calcular duración del vuelo
    const calcularDuracion = (horaSalida: string, horaLlegada: string): string => {
      try {
        const [horaSal, minSal] = horaSalida.split(':').map(Number);
        const [horaLleg, minLleg] = horaLlegada.split(':').map(Number);
        
        let totalMinutos = (horaLleg * 60 + minLleg) - (horaSal * 60 + minSal);
        
        // Si el resultado es negativo, significa que llega al día siguiente
        if (totalMinutos < 0) {
          totalMinutos += 24 * 60;
        }
        
        const horas = Math.floor(totalMinutos / 60);
        const minutos = totalMinutos % 60;
        
        return `${horas}h ${minutos}m`;
      } catch (error) {
        return 'N/A';
      }
    };

    // Obtener asiento del primer viajero si existe
    console.log('🔍 Datos del viajero para asiento:', historyItem.viajeros?.[0]);
    const asiento = historyItem.viajeros?.[0]?.numerosilla || 
                    historyItem.viajeros?.[0]?.asiento || 
                    'Por asignar';
    console.log('💺 Asiento asignado:', asiento);

    return {
      id: historyItem.idvuelo.toString(), // Usar ID del vuelo, no de la compra
      uniqueKey: `${historyItem.tipo}-${historyItem.id}`, // Key única para React
      idcompra: historyItem.tipo === 'compra' ? historyItem.id : undefined, // Agregar idcompra si es una compra
      flightNumber: historyItem.codigoVuelo || `VV-${historyItem.idvuelo}`,
      route: `${historyItem.origen} → ${historyItem.destino}`,
      origin: historyItem.origen,
      destination: historyItem.destino,
      date: historyItem.fecha,
      departureTime: historyItem.horaSalida,
      arrivalTime: historyItem.horaLlegada,
      duration: calcularDuracion(historyItem.horaSalida, historyItem.horaLlegada),
      class: historyItem.clase,
      seat: asiento,
      status: historyItem.estado === 'proximo' ? 'available' : 'not_available',
      checkInStatus,
      checkInWindow,
      timeUntilCheckIn: checkInStatus === 'available' ? 'Disponible' : 'No disponible',
      codigoReserva: historyItem.codigoReserva,
      codigoCompra: historyItem.codigoCompra,
      viajeros: historyItem.viajeros
    };
  };

  useEffect(() => {
    const loadUserFlights = async () => {
      if (!user) {
        setError("Debes iniciar sesión para ver tus vuelos");
        setLoading(false);
        return;
      }

      // Buscar idcliente en diferentes ubicaciones posibles
      const clienteId = user?.idcliente || user?.id;
      console.log('🔍 Estructura completa del usuario en check-in:', JSON.stringify(user, null, 2));
      console.log('🆔 Cliente ID encontrado:', clienteId);
      console.log('👤 Rol del usuario:', user?.rol);
      
      if (user?.rol !== 'cliente') {
        setError('Esta función está disponible solo para clientes.');
        setLoading(false);
        return;
      }
      
      if (!clienteId) {
        setError('No se pudo identificar al cliente. Por favor, intente cerrar sesión e iniciar de nuevo.');
        setLoading(false);
        return;
      }

      try {
        console.log('⏳ Cargando vuelos del usuario para check-in...');
        
        // Usar el servicio del historial que ya funciona correctamente
        const result = await getUserFlightHistory(clienteId.toString());
        
        if (result.success && result.data) {
          console.log('✅ Vuelos cargados para check-in:', result.data.length);
          console.log('🔍 Datos de viajeros del primer vuelo:', result.data[0]?.viajeros);
          setRealFlights(result.data);
          
          // Transformar a formato Flight para compatibilidad con la UI
          const transformedFlights = result.data.map(transformHistoryToFlight);
          
          console.log('🔄 Transformados:', transformedFlights.length, 'vuelos');
          console.log('🔍 Iniciando verificación de check-in para cada vuelo...');
          
          // Verificar el estado de check-in para cada vuelo
          const flightsWithCheckInStatus = await Promise.all(
            transformedFlights.map(async (flight, index) => {
              try {
                const idvuelo = parseInt(flight.id);
                console.log(`🎫 [${index + 1}/${transformedFlights.length}] Verificando vuelo ${flight.flightNumber} (ID: ${idvuelo})`);
                
                if (isNaN(idvuelo)) {
                  console.warn(`⚠️ ID de vuelo inválido para ${flight.flightNumber}:`, flight.id);
                  return flight;
                }
                
                const verificacion = await verificarCheckinRealizado(idvuelo, clienteId);
                console.log(`📋 Resultado para vuelo ${flight.flightNumber}:`, verificacion);
                
                // El backend devuelve { success: true, checkinRealizado: true/false, data: {...} }
                if (verificacion.success && verificacion.checkinRealizado) {
                  console.log(`✅ Check-in YA REALIZADO para vuelo ${flight.flightNumber} - Actualizando estado a COMPLETED`);
                  return {
                    ...flight,
                    checkInStatus: 'completed' as const,
                    checkInWindow: 'Check-in completado'
                  };
                }
                
                console.log(`⏳ Check-in NO realizado para vuelo ${flight.flightNumber} - Manteniendo estado: ${flight.checkInStatus}`);
                return flight;
              } catch (err) {
                console.error(`❌ Error verificando check-in para vuelo ${flight.flightNumber}:`, err);
                return flight;
              }
            })
          );
          
          console.log('📊 Estados finales de vuelos:', flightsWithCheckInStatus.map(f => ({
            vuelo: f.flightNumber,
            estado: f.checkInStatus
          })));
          
          setFlights(flightsWithCheckInStatus);
          console.log('✅ Vuelos actualizados en el estado');
        } else {
          console.log('❌ Error cargando vuelos:', result.error);
          setError(result.error || "No se pudieron cargar tus vuelos");
        }
      } catch (err) {
        console.error('💥 Error cargando vuelos:', err);
        setError("Error al cargar tus vuelos");
      } finally {
        setLoading(false);
      }
    };

    loadUserFlights();
  }, [user]);

  // Helper function to calculate check-in status dynamically
  const calculateCheckInStatus = (dateStr: string, timeStr: string) => {
    try {
      console.log('📅 Calculando estado para:', dateStr, timeStr);
      
      // Parse date from "DD de Month de YYYY" format to ISO date
      const months = {
        'enero': '01', 'febrero': '02', 'marzo': '03', 'abril': '04',
        'mayo': '05', 'junio': '06', 'julio': '07', 'agosto': '08',
        'septiembre': '09', 'octubre': '10', 'noviembre': '11', 'diciembre': '12'
      };
      
      const dateParts = dateStr.split(' ');
      if (dateParts.length < 5) {
        console.error('❌ Formato de fecha inválido:', dateStr);
        return {
          checkInStatus: 'pending' as const,
          checkInWindow: 'Error en fecha',
          timeUntilCheckIn: "No disponible"
        };
      }
      
      const day = dateParts[0];
      const monthName = dateParts[2].toLowerCase();
      const year = dateParts[4];
      const month = months[monthName as keyof typeof months] || '01';
      
      // Asegurar formato de día y mes con ceros a la izquierda
      const formattedDay = day.padStart(2, '0');
      const formattedMonth = month.padStart(2, '0');
      
      // Validar y normalizar la hora
      let normalizedTime = timeStr || '00:00';
      
      // Si viene con segundos, quitarlos
      if (normalizedTime.length === 8 && /^\d{2}:\d{2}:\d{2}$/.test(normalizedTime)) {
        normalizedTime = normalizedTime.substring(0, 5);
      }
      
      if (!/^\d{2}:\d{2}$/.test(normalizedTime)) {
        console.warn('⚠️ Formato de hora inválido:', timeStr, 'usando 00:00');
        normalizedTime = '00:00';
      }
      
      const isoDate = `${year}-${formattedMonth}-${formattedDay}`;
      const fechaSalidaStr = `${isoDate}T${normalizedTime}:00-05:00`;
      
      console.log('🔧 Fecha ISO generada (COT):', fechaSalidaStr);
      
      const fechaSalida = new Date(fechaSalidaStr);
      const fechaActual = new Date();
      
      // Verificar si la fecha es válida
      if (isNaN(fechaSalida.getTime())) {
        console.error('❌ Fecha inválida:', fechaSalidaStr);
        return {
          checkInStatus: 'pending' as const,
          checkInWindow: 'Error en fecha del vuelo',
          timeUntilCheckIn: "No disponible"
        };
      }
      
      const millisHastaVuelo = fechaSalida.getTime() - fechaActual.getTime();
      const horasHastaVuelo = millisHastaVuelo / (1000 * 60 * 60);
      
      console.log('⏰ Horas hasta vuelo (mock):', horasHastaVuelo);
      
      if (horasHastaVuelo <= 0) {
        return {
          checkInStatus: 'closed' as const,
          checkInWindow: 'Vuelo perdido',
          timeUntilCheckIn: "No disponible"
        };
      } else if (horasHastaVuelo <= 1) {
        return {
          checkInStatus: 'closed' as const,
          checkInWindow: 'Check-in cerrado (menos de 1 hora)',
          timeUntilCheckIn: "No disponible"
        };
      } else if (horasHastaVuelo <= 24) {
        return {
          checkInStatus: 'available' as const,
          checkInWindow: `Check-in disponible (${Math.floor(horasHastaVuelo)} horas hasta el vuelo)`,
          timeUntilCheckIn: "Disponible"
        };
      } else {
        return {
          checkInStatus: 'pending' as const,
          checkInWindow: `Check-in disponible en ${Math.floor(horasHastaVuelo)} horas`,
          timeUntilCheckIn: "No disponible"
        };
      }
    } catch (error) {
      console.error('💥 Error calculando estado de check-in:', error);
      return {
        checkInStatus: 'pending' as const,
        checkInWindow: 'Error en cálculo',
        timeUntilCheckIn: "No disponible"
      };
    }
  };

  // Mock data para demo si no hay usuario
  useEffect(() => {
    if (!user) {
      const createMockFlight = (id: string, flightNumber: string, route: string, origin: string, destination: string, date: string, departureTime: string, duration: string, aircraft: string, flightClass: string, terminal: string, gate?: string) => {
        const checkInData = calculateCheckInStatus(date, departureTime);
        return {
          id,
          flightNumber,
          route,
          origin,
          destination,
          date,
          departureTime,
          duration,
          aircraft,
          class: flightClass,
          terminal,
          gate,
          status: checkInData.checkInStatus === 'available' ? 'available' as const : 'not_available' as const,
          ...checkInData
        };
      };

      const mockFlights: Flight[] = [
        createMockFlight("1", "VV-4521", "Pereira → Frankfurt", "Pereira", "Frankfurt", "20 de noviembre de 2025", "13:10", "11h 45m", "Boeing 787", "Económica", "T2", "A12"),
        createMockFlight("2", "VV-4522", "Frankfurt → Pereira", "Frankfurt", "Pereira", "25 de noviembre de 2025", "06:50", "12h 30m", "Boeing 787", "Económica", "T1", "B08"),
        createMockFlight("3", "VV-7834", "Pereira → Madrid", "Pereira", "Madrid", "18 de noviembre de 2025", "18:30", "10h 20m", "Airbus A350", "Primera", "T1", "C15")
      ];
        
        setFlights(mockFlights);
        setLoading(false);
    }
  }, [user]);

  const handleCheckIn = async (flight: Flight) => {
    if (flight.checkInStatus === "available") {
      // Verificar si ya se realizó el check-in para este vuelo
      try {
        setLoading(true);
        // flight.id ya contiene el idvuelo directamente
        const idvuelo = parseInt(flight.id);
        const idcliente = user?.idcliente;
        
        if (!idcliente) {
          setError('No se encontró información del usuario');
          setLoading(false);
          return;
        }
        
        if (isNaN(idvuelo)) {
          console.error('❌ ID de vuelo inválido:', flight.id);
          // Continuar sin verificación en caso de error
          sessionStorage.setItem('checkInFlights', JSON.stringify([flight]));
          router.push(`/check-in/online/process?flightId=${flight.id}`);
          return;
        }
        
        console.log('🔍 Verificando check-in previo:', { idvuelo, idcliente, flightId: flight.id });
        const verificacion = await verificarCheckinRealizado(idvuelo, idcliente);
        
        // El backend devuelve { success: true, checkinRealizado: true/false, data: {...} }
        if (verificacion.success && verificacion.checkinRealizado) {
          setError('✅ Ya realizaste el check-in para este vuelo. Tu pase de abordar fue enviado a tu correo electrónico. Revisa tu bandeja de entrada o spam.');
          setLoading(false);
          return;
        }        // Si no hay check-in previo, continuar con el proceso
        sessionStorage.setItem('checkInFlights', JSON.stringify([flight]));
        router.push(`/check-in/online/process?flightId=${flight.id}`);
      } catch (err) {
        console.error('Error verificando check-in:', err);
        // En caso de error, permitir continuar (fail-safe)
        sessionStorage.setItem('checkInFlights', JSON.stringify([flight]));
        router.push(`/check-in/online/process?flightId=${flight.id}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const getStatusChip = (flight: Flight) => {
    if (flight.checkInStatus === "available") {
      return (
        <Chip
          label="Disponible"
          size="small"
          sx={{
            backgroundColor: "#dcfce7",
            color: "#166534",
            fontWeight: "600",
            fontSize: "0.75rem",
          }}
        />
      );
    } else if (flight.checkInStatus === "closed") {
      return (
        <Chip
          label="No Disponible"
          size="small"
          sx={{
            backgroundColor: "#fef2f2",
            color: "#dc2626",
            fontWeight: "600",
            fontSize: "0.75rem",
          }}
        />
      );
    } else if (flight.checkInStatus === "completed") {
      return (
        <Chip
          icon={<Icon name="CheckCircle" sx={{ fontSize: '0.875rem !important', color: '#0369a1 !important' }} />}
          label="Check-in Realizado"
          size="small"
          sx={{
            backgroundColor: "#dbeafe",
            color: "#0369a1",
            fontWeight: "600",
            fontSize: "0.75rem",
            border: "1px solid #93c5fd",
          }}
        />
      );
    } else {
      return (
        <Chip
          label="Pendiente"
          size="small"
          sx={{
            backgroundColor: "#fef3c7",
            color: "#92400e",
            fontWeight: "600",
            fontSize: "0.75rem",
          }}
        />
      );
    }
  };



  // Usar directamente los vuelos del estado (ya están transformados y con check-in verificado)
  // NO re-transformar desde realFlights para no perder el estado de check-in actualizado
  
  // Filtrar vuelos: excluir vuelos pasados
  const now = new Date();
  const upcomingFlights = flights.filter(flight => {
    // No mostrar vuelos completados o cancelados
    if (flight.checkInStatus === 'completed' || flight.checkInStatus === 'closed') {
      // Solo excluir si el vuelo ya pasó (closed por tiempo, no por cancelación)
      if (flight.checkInWindow && (flight.checkInWindow.includes('perdido') || flight.checkInWindow.includes('realizado'))) {
        return false;
      }
    }
    return true;
  });

  // Ordenar: primero los disponibles para check-in, luego los pendientes
  const sortedFlights = [...upcomingFlights].sort((a, b) => {
    // Prioridad 1: Check-in disponible
    if (a.checkInStatus === 'available' && b.checkInStatus !== 'available') return -1;
    if (b.checkInStatus === 'available' && a.checkInStatus !== 'available') return 1;
    
    // Prioridad 2: Por fecha (más próximos primero)
    return 0; // Mantener orden actual si ambos tienen el mismo estado
  });
  
  const filteredFlights = sortedFlights.filter(flight =>
    flight.flightNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    flight.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
    flight.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
    flight.destination.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const availableFlights = sortedFlights.filter(f => f.checkInStatus === "available").length;
  const totalFlights = sortedFlights.length;

  if (loading) {
    return (
      <Box className="flex flex-col items-center justify-center min-h-[400px]">
        <CircularProgress size={60} className="text-blue-900 mb-4" />
        <Typography variant="h6" className="text-center text-slate-600">
          Cargando tus vuelos...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert 
        severity="error" 
        className="rounded-xl"
        action={
          !user ? (
            <Button 
              color="inherit" 
              size="small"
              onClick={() => router.push('/password/login')}
            >
              Iniciar Sesión
            </Button>
          ) : null
        }
      >
        {error}
      </Alert>
    );
  }

  return (
    <Box className="max-w-6xl mx-auto">
      {/* Header */}
      <Box className="mb-8">
        <Typography 
          variant="h4" 
          className="font-bold text-blue-900 mb-3"
        >
          Mis Vuelos
        </Typography>
        <Typography 
          variant="body1" 
          className="text-slate-600 text-lg mb-6"
        >
          Gestiona el check-in de todos tus vuelos comprados y reservados
        </Typography>

        {/* Stats */}
        <Box className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Box className="text-center p-4 rounded-xl bg-sky-50 border border-sky-100">
            <Typography variant="h4" className="font-bold text-sky-700">
              {totalFlights}
            </Typography>
            <Typography variant="body2" className="text-slate-600 font-medium">
              Total de Vuelos
            </Typography>
          </Box>

          <Box className="text-center p-4 rounded-xl bg-green-50 border border-green-100">
            <Typography variant="h4" className="font-bold text-green-700">
              {availableFlights}
            </Typography>
            <Typography variant="body2" className="text-slate-600 font-medium">
              Check-In Disponible
            </Typography>
          </Box>

          <Box className="text-center p-4 rounded-xl bg-yellow-50 border border-yellow-100">
            <Typography variant="h4" className="font-bold text-yellow-700">
              {flights.filter(f => f.checkInStatus === "pending").length}
            </Typography>
            <Typography variant="body2" className="text-slate-600 font-medium">
              Vuelos Próximos
            </Typography>
          </Box>
        </Box>

        {/* Search */}
        <TextField
          fullWidth
          placeholder="Buscar por número de vuelo, ciudad de origen o destino..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={getTextFieldStyles('base')}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Icon name="Search" className="text-slate-600" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>

      {/* Flights List */}
      <Box className="mb-6">
        {filteredFlights.length > 0 ? (
          <>
            <Typography variant="h6" className="text-gray-700 font-semibold mb-5">
              {filteredFlights.length} {filteredFlights.length === 1 ? 'vuelo encontrado' : 'vuelos encontrados'}
            </Typography>

            {filteredFlights.map((flight) => (
              <Card key={flight.uniqueKey || flight.id} className="mb-4 border border-slate-200 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-blue-500">
                <CardContent className="p-6">
                  <Box className="flex flex-col md:flex-row items-start justify-between mb-4 gap-4">
                    {/* Flight Info */}
                    <Box className="flex items-center gap-4 flex-1">
                      <Box className="w-20 h-16 rounded-xl bg-gradient-to-br from-sky-500 to-blue-900 flex items-center justify-center flex-shrink-0">
                        <Icon name="FlightTakeoff" className="text-white text-3xl" />
                      </Box>
                      
                      <Box className="flex-1">
                        <Box className="flex items-center gap-3 mb-2 flex-wrap">
                          <Typography variant="h6" className="font-bold text-gray-800">
                            {flight.route}
                          </Typography>
                          {getStatusChip(flight)}
                        </Box>
                        <Typography variant="body2" className="text-slate-600 mb-1 font-mono">
                          {flight.flightNumber} • {flight.class}
                        </Typography>
                        <Typography variant="body2" className="text-gray-700 font-medium">
                          {flight.date} a las {flight.departureTime}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Check-in Action */}
                    <Box className="text-right">
                      {flight.checkInStatus === "available" ? (
                        <Button
                          onClick={() => handleCheckIn(flight)}
                          startIcon={<Icon name="FlightTakeoff" />}
                          sx={{
                            py: 1.5,
                            px: 3,
                            fontSize: '0.9375rem',
                            fontWeight: '600',
                            borderRadius: '12px',
                            textTransform: 'none',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            background: '#16a34a',
                            color: 'white',
                            boxShadow: '0 4px 12px rgba(22, 163, 74, 0.3)',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            '&:hover': {
                              background: '#15803d',
                              transform: 'translateY(-2px)',
                              boxShadow: '0 8px 16px rgba(22, 163, 74, 0.4)',
                            },
                            '&:active': {
                              transform: 'translateY(0)',
                            },
                          }}
                        >
                          Hacer Check-In
                        </Button>
                      ) : flight.checkInStatus === "completed" ? (
                        <Box sx={{ textAlign: 'right' }}>
                          <Box sx={{ 
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 1,
                            px: 2.5,
                            py: 1.5,
                            backgroundColor: '#dbeafe',
                            borderRadius: '12px',
                            border: '1px solid #93c5fd'
                          }}>
                            <Icon name="CheckCircle" sx={{ color: '#0369a1', fontSize: '1.25rem' }} />
                            <Typography sx={{ 
                              color: '#0369a1', 
                              fontSize: '0.875rem', 
                              fontWeight: '600',
                              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                            }}>
                              Check-in Completado
                            </Typography>
                          </Box>
                          <Typography sx={{ 
                            color: '#64748b', 
                            fontSize: '0.75rem',
                            mt: 0.5,
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
                          }}>
                            Revisa tu correo electrónico
                          </Typography>
                        </Box>
                      ) : (
                        <Typography className="text-gray-400 text-sm font-medium">
                          {flight.checkInStatus === "closed" 
                            ? "Check-in No Disponible" 
                            : "Check-in Aún No Disponible"}
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  <Divider className="my-4" />

                  {/* Traveler Section - Solo el primer viajero */}
                  {flight.viajeros && flight.viajeros.length > 0 && (
                    <Box className="mb-4 px-4 py-3 bg-blue-50 rounded-lg border border-blue-100">
                      <Box className="flex items-center gap-2 mb-2">
                        <Icon name="Person" className="text-blue-700" />
                        <Typography variant="body2" className="font-semibold text-blue-900">
                          Pasajero
                        </Typography>
                      </Box>
                      <Box className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-blue-200">
                        <Icon name="Person" className="text-blue-600" />
                        <Typography variant="body2" className="text-gray-700 font-medium">
                          {flight.viajeros[0]?.nombre || flight.viajeros[0]?.nombres || 'Nombre'} {flight.viajeros[0]?.apellido || flight.viajeros[0]?.apellidos || 'Apellido'}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {/* Flight Details */}
                  <Box className="grid grid-cols-1 md:grid-cols-4 gap-6 px-4 py-3 bg-slate-50 rounded-lg">
                    <Box>
                      <Box className="flex items-center gap-1 mb-1">
                        <Icon name="Clock" className="text-sm text-slate-600" />
                        <Typography variant="caption" className="text-slate-600 font-medium">
                          Duración
                        </Typography>
                      </Box>
                      <Typography variant="body2" className="font-medium text-gray-700">
                        {flight.duration}
                      </Typography>
                    </Box>

                    <Box>
                      <Box className="flex items-center gap-1 mb-1">
                        <Icon name="Person" className="text-sm text-slate-600" />
                        <Typography variant="caption" className="text-slate-600 font-medium">
                          Clase
                        </Typography>
                      </Box>
                      <Typography variant="body2" className="font-medium text-gray-700">
                        {flight.class}
                      </Typography>
                    </Box>

                    <Box>
                      <Box className="flex items-center gap-1 mb-1">
                        <Icon name="CheckCircle" className="text-sm text-slate-600" />
                        <Typography variant="caption" className="text-slate-600 font-medium">
                          Asiento
                        </Typography>
                      </Box>
                      <Typography variant="body2" className="font-medium text-gray-700">
                        {flight.seat || 'Por asignar'}
                      </Typography>
                    </Box>

                    <Box>
                      <Box className="flex items-center gap-1 mb-1">
                        <Icon name="FlightTakeoff" className="text-sm text-slate-600" />
                        <Typography variant="caption" className="text-slate-600 font-medium">
                          Hora de Salida
                        </Typography>
                      </Box>
                      <Typography variant="body2" className="font-medium text-gray-700">
                        {flight.departureTime}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Check-in Info */}
                  <Box className={`mt-4 p-3 rounded-lg border ${
                    flight.checkInStatus === "available" 
                      ? "bg-green-50 border-green-200" 
                      : "bg-yellow-50 border-yellow-200"
                  }`}>
                    <Typography variant="body2" className={`font-medium ${
                      flight.checkInStatus === "available" ? "text-green-700" : "text-yellow-700"
                    }`}>
                      <Icon 
                        name={flight.checkInStatus === "available" ? "CheckCircle" : "Info"} 
                        className="text-sm mr-1 align-middle" 
                      />
                      {flight.checkInWindow}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <Box className="text-center py-16">
            <Icon name="Search" className="text-7xl text-slate-300 mb-4" />
            <Typography variant="h6" className="text-slate-600 mb-2">
              {searchTerm ? "No se encontraron vuelos" : "No tienes vuelos disponibles"}
            </Typography>
            <Typography variant="body2" className="text-gray-400 mb-6">
              {searchTerm 
                ? "Intenta con otros términos de búsqueda" 
                : "Reserva o compra un vuelo para ver tus opciones de check-in"
              }
            </Typography>
            {!searchTerm && (
              <Button
                variant="contained"
                onClick={() => router.push('/')}
                className="mt-4 bg-gradient-to-r from-blue-900 to-blue-700 hover:from-blue-700 hover:to-blue-600 normal-case"
              >
                Buscar Vuelos
              </Button>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}