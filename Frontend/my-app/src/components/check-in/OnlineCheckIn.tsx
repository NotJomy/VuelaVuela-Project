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
import { styled } from "@mui/material/styles";
import { Icon } from "../index";
import { useAuth } from "../../contexts/AuthContext";
import { getUserFlights, type Flight } from "../../services/checkInService";
import { getUserFlightHistory, FlightHistoryItem } from "../../services/flightHistoryService_v2";

// Styled Components
const FlightCard = styled(Card)({
  marginBottom: "16px",
  border: "1px solid #e2e8f0",
  borderRadius: "16px",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
    borderColor: "#3b82f6",
  },
});

const CheckInButton = styled(Button)({
  backgroundColor: "#22c55e",
  color: "white",
  fontWeight: "600",
  borderRadius: "8px",
  textTransform: "none",
  padding: "10px 20px",
  boxShadow: "0 2px 8px rgba(34, 197, 94, 0.3)",
  "&:hover": {
    backgroundColor: "#16a34a",
    boxShadow: "0 4px 12px rgba(34, 197, 94, 0.4)",
  },
});

const DisabledText = styled(Typography)({
  color: "#9ca3af",
  fontSize: "0.875rem",
  fontWeight: "500",
});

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

    return {
      id: historyItem.id.toString(),
      flightNumber: historyItem.codigoVuelo,
      route: `${historyItem.origen} → ${historyItem.destino}`,
      origin: historyItem.origen,
      destination: historyItem.destino,
      date: historyItem.fecha,
      departureTime: historyItem.horaSalida,
      arrivalTime: historyItem.horaLlegada,
      duration: '2h 30m', // Valor por defecto, se puede calcular si hay datos
      aircraft: 'Boeing 737', // Valor por defecto
      class: historyItem.clase,
      terminal: 'Terminal 1', // Valor por defecto
      gate: undefined,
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
          setRealFlights(result.data);
          
          // Transformar a formato Flight para compatibilidad con la UI
          const transformedFlights = result.data.map(transformHistoryToFlight);
          setFlights(transformedFlights);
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

  const handleCheckIn = (flight: Flight) => {
    if (flight.checkInStatus === "available") {
      // Guardar datos del vuelo en sessionStorage para el proceso de check-in
      sessionStorage.setItem('checkInFlights', JSON.stringify([flight]));
      router.push(`/check-in/online/process?flightId=${flight.id}`);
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
    } else {
      return (
        <Chip
          label="Completado"
          size="small"
          sx={{
            backgroundColor: "#f0f9ff",
            color: "#0369a1",
            fontWeight: "600",
            fontSize: "0.75rem",
          }}
        />
      );
    }
  };



  // Transformar vuelos reales a formato de la UI
  const transformedFlights = realFlights.map(transformHistoryToFlight);
  
  const filteredFlights = transformedFlights.filter(flight =>
    flight.flightNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    flight.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
    flight.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
    flight.destination.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const availableFlights = transformedFlights.filter(f => f.checkInStatus === "available").length;
  const totalFlights = transformedFlights.length;

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "400px",
        }}
      >
        <CircularProgress size={60} sx={{ color: "#1e40af", mb: 3 }} />
        <Typography variant="h6" sx={{ textAlign: "center", color: "#64748b" }}>
          Cargando tus vuelos...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert 
        severity="error" 
        sx={{ borderRadius: "12px" }}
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
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: "bold", 
            color: "#1e3a8a", 
            mb: 2 
          }}
        >
          Mis Vuelos
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            color: "#64748b",
            fontSize: "1.1rem",
            mb: 3
          }}
        >
          Gestiona el check-in de todos tus vuelos comprados y reservados
        </Typography>

        {/* Stats */}
        <Box sx={{ 
          display: "grid", 
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, 
          gap: 2,
          mb: 4 
        }}>
          <Box sx={{ 
            textAlign: "center",
            padding: "16px",
            borderRadius: "12px",
            backgroundColor: "#f0f9ff",
            border: "1px solid #e0f2fe",
          }}>
            <Typography variant="h4" sx={{ fontWeight: "bold", color: "#0369a1" }}>
              {totalFlights}
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", fontWeight: "500" }}>
              Total de Vuelos
            </Typography>
          </Box>

          <Box sx={{ 
            textAlign: "center",
            padding: "16px",
            borderRadius: "12px",
            backgroundColor: "#f0fdf4",
            border: "1px solid #dcfce7",
          }}>
            <Typography variant="h4" sx={{ fontWeight: "bold", color: "#166534" }}>
              {availableFlights}
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", fontWeight: "500" }}>
              Check-In Disponible
            </Typography>
          </Box>

          <Box sx={{ 
            textAlign: "center",
            padding: "16px",
            borderRadius: "12px",
            backgroundColor: "#fefce8",
            border: "1px solid #fef3c7",
          }}>
            <Typography variant="h4" sx={{ fontWeight: "bold", color: "#ca8a04" }}>
              {transformedFlights.filter(f => f.status === "not_available").length}
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", fontWeight: "500" }}>
              Reservas Activas
            </Typography>
          </Box>
        </Box>

        {/* Search */}
        <TextField
          fullWidth
          placeholder="Buscar por número de vuelo, ciudad de origen o destino..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{
            "& .MuiOutlinedInput-root": {
              backgroundColor: "#f8fafc",
              borderRadius: "12px",
              "& fieldset": {
                borderColor: "#e2e8f0",
              },
              "&:hover fieldset": {
                borderColor: "#3b82f6",
              },
              "&.Mui-focused fieldset": {
                borderColor: "#1e40af",
              },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Icon name="Search" sx={{ color: "#64748b" }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Flights List */}
      <Box sx={{ mb: 3 }}>
        {filteredFlights.length > 0 ? (
          <>
            <Typography variant="h6" sx={{ color: "#374151", fontWeight: "600", mb: 3 }}>
              {filteredFlights.length} {filteredFlights.length === 1 ? 'vuelo encontrado' : 'vuelos encontrados'}
            </Typography>

            {filteredFlights.map((flight) => (
              <FlightCard key={flight.id}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 2 }}>
                    {/* Flight Info */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 3, flex: 1 }}>
                      <Box
                        sx={{
                          width: "80px",
                          height: "60px",
                          borderRadius: "12px",
                          background: "linear-gradient(135deg, #0ea5e9 0%, #1e40af 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon name="FlightTakeoff" sx={{ color: "white", fontSize: "1.8rem" }} />
                      </Box>
                      
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                            {flight.route}
                          </Typography>
                          {getStatusChip(flight)}

                        </Box>
                        <Typography variant="body2" sx={{ color: "#64748b", mb: 1 }}>
                          {flight.flightNumber} • {flight.aircraft}
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#374151", fontWeight: "500" }}>
                          {flight.date} a las {flight.departureTime}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Check-in Action */}
                    <Box sx={{ textAlign: "right" }}>
                      {flight.checkInStatus === "available" ? (
                        <CheckInButton
                          onClick={() => handleCheckIn(flight)}
                          startIcon={<Icon name="FlightTakeoff" />}
                        >
                          Hacer Check-In
                        </CheckInButton>
                      ) : (
                        <DisabledText>
                          {flight.checkInStatus === "closed" ? "Check-in No Disponible" : "Check-in Completado"}
                        </DisabledText>
                      )}
                    </Box>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  {/* Flight Details */}
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(4, 1fr)" }, gap: 3 }}>
                    <Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <Icon name="CheckCircle" sx={{ fontSize: "1rem", color: "#64748b" }} />
                        <Typography variant="caption" sx={{ color: "#64748b", fontWeight: "500" }}>
                          Duración
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: "500", color: "#374151" }}>
                        {flight.duration}
                      </Typography>
                    </Box>

                    <Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <Icon name="Person" sx={{ fontSize: "1rem", color: "#64748b" }} />
                        <Typography variant="caption" sx={{ color: "#64748b", fontWeight: "500" }}>
                          Clase
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: "500", color: "#374151" }}>
                        {flight.class}
                      </Typography>
                    </Box>

                    <Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <Icon name="LocationOn" sx={{ fontSize: "1rem", color: "#64748b" }} />
                        <Typography variant="caption" sx={{ color: "#64748b", fontWeight: "500" }}>
                          Terminal
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: "500", color: "#374151" }}>
                        {flight.terminal}
                      </Typography>
                    </Box>

                    <Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <Icon name="FlightLand" sx={{ fontSize: "1rem", color: "#64748b" }} />
                        <Typography variant="caption" sx={{ color: "#64748b", fontWeight: "500" }}>
                          Puerta
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: "500", color: "#374151" }}>
                        {flight.gate || "--"}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Check-in Info */}
                  <Box sx={{ 
                    mt: 2, 
                    p: 2, 
                    backgroundColor: flight.checkInStatus === "available" ? "#f0fdf4" : "#fef3c7",
                    borderRadius: "8px",
                    border: `1px solid ${flight.checkInStatus === "available" ? "#dcfce7" : "#fef3c7"}`,
                  }}>
                    <Typography variant="body2" sx={{ 
                      color: flight.checkInStatus === "available" ? "#166534" : "#d97706", 
                      fontWeight: "500" 
                    }}>
                      <Icon 
                        name={flight.checkInStatus === "available" ? "CheckCircle" : "Info"} 
                        sx={{ fontSize: "1rem", mr: 0.5, verticalAlign: "middle" }} 
                      />
                      {flight.checkInWindow}
                    </Typography>
                  </Box>
                </CardContent>
              </FlightCard>
            ))}
          </>
        ) : (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Icon name="Search" sx={{ fontSize: "4rem", color: "#cbd5e1", mb: 2 }} />
            <Typography variant="h6" sx={{ color: "#64748b", mb: 1 }}>
              {searchTerm ? "No se encontraron vuelos" : "No tienes vuelos disponibles"}
            </Typography>
            <Typography variant="body2" sx={{ color: "#9ca3af" }}>
              {searchTerm 
                ? "Intenta con otros términos de búsqueda" 
                : "Reserva o compra un vuelo para ver tus opciones de check-in"
              }
            </Typography>
            {!searchTerm && (
              <Button
                variant="contained"
                onClick={() => router.push('/')}
                sx={{ mt: 3 }}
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