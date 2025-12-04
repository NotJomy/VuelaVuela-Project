"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  TextField,
  Fade,
  Alert,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
  Divider,
  Grid,
  Card,
  CardContent,
} from "@mui/material";
import { Header, Icon } from "../../../../src/components";
import { useAuth } from "../../../../src/contexts/AuthContext";
import { cn } from "../../../../src/styles/tailwind-components";
import { styled } from "@mui/material/styles";

// Styled TextField con el estilo exacto del checkout
const StyledTextField = styled(TextField)(({ error }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: error ? '#ef4444' : '#3b82f6',
      },
    },
    '&.Mui-focused': {
      backgroundColor: 'rgba(255, 255, 255, 1)',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: error ? '#ef4444' : '#3b82f6',
        borderWidth: '2px',
      },
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: error ? '#ef4444' : 'rgba(0, 0, 0, 0.23)',
    },
    '&.Mui-error': {
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: '#ef4444',
      },
    },
  },
  '& .MuiInputLabel-root': {
    color: error ? '#ef4444' : 'rgba(0, 0, 0, 0.6)',
    '&.Mui-focused': {
      color: error ? '#ef4444' : '#3b82f6',
    },
    '&.Mui-error': {
      color: '#ef4444',
    },
  },
}));

// Tipos
interface FlightData {
  id: string;
  flightNumber: string;
  route: string;
  origin: string;
  destination: string;
  date: string;
  departureTime: string;
  duration: string;
  aircraft: string;
  class: string;
  terminal: string;
  gate?: string;
  codigoReserva?: string;
  codigoCompra?: string;
  idcompra?: number;
  idreserva?: number;
  tipo?: string; // Tipo de vuelo: 'nacional' o 'internacional'
  viajeros?: Array<{
    numerosilla: string;
    nombres: string;
    apellidos: string;
    documento: string;
    clase?: string;
  }>;
}

interface PassengerData {
  name: string;
  email: string;
  phone: string;
  documentNumber: string;
}

interface SeatData {
  seatNumber: string;
  seatType: 'premium' | 'economy';
  hasChanged: boolean;
}

interface BaggageData {
  quantity: number;
  cost: number;
}

const steps = ["Verificación", "Asiento", "Equipaje", "Confirmación"];

function CheckInProcessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [flightData, setFlightData] = useState<FlightData | null>(null);
  const [passengerData, setPassengerData] = useState<PassengerData>({
    name: "",
    email: "",
    phone: "",
    documentNumber: "",
  });
  const [seatData, setSeatData] = useState<SeatData>({
    seatNumber: "",
    seatType: "economy",
    hasChanged: false,
  });
  const [baggageData, setBaggageData] = useState<BaggageData>({
    quantity: 0,
    cost: 0,
  });
  const [ticketCode, setTicketCode] = useState("");
  const [generatedTicketCode, setGeneratedTicketCode] = useState(""); // Código generado por el backend
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [showPDF, setShowPDF] = useState(false);

  const flightId = searchParams.get("flightId");

  useEffect(() => {
    const loadFlightData = async () => {
      try {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Obtener datos del vuelo desde sessionStorage o API
        const storedFlights = sessionStorage.getItem('checkInFlights');
        let foundFlight = null;
        
        if (storedFlights) {
          const flights = JSON.parse(storedFlights);
          foundFlight = flights.find((f: any) => f.id === flightId);
        }
        
        if (foundFlight) {
          console.log('🔍 Vuelo encontrado para check-in:', foundFlight);
          console.log('👥 Viajeros del vuelo:', foundFlight.viajeros);
          console.log('🛫 Tipo de vuelo desde foundFlight:', foundFlight.tipo);
          
          const flightInfo: FlightData = {
            id: foundFlight.id,
            flightNumber: foundFlight.flightNumber || foundFlight.codigovuelo || foundFlight.codigoVuelo || 'ERROR: Código de vuelo no disponible',
            route: foundFlight.route || `${foundFlight.origen} → ${foundFlight.destino}`,
            origin: foundFlight.origen || foundFlight.origin,
            destination: foundFlight.destino || foundFlight.destination,
            date: foundFlight.fecha || foundFlight.date,
            departureTime: foundFlight.horaSalida || foundFlight.departureTime,
            duration: foundFlight.duration || "2h 30m",
            aircraft: "Boeing 737",
            class: foundFlight.clase || "Económica",
            tipo: foundFlight.tipo || 'nacional', // IMPORTANTE: Incluir tipo de vuelo
            terminal: "",
            gate: "",
            codigoReserva: foundFlight.codigoReserva,
            codigoCompra: foundFlight.codigoCompra,
            idcompra: foundFlight.idcompra,
            idreserva: foundFlight.idreserva,
            viajeros: foundFlight.viajeros || [], // Incluir información de viajeros
          };
          
          console.log('✈️ Tipo de vuelo configurado en flightInfo:', flightInfo.tipo);
          setFlightData(flightInfo);
          
          // Primero verificar si hay datos de asiento guardados del check-in
          const savedSeatData = sessionStorage.getItem('checkInSeatData');
          if (savedSeatData) {
            try {
              const seatInfo = JSON.parse(savedSeatData);
              console.log('🪑 Recuperando datos de asiento guardados:', seatInfo);
              setSeatData(seatInfo);
            } catch (error) {
              console.error('❌ Error al recuperar datos de asiento:', error);
            }
          } else if (foundFlight.viajeros && foundFlight.viajeros.length > 0) {
            // Si no hay datos guardados, usar el asiento original del vuelo
            const userSeat = foundFlight.viajeros[0].numerosilla || foundFlight.viajeros[0].asiento;
            console.log('🪑 Asiento del primer viajero:', userSeat);
            
            if (userSeat) {
              const row = parseInt(userSeat.slice(1));
              const column = userSeat.charAt(0);
              
              // IMPORTANTE: Determinar el tipo de asiento basándose en el tipo de vuelo
              const tipoVuelo = flightInfo.tipo || 'nacional';
              const isInternational = tipoVuelo.toLowerCase() === 'internacional';
              
              // Para vuelos internacionales: Premium hasta fila 13, columnas A, C, D, F
              // Para vuelos nacionales: Premium hasta fila 7, columnas A, C, D, F
              const premiumMaxRow = isInternational ? 13 : 7;
              const premiumColumns = ['A', 'C', 'D', 'F'];
              
              const isPremium = row <= premiumMaxRow && premiumColumns.includes(column);
              const seatType: 'premium' | 'economy' = isPremium ? 'premium' : 'economy';
              
              const originalSeatData = {
                seatNumber: userSeat,
                seatType: seatType,
                hasChanged: false
              };
              
              console.log('🪑 Estableciendo asiento original:', {
                ...originalSeatData,
                tipoVuelo,
                isInternational,
                row,
                column,
                premiumMaxRow
              });
              setSeatData(originalSeatData as SeatData);
            } else {
              console.warn('⚠️ No se encontró asiento para el viajero. Datos del viajero:', foundFlight.viajeros[0]);
            }
          } else {
            console.warn('⚠️ No hay información de viajeros en el vuelo');
          }
        } else {
          // Mock data si no se encuentra
          const mockFlightData: FlightData = {
            id: flightId || "1",
            flightNumber: "VV-4521", 
            route: "Pereira → Frankfurt",
            origin: "Pereira",
            destination: "Frankfurt",
            date: "27 de noviembre de 2025",
            departureTime: "21:00",
            duration: "11h 45m",
            aircraft: "Boeing 787",
            class: "Económica",
            tipo: "internacional", // Mock data es internacional
            terminal: "T2",
            gate: "A12",
          };
          setFlightData(mockFlightData);
        }

        // Datos del pasajero - Obtener del primer viajero si está disponible
        const firstTraveler = foundFlight?.viajeros?.[0];
        const mockPassengerData: PassengerData = {
          name: firstTraveler?.nombres 
            ? `${firstTraveler.nombres} ${firstTraveler.apellidos || ''}`.trim()
            : user?.nombre || user?.usuario || "Pasajero",
          email: firstTraveler?.correo || user?.correo || "pasajero@email.com",
          phone: firstTraveler?.telefono || "+57 300 123 4567",
          documentNumber: firstTraveler?.documento || user?.cedula || "12345678",
        };
        console.log('👤 Datos del pasajero cargados:', mockPassengerData);
        setPassengerData(mockPassengerData);
        
      } catch (err) {
        console.error('Error cargando datos del vuelo:', err);
        setError("Error al cargar los datos del vuelo");
      } finally {
        setLoading(false);
      }
    };

    if (flightId) {
      loadFlightData();
    } else {
      router.push("/check-in/main");
    }
  }, [flightId, user, router]);

  const verifyTicketCode = async () => {
    if (!ticketCode.trim()) {
      setError("Por favor ingrese el código del tiquete");
      return false;
    }

    setProcessing(true);
    setError("");
    
    try {
      // Simular validación del código
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Verificar contra los códigos de reserva/compra del vuelo
      const validCodes = [
        flightData?.codigoReserva,
        flightData?.codigoCompra,
        // Códigos adicionales para testing
        "CMP-3VCYPXXYHS",
        "RES-ABC123",
        "TICKET-" + flightId
      ].filter(Boolean);
      
      const isValid = validCodes.some(code => 
        code?.toUpperCase() === ticketCode.toUpperCase()
      );
      
      if (!isValid) {
        setError("Código de tiquete inválido. Verifique e intente nuevamente.");
        return false;
      }
      
      return true;
    } catch (err) {
      setError("Error al verificar el código. Intente nuevamente.");
      return false;
    } finally {
      setProcessing(false);
    }
  };

  const handleSeatSelection = () => {
    // Guardar datos del vuelo para la selección de asientos
    if (flightData) {
      sessionStorage.setItem('checkInFlightData', JSON.stringify(flightData));
      console.log('💾 Guardando datos del vuelo para selección de asientos:', {
        id: flightData.id,
        tipo: flightData.tipo,
        viajeros: flightData.viajeros
      });
    }
    
    // Redirigir a la página de selección de asientos
    const currentUrl = window.location.href;
    sessionStorage.setItem('checkInReturnUrl', currentUrl);
    sessionStorage.setItem('checkInFlightId', flightId || '');
    
    // Construir URL con parámetros para check-in
    router.push(`/seleccion-asiento?flightId=${flightId}&returnTo=checkin`);
  };

  const handleBaggageSelection = () => {
    // Guardar el paso actual para retornar correctamente
    sessionStorage.setItem('checkInStep', '2'); // Paso de equipaje
    const currentUrl = window.location.href;
    sessionStorage.setItem('checkInReturnUrl', currentUrl);
    sessionStorage.setItem('checkInFlightId', flightId || '');
    // Guardar datos del vuelo y asiento actual
    if (flightData) {
      sessionStorage.setItem('checkInFlightData', JSON.stringify(flightData));
    }
    if (seatData) {
      sessionStorage.setItem('checkInSeatData', JSON.stringify(seatData));
    }
    router.push('/equipaje');
  };

  const generatePDF = async () => {
    setProcessing(true);
    setError(""); // Limpiar errores previos
    
    try {
      console.log('📝 Iniciando proceso de check-in en backend...');
      
      // Validaciones previas
      if (!flightData?.id) {
        throw new Error('No se encontró información del vuelo');
      }
      
      if (!seatData.seatNumber) {
        throw new Error('Debe seleccionar un asiento');
      }
      
      if (!passengerData.documentNumber) {
        throw new Error('No se encontró documento del pasajero');
      }
      
      // Preparar datos para enviar al backend
      const requestBody = {
        idcompra: flightData?.idcompra,
        idreserva: flightData?.idreserva,
        idcliente: user?.idcliente || user?.id,
        idvuelo: flightData?.id,
        asiento: seatData.seatNumber,
        documento: passengerData.documentNumber,
        maleta: baggageData.quantity > 0,
        datosVuelo: {
          codigoVuelo: flightData?.flightNumber,
          origen: flightData?.origin,
          destino: flightData?.destination,
          fecha: flightData?.date,
          horaSalida: flightData?.departureTime,
          nombrePasajero: passengerData.name,
          clase: flightData?.class,
          codigoCompra: flightData?.codigoCompra,
          codigoReserva: flightData?.codigoReserva,
        }
      };

      console.log('📤 Enviando datos al backend:', requestBody);

      // Obtener token de autenticación
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No se encontró token de autenticación. Por favor, inicie sesión nuevamente.');
      }

      // Llamar al endpoint de registrar check-in
      const apiUrl = 'https://vuelavuela-project.onrender.com/api';
      console.log('🌐 CheckIn process API URL:', apiUrl);
      const fullUrl = `${apiUrl}/checkin/registrar`;
      console.log('🌐 URL del endpoint:', fullUrl);
      
      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      console.log('📨 Respuesta del servidor - Status:', response.status);
      console.log('📋 Content-Type:', response.headers.get('content-type'));
      
      // Verificar si la respuesta es JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('❌ Respuesta no es JSON:', text.substring(0, 500));
        throw new Error(`El servidor no respondió con JSON. Status: ${response.status}. Verifica que el backend esté ejecutándose en ${apiUrl}`);
      }
      
      const data = await response.json();
      console.log('📦 Datos de respuesta:', data);
      
      if (!response.ok || !data.success) {
        console.error('❌ Error en respuesta del servidor:', data);
        throw new Error(data.error || `Error al registrar el check-in (Status: ${response.status})`);
      }

      console.log('✅ Check-in registrado exitosamente:', data);
      console.log('🎫 Tiquete creado - ID:', data.data?.idtiquete, 'Código:', data.data?.codigotiquete);
      
      // Guardar el código del tiquete generado
      if (data.data?.codigotiquete) {
        setGeneratedTicketCode(data.data.codigotiquete);
        console.log('💾 Código del tiquete guardado:', data.data.codigotiquete);
      }
      
      // Limpiar datos guardados del check-in al completar
      sessionStorage.removeItem('checkInSeatData');
      sessionStorage.removeItem('checkInFlightData');
      sessionStorage.removeItem('checkInStep');
      sessionStorage.removeItem('checkInReturnUrl');
      sessionStorage.removeItem('checkInFlightId');
      
      setShowPDF(true);
    } catch (err: any) {
      console.error('❌ Error al generar el pasabordo:', err);
      const errorMessage = err.message || "Error desconocido al generar el pasabordo";
      setError(errorMessage);
      
      // Mostrar error más específico si es un problema de conexión
      if (err.message && err.message.includes('fetch')) {
        setError("No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose.");
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleNext = async () => {
    setError("");

    if (activeStep === 0) {
      // Verificar código del tiquete
      const isValid = await verifyTicketCode();
      if (isValid) {
        setActiveStep(1);
      }
    } else if (activeStep === 1) {
      // Paso de asiento - validar que se haya seleccionado
      if (!seatData.seatNumber) {
        setError("Debe seleccionar un asiento antes de continuar");
        return;
      }
      setActiveStep(2);
    } else if (activeStep === 2) {
      // Paso de equipaje - continuar al resumen
      setActiveStep(3);
    } else if (activeStep === 3) {
      // Paso final - generar PDF y completar check-in
      await generatePDF();
    }
  };

  const handleBack = () => {
    if (activeStep === 0) {
      router.push("/check-in/main");
    } else {
      setActiveStep(prevStep => prevStep - 1);
    }
  };

  const handlePassengerDataChange = (field: keyof PassengerData) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setPassengerData(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  // Manejar el retorno de las páginas de selección
  useEffect(() => {
    const handleReturnFromSelection = () => {
      console.log('🔄 Verificando retorno de selecciones...');
      
      // Restaurar paso del check-in si se guardó previamente
      const savedStep = sessionStorage.getItem('checkInStep');
      if (savedStep) {
        const stepNum = parseInt(savedStep);
        console.log('📍 Restaurando paso:', stepNum);
        if (!isNaN(stepNum) && stepNum >= 0 && stepNum <= 3) {
          setActiveStep(stepNum);
        }
        sessionStorage.removeItem('checkInStep');
      }

      // Verificar si volvemos de selección de asiento
      const selectedSeat = sessionStorage.getItem('selectedSeat');
      const checkInSeatInfo = sessionStorage.getItem('checkInSeatInfo');
      
      if (selectedSeat) {
        console.log('🪑 Asiento seleccionado encontrado:', selectedSeat);
        let seatType: 'premium' | 'economy' = 'economy';
        
        // Usar la información del asiento si está disponible
        if (checkInSeatInfo) {
          try {
            const seatInfo = JSON.parse(checkInSeatInfo);
            seatType = seatInfo.seatType || 'economy';
            console.log('ℹ️ Información de asiento:', seatInfo);
          } catch (error) {
            console.error('❌ Error parsing seat info:', error);
          }
        } else {
          // Determinar tipo basado en la fila, columna Y TIPO DE VUELO
          const row = parseInt(selectedSeat.slice(1));
          const column = selectedSeat.charAt(0);
          
          // IMPORTANTE: Obtener el tipo de vuelo para determinar si es premium
          const tipoVuelo = flightData?.tipo || 'nacional';
          const isInternational = tipoVuelo.toLowerCase() === 'internacional';
          
          // Para vuelos internacionales: Premium hasta fila 13, columnas A, C, D, F
          // Para vuelos nacionales: Premium hasta fila 7, columnas A, C, D, F
          const premiumMaxRow = isInternational ? 13 : 7;
          const premiumColumns = ['A', 'C', 'D', 'F'];
          
          const isPremium = row <= premiumMaxRow && premiumColumns.includes(column);
          seatType = isPremium ? 'premium' : 'economy';
          
          console.log('🔄 Calculando tipo de asiento:', { 
            row, 
            column, 
            seatType, 
            tipoVuelo, 
            isInternational, 
            premiumMaxRow 
          });
        }
        
        const newSeatData = {
          seatNumber: selectedSeat,
          seatType: seatType,
          hasChanged: true
        };
        
        console.log('✅ Actualizando datos de asiento:', newSeatData);
        setSeatData(newSeatData);
        
        // Persistir en sessionStorage para evitar pérdida de datos
        sessionStorage.setItem('checkInSeatData', JSON.stringify(newSeatData));
        
        // Limpiar sessionStorage después de usar los datos
        sessionStorage.removeItem('selectedSeat');
        sessionStorage.removeItem('checkInSeatInfo');
        
        // Avanzar al siguiente paso si estamos en selección de asientos
        setActiveStep(prevStep => {
          console.log('📈 Paso actual antes del cambio:', prevStep);
          if (prevStep === 1) {
            console.log('➡️ Avanzando al paso 2 (equipaje)');
            return 2;
          }
          return prevStep;
        });
      }

      // Verificar si volvemos de selección de equipaje
      const selectedBaggage = sessionStorage.getItem('selectedBaggage');
      if (selectedBaggage) {
        try {
          const baggage = JSON.parse(selectedBaggage);
          console.log('🎒 Equipaje seleccionado:', baggage);
          setBaggageData({
            quantity: baggage.quantity || 0,
            cost: baggage.cost || 0
          });
          sessionStorage.removeItem('selectedBaggage');
        } catch (error) {
          console.error('❌ Error parsing baggage data:', error);
        }
      }
    };

    // Ejecutar inmediatamente y también cuando cambie la página
    handleReturnFromSelection();
    
    // Agregar listener para cambios de focus (cuando el usuario regresa a la pestaña)
    const handleFocus = () => {
      console.log('🔄 Ventana recibió foco, verificando cambios...');
      handleReturnFromSelection();
    };
    
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const canProceed = () => {
    switch (activeStep) {
      case 0:
        return ticketCode.trim().length >= 6; // Mínimo 6 caracteres para el código
      case 1:
        return seatData.seatNumber !== "";
      case 2:
        return true; // El equipaje es opcional
      case 3:
        return seatData.seatNumber !== ""; // Debe tener asiento seleccionado
      default:
        return false;
    }
  };

  const renderStepContent = (step: number) => {
    // Solo mostrar contenido para el paso activo
    if (step !== activeStep) {
      return null;
    }
    
    switch (step) {
      case 0:
        return (
          <StepContent>
            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1e40af", mb: 3, fontSize: { xs: "1.25rem", md: "1.5rem" } }}>
              Verificación del Tiquete
            </Typography>
            <Typography variant="body1" sx={{ color: "#64748b", mb: 4, fontSize: "1.1rem" }}>
              Ingresa el código de tu tiquete para continuar con el check-in
            </Typography>
            
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <StyledTextField
                label="Código del Tiquete"
                value={ticketCode}
                onChange={(e) => setTicketCode(e.target.value)}
                fullWidth
                placeholder="Ej: VV123456789"
                InputProps={{
                  startAdornment: <Icon name="Key" sx={{ color: "#64748b", mr: 1 }} />,
                }}
              />
              
              {flightData?.codigoReserva && (
                <Alert severity="info" sx={{ borderRadius: "12px", p: 2 }}>
                  <Typography variant="body1" sx={{ fontSize: "1rem" }}>
                    <strong>Código de Reserva:</strong> {flightData.codigoReserva}
                  </Typography>
                </Alert>
              )}
              
              {flightData?.codigoCompra && (
                <Alert severity="info" sx={{ borderRadius: "12px", p: 2 }}>
                  <Typography variant="body1" sx={{ fontSize: "1rem" }}>
                    <strong>Código de Compra:</strong> {flightData.codigoCompra}
                  </Typography>
                </Alert>
              )}
              
              <Typography variant="caption" sx={{ color: "#64748b", mt: 1 }}>
                Puedes encontrar el código en tu confirmación de compra o reserva
              </Typography>
            </Box>
          </StepContent>
        );
      
      case 1:
        return (
          <StepContent>
            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1e40af", mb: 3, fontSize: { xs: "1.25rem", md: "1.5rem" } }}>
              Selección de Asiento
            </Typography>
            <Typography variant="body1" sx={{ color: "#64748b", mb: 4, fontSize: "1.1rem" }}>
              {seatData.seatNumber 
                ? "Asiento seleccionado correctamente" 
                : "Selecciona tu asiento preferido para el vuelo"
              }
            </Typography>
            
            {seatData.seatNumber ? (
              <Box sx={{ 
                backgroundColor: "#f0fdf4", 
                borderRadius: "16px", 
                p: 5, 
                border: "3px solid #22c55e",
                textAlign: "center",
                boxShadow: "0 4px 12px rgba(34, 197, 94, 0.15)"
              }}>
                <Icon name="Person" sx={{ fontSize: "4rem", color: "#22c55e", mb: 3 }} />
                <Typography variant="h3" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2, fontSize: { xs: "2rem", md: "2.5rem" } }}>
                  {seatData.seatNumber}
                </Typography>
                <Typography variant="h6" sx={{ color: "#16a34a", fontWeight: 600, mb: 1 }}>
                  Asiento {seatData.seatType === 'premium' ? 'Premium' : 'Económico'} seleccionado
                </Typography>
                <Typography variant="body1" sx={{ color: "#64748b", display: "block", mt: 2 }}>
                  {seatData.seatNumber.charAt(0) >= 'A' && seatData.seatNumber.charAt(0) <= 'C' ? 'Ventana' : 
                   seatData.seatNumber.charAt(0) >= 'D' && seatData.seatNumber.charAt(0) <= 'F' ? 'Pasillo' : 'Centro'}
                </Typography>
                
                <button
                  onClick={() => {
                    // Guardar estado actual y navegar a selección de asientos
                    sessionStorage.setItem('checkInFlightData', JSON.stringify(flightData));
                    sessionStorage.setItem('checkInStep', activeStep.toString());
                    sessionStorage.setItem('checkInReturnUrl', window.location.href);
                    router.push(`/seleccion-asiento?flightId=${flightData?.id}&returnTo=checkin`);
                  }}
                  className={cn(
                    "mt-4 flex items-center gap-2 px-6 py-3",
                    "bg-white hover:bg-gray-50 text-blue-600",
                    "border-2 border-blue-600 hover:border-blue-700",
                    "font-semibold rounded-xl",
                    "transition-all duration-200",
                    "hover:scale-105 active:scale-95",
                    "shadow-md hover:shadow-lg"
                  )}
                >
                  <Icon name="Settings" sx={{ fontSize: 20 }} />
                  Cambiar asiento
                </button>
              </Box>
            ) : (
              <Box sx={{ 
                backgroundColor: "#f8fafc", 
                borderRadius: "16px", 
                p: 5, 
                border: "3px dashed #cbd5e1",
                textAlign: "center"
              }}>
                <Icon name="Person" sx={{ fontSize: "4rem", color: "#94a3b8", mb: 3 }} />
                <Typography variant="h5" sx={{ color: "#64748b", mb: 2, fontWeight: 600 }}>
                  Sin asiento asignado
                </Typography>
                <Typography variant="body1" sx={{ color: "#64748b", mb: 4, fontSize: "1.1rem" }}>
                  Selecciona tu asiento preferido
                </Typography>
                
                <button
                  onClick={() => {
                    // Guardar estado actual y navegar a selección de asientos
                    sessionStorage.setItem('checkInFlightData', JSON.stringify(flightData));
                    sessionStorage.setItem('checkInStep', activeStep.toString());
                    sessionStorage.setItem('checkInReturnUrl', window.location.href);
                    router.push(`/seleccion-asiento?flightId=${flightData?.id}&returnTo=checkin`);
                  }}
                  className={cn(
                    "flex items-center gap-2 px-8 py-3",
                    "bg-blue-600 hover:bg-blue-700 text-white",
                    "font-bold rounded-xl",
                    "transition-all duration-200",
                    "hover:scale-105 active:scale-95",
                    "shadow-lg hover:shadow-xl"
                  )}
                >
                  <Icon name="Person" sx={{ fontSize: 20 }} />
                  Seleccionar Asiento
                </button>
              </Box>
            )}
            
            <Alert severity="info" sx={{ mt: 2, borderRadius: "8px" }}>
              <Typography variant="body2">
                Puedes cambiar tu asiento seleccionado antes de completar el check-in.
              </Typography>
            </Alert>
          </StepContent>
        );
      
      case 2:
        return (
          <StepContent>
            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1e40af", mb: 3, fontSize: { xs: "1.25rem", md: "1.5rem" } }}>
              Equipaje
            </Typography>
            <Typography variant="body1" sx={{ color: "#64748b", mb: 4, fontSize: "1.1rem" }}>
              Gestiona tu equipaje para este vuelo
            </Typography>
            
            <Box sx={{ 
              backgroundColor: "#f0fdf4", 
              borderRadius: "16px", 
              p: 4, 
              border: "2px solid #22c55e",
              mb: 3,
              boxShadow: "0 2px 8px rgba(34, 197, 94, 0.1)"
            }}>
              <Typography variant="h6" sx={{ fontWeight: "700", mb: 3, color: "#16a34a" }}>
                Equipaje incluido:
              </Typography>
              
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <Icon name="CheckCircle" sx={{ color: "#22c55e", mr: 2, fontSize: "1.5rem" }} />
                <Typography variant="body1" sx={{ fontSize: "1.1rem" }}>
                  1 equipaje de mano (8kg)
                </Typography>
              </Box>
              
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <Icon name="CheckCircle" sx={{ color: "#22c55e", mr: 2, fontSize: "1.5rem" }} />
                <Typography variant="body1" sx={{ fontSize: "1.1rem" }}>
                  1 equipaje facturado (23kg)
                </Typography>
              </Box>
            </Box>

            {baggageData.quantity > 0 && (
              <Box sx={{ 
                backgroundColor: "#f0f9ff", 
                borderRadius: "16px", 
                p: 4, 
                border: "2px solid #0ea5e9",
                mb: 3,
                boxShadow: "0 2px 8px rgba(14, 165, 233, 0.1)"
              }}>
                <Typography variant="subtitle1" sx={{ fontWeight: "600", mb: 1, color: "#0ea5e9" }}>
                  Equipaje adicional seleccionado:
                </Typography>
                
                <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                  <Icon name="ShoppingCart" sx={{ color: "#0ea5e9", mr: 1 }} />
                  <Typography variant="body2">
                    {baggageData.quantity} maleta{baggageData.quantity > 1 ? 's' : ''} adicional{baggageData.quantity > 1 ? 'es' : ''}
                  </Typography>
                </Box>
                
                <Typography variant="body2" sx={{ fontWeight: "600", color: "#1e40af" }}>
                  Costo adicional: ${baggageData.cost.toLocaleString('es-CO')} COP
                </Typography>
              </Box>
            )}

            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <Button
                variant="outlined"
                onClick={() => {
                  // Guardar estado actual y navegar a selección de equipaje
                  sessionStorage.setItem('checkInFlightData', JSON.stringify(flightData));
                  sessionStorage.setItem('checkInStep', '2');
                  router.push(`/equipaje?flightId=${flightData?.id}&returnTo=checkin`);
                }}
                sx={{ 
                  borderRadius: "8px", 
                  textTransform: "none",
                  flex: 1,
                  minWidth: "150px"
                }}
                startIcon={<Icon name="Add" />}
              >
                {baggageData.quantity > 0 ? 'Modificar Equipaje' : 'Añadir Equipaje'}
              </Button>
            </Box>
              
            <Alert severity="info" sx={{ mt: 2, borderRadius: "8px" }}>
              <Typography variant="body2">
                El equipaje adicional también puede ser añadido y pagado en el aeropuerto.
              </Typography>
            </Alert>
          </StepContent>
        );
      
      case 3:
        return (
          <StepContent>
            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1e40af", mb: 3, fontSize: { xs: "1.25rem", md: "1.5rem" } }}>
              Confirmar Check-in
            </Typography>
            <Typography variant="body1" sx={{ color: "#64748b", mb: 4, fontSize: "1.1rem" }}>
              Revisa todos los detalles antes de generar tu pase de abordar
            </Typography>
            
            {/* Información del vuelo */}
            <Box sx={{ 
              backgroundColor: "#f8fafc", 
              borderRadius: "16px", 
              p: 4, 
              border: "2px solid #cbd5e1",
              mb: 3,
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)"
            }}>
              <Typography variant="h6" sx={{ fontWeight: "700", mb: 3, color: "#1e3a8a" }}>
                Información del vuelo:
              </Typography>
              
              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, mb: 2 }}>
                <Box>
                  <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 600, mb: 0.5 }}>
                    Vuelo
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: "600", fontSize: "1.1rem" }}>
                    {flightData?.flightNumber}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 600, mb: 0.5 }}>
                    Ruta
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: "600", fontSize: "1.1rem" }}>
                    {flightData?.route}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" sx={{ color: "#64748b", fontWeight: 600, mb: 0.5 }}>
                    Fecha y Hora
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: "600", fontSize: "1.1rem" }}>
                    {flightData?.date} - {flightData?.departureTime}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Resumen del check-in */}
            <Box sx={{ 
              backgroundColor: "#eff6ff", 
              borderRadius: "16px", 
              p: 4, 
              border: "2px solid #3b82f6",
              mb: 3,
              boxShadow: "0 2px 8px rgba(59, 130, 246, 0.1)"
            }}>
              <Typography variant="subtitle1" sx={{ fontWeight: "600", mb: 2 }}>
                Resumen del check-in:
              </Typography>
              
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Código de Reserva
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    {flightData?.codigoReserva || flightData?.codigoCompra || 'N/A'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Asiento{seatData.hasChanged ? ' (Cambiado)' : ''}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: "500", color: seatData.hasChanged ? "#059669" : "inherit" }}>
                      {seatData.seatNumber || "No seleccionado"}
                    </Typography>
                    {seatData.hasChanged && (
                      <Box sx={{ 
                        backgroundColor: "#dcfce7", 
                        color: "#059669", 
                        px: 1, 
                        py: 0.5, 
                        borderRadius: "4px",
                        fontSize: "0.75rem",
                        fontWeight: "600"
                      }}>
                        NUEVO
                      </Box>
                    )}
                  </Box>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Tipo de Asiento
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    {seatData.seatType === 'premium' ? 'Premium' : 'Económico'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Equipaje Adicional
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    {baggageData.quantity > 0 ? `${baggageData.quantity} maleta(s)` : "Ninguno"}
                  </Typography>
                </Box>
              </Box>

              {/* Alerta especial si el asiento fue cambiado */}
              {seatData.hasChanged && (
                <Alert severity="success" sx={{ mt: 2, borderRadius: "8px", backgroundColor: "#f0fdf4", border: "1px solid #bbf7d0" }}>
                  <Typography variant="body2" sx={{ fontWeight: "600" }}>
                    <Icon name="CheckCircle" sx={{ mr: 1, fontSize: "1rem", verticalAlign: "middle" }} />
                    Asiento actualizado exitosamente durante el check-in
                  </Typography>
                  <Typography variant="caption" sx={{ display: "block", mt: 0.5, opacity: 0.8 }}>
                    Tu nuevo asiento {seatData.seatNumber} ({seatData.seatType === 'premium' ? 'Premium' : 'Económico'}) quedará registrado en tu pase de abordar
                  </Typography>
                </Alert>
              )}

              {baggageData.cost > 0 && (
                <Box sx={{ mt: 2, p: 2, backgroundColor: "#f0f9ff", borderRadius: "8px" }}>
                  <Typography variant="body2" sx={{ color: "#1e40af", fontWeight: "600" }}>
                    Costo adicional por equipaje: ${baggageData.cost.toLocaleString('es-CO')} COP
                  </Typography>
                </Box>
              )}
            </Box>
            
            <Alert severity="success" sx={{ borderRadius: "8px" }}>
              <Typography variant="body2">
                <strong>¡Todo listo!</strong> Al confirmar se generará tu pase de abordar en PDF.
              </Typography>
            </Alert>
          </StepContent>
        );
      
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 flex flex-col">
        <Header showCartButton={false} />
        <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
          <Box sx={{ textAlign: "center", width: "100%" }}>
            <CircularProgress size={60} sx={{ color: "white", mb: 3 }} />
            <Typography variant="h6" sx={{ color: "white" }}>
              Cargando información del vuelo...
            </Typography>
          </Box>
        </Container>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 flex flex-col">
        <Header showCartButton={false} />
        <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
          <Alert 
            severity="error" 
            sx={{ 
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: "12px",
              width: "100%"
            }}
            action={
              <Button onClick={() => router.push("/check-in/online")} color="inherit" size="small">
                Volver
              </Button>
            }
          >
            {error}
          </Alert>
        </Container>
      </div>
    );
  }

  // Modal para mostrar el PDF generado
  const PDFModal = () => (
    <Dialog 
      open={showPDF} 
      onClose={() => setShowPDF(false)}
      maxWidth="md"
      fullWidth
      sx={{
        "& .MuiDialog-paper": {
          borderRadius: "16px",
          backgroundColor: "rgba(255, 255, 255, 0.98)",
          backdropFilter: "blur(20px)",
        }
      }}
    >
      <DialogContent sx={{ p: 4, textAlign: "center" }}>
        <Icon name="CheckCircle" sx={{ fontSize: "4rem", color: "#22c55e", mb: 2 }} />
        
        <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2 }}>
          ¡Check-in Completado!
        </Typography>
        
        <Typography variant="body1" sx={{ color: "#64748b", mb: 3 }}>
          Tu pase de abordar ha sido generado exitosamente
        </Typography>

        <Box sx={{ 
          backgroundColor: "#f8fafc", 
          borderRadius: "12px", 
          p: 3, 
          mb: 3,
          border: "1px solid #e2e8f0"
        }}>
          <Typography variant="subtitle1" sx={{ fontWeight: "600", mb: 2 }}>
            Detalles del pase de abordar:
          </Typography>
          
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            <Box>
              <Typography variant="caption" sx={{ color: "#64748b" }}>
                Vuelo
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: "500" }}>
                {flightData?.flightNumber}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: "#64748b" }}>
                Código Tiquete
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: "500", color: "#2563eb" }}>
                {generatedTicketCode || 'Generando...'}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: "#64748b" }}>
                Asiento
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: "500" }}>
                {seatData.seatNumber}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: "#64748b" }}>
                Fecha
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: "500" }}>
                {flightData?.date}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 2, justifyContent: "center", flexWrap: "wrap" }}>
          <button
            onClick={async () => {
              // Generar PDF con jsPDF
              const { jsPDF } = await import('jspdf');
              const doc = new jsPDF();
              
              // Configuración
              const pageWidth = doc.internal.pageSize.getWidth();
              let yPos = 20;
              
              // Header
              doc.setFillColor(30, 64, 175);
              doc.rect(0, 0, pageWidth, 40, 'F');
              doc.setTextColor(255, 255, 255);
              doc.setFontSize(20);
              doc.setFont('helvetica', 'bold');
              doc.text('PASE DE ABORDAR', pageWidth / 2, 15, { align: 'center' });
              doc.setFontSize(12);
              doc.text('BOARDING PASS', pageWidth / 2, 25, { align: 'center' });
              doc.setFontSize(10);
              doc.text('VuelaVuela Airlines', pageWidth / 2, 33, { align: 'center' });
              
              yPos = 50;
              doc.setTextColor(0, 0, 0);
              
              // Información del vuelo
              doc.setFontSize(16);
              doc.setFont('helvetica', 'bold');
              doc.text('Información del Vuelo', 20, yPos);
              yPos += 10;
              
              doc.setFontSize(11);
              doc.setFont('helvetica', 'normal');
              doc.text(`Vuelo: ${flightData?.flightNumber}`, 20, yPos);
              doc.text(`Fecha: ${flightData?.date}`, 120, yPos);
              yPos += 7;
              doc.text(`Código Tiquete: ${generatedTicketCode || 'N/A'}`, 20, yPos);
              yPos += 7;
              doc.text(`Ruta: ${flightData?.route}`, 20, yPos);
              yPos += 7;
              doc.text(`Salida: ${flightData?.departureTime}`, 20, yPos);
              doc.text(`Duración: ${flightData?.duration}`, 120, yPos);
              yPos += 12;
              
              // Línea separadora
              doc.setDrawColor(200, 200, 200);
              doc.line(20, yPos, pageWidth - 20, yPos);
              yPos += 10;
              
              // Información del pasajero
              doc.setFontSize(16);
              doc.setFont('helvetica', 'bold');
              doc.text('Pasajero', 20, yPos);
              yPos += 10;
              
              doc.setFontSize(11);
              doc.setFont('helvetica', 'normal');
              doc.text(`Nombre: ${passengerData.name}`, 20, yPos);
              yPos += 7;
              doc.text(`Documento: ${passengerData.documentNumber}`, 20, yPos);
              yPos += 12;
              
              // Línea separadora
              doc.line(20, yPos, pageWidth - 20, yPos);
              yPos += 10;
              
              // Asiento y clase
              doc.setFontSize(16);
              doc.setFont('helvetica', 'bold');
              doc.text('Asiento', 20, yPos);
              yPos += 10;
              
              doc.setFontSize(11);
              doc.setFont('helvetica', 'normal');
              doc.text(`Número: ${seatData.seatNumber}`, 20, yPos);
              doc.text(`Clase: ${flightData?.class}`, 120, yPos);
              yPos += 7;
              doc.text(`Tipo: ${seatData.seatType === 'premium' ? 'Premium' : 'Económica'}`, 20, yPos);
              yPos += 12;
              
              // Línea separadora
              doc.line(20, yPos, pageWidth - 20, yPos);
              yPos += 10;
              
              // Equipaje
              if (baggageData.quantity > 0) {
                doc.setFontSize(16);
                doc.setFont('helvetica', 'bold');
                doc.text('Equipaje', 20, yPos);
                yPos += 10;
                
                doc.setFontSize(11);
                doc.setFont('helvetica', 'normal');
                doc.text(`Maletas facturadas: ${baggageData.quantity}`, 20, yPos);
                yPos += 7;
                if (baggageData.cost > 0) {
                  doc.text(`Costo adicional: $${baggageData.cost.toLocaleString()} COP`, 20, yPos);
                  yPos += 7;
                }
                yPos += 5;
                
                // Línea separadora
                doc.line(20, yPos, pageWidth - 20, yPos);
                yPos += 10;
              }
              
              // Código de verificación
              doc.setFontSize(16);
              doc.setFont('helvetica', 'bold');
              doc.text('Código de Verificación', 20, yPos);
              yPos += 10;
              
              doc.setFontSize(14);
              doc.setFont('courier', 'bold');
              doc.text(ticketCode, 20, yPos);
              yPos += 10;
              
              if (flightData?.codigoCompra) {
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                doc.text(`Código de compra: ${flightData.codigoCompra}`, 20, yPos);
                yPos += 5;
              }
              if (flightData?.codigoReserva) {
                doc.setFontSize(10);
                doc.text(`Código de reserva: ${flightData.codigoReserva}`, 20, yPos);
                yPos += 5;
              }
              
              yPos += 10;
              
              // Notas importantes
              doc.setFontSize(10);
              doc.setFont('helvetica', 'bold');
              doc.text('IMPORTANTE:', 20, yPos);
              yPos += 6;
              
              doc.setFont('helvetica', 'normal');
              doc.setFontSize(9);
              doc.text('• Presentarse 2 horas antes para vuelos internacionales', 20, yPos);
              yPos += 5;
              doc.text('• Presentarse 1 hora antes para vuelos nacionales', 20, yPos);
              yPos += 5;
              doc.text('• Llevar documento de identidad válido', 20, yPos);
              yPos += 5;
              doc.text('• Revisar restricciones de equipaje', 20, yPos);
              
              // Footer
              doc.setFillColor(30, 64, 175);
              doc.rect(0, doc.internal.pageSize.getHeight() - 20, pageWidth, 20, 'F');
              doc.setTextColor(255, 255, 255);
              doc.setFontSize(10);
              doc.text('¡Gracias por volar con VuelaVuela!', pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
              
              // Descargar
              doc.save(`pase-abordar-${flightData?.flightNumber}-${seatData.seatNumber}.pdf`);
            }}
            className={cn(
              "flex items-center gap-2 px-6 py-3",
              "bg-blue-600 hover:bg-blue-700 text-white",
              "font-semibold rounded-xl",
              "transition-all duration-200",
              "hover:scale-105 active:scale-95",
              "shadow-md hover:shadow-lg"
            )}
          >
            <Icon name="Download" sx={{ fontSize: 20 }} />
            Descargar PDF
          </button>
          
          <button
            onClick={() => {
              setShowPDF(false);
              router.push("/check-in/main");
            }}
            className={cn(
              "flex items-center gap-2 px-6 py-3",
              "bg-white hover:bg-gray-50 text-blue-600",
              "border-2 border-blue-600 hover:border-blue-700",
              "font-semibold rounded-xl",
              "transition-all duration-200",
              "hover:scale-105 active:scale-95",
              "shadow-md hover:shadow-lg"
            )}
          >
            <Icon name="Home" sx={{ fontSize: 20 }} />
            Volver al Check-In
          </button>
          
          <button
            onClick={() => {
              setShowPDF(false);
              router.push("/");
            }}
            className={cn(
              "flex items-center gap-2 px-6 py-3",
              "bg-gray-100 hover:bg-gray-200 text-gray-700",
              "border-2 border-gray-300 hover:border-gray-400",
              "font-semibold rounded-xl",
              "transition-all duration-200",
              "hover:scale-105 active:scale-95",
              "shadow-md hover:shadow-lg"
            )}
          >
            <Icon name="ArrowBack" sx={{ fontSize: 20 }} />
            Menú Principal
          </button>
        </Box>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header showCartButton={false} />
      <PDFModal />
      
      <Container maxWidth="xl" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4, pt: "120px", px: 4 }}>
        <Fade in timeout={800}>
          <Paper 
            elevation={12}
            sx={{
              borderRadius: '24px',
              background: '#ffffff',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              p: { xs: 4, sm: 5, md: 6 },
              width: '100%',
              mx: 'auto'
            }}
          >
            {/* Close Button */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "#1e40af", fontSize: { xs: "1.5rem", md: "2rem" } }}>
                Check-In - Vuelo {flightData?.flightNumber}
              </Typography>
              <IconButton onClick={() => router.push("/check-in/main")}>
                <Icon name="Close" />
              </IconButton>
            </Box>

            {/* Flight Header - Información Detallada */}
            <Card 
              variant="outlined"
              sx={{ 
                mb: 4,
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
                color: 'white',
                border: '2px solid',
                borderColor: 'primary.main',
                boxShadow: '0 8px 24px rgba(59, 130, 246, 0.25)'
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "start", mb: 3 }}>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: "bold", mb: 2, color: "white" }}>
                      {flightData?.flightNumber}
                    </Typography>
                    <Typography variant="h6" sx={{ mb: 2, color: "white", opacity: 0.95 }}>
                      {flightData?.route}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9, color: "white" }}>
                      📅 {flightData?.date}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9, color: "white" }}>
                      🕒 Salida: {flightData?.departureTime}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "right" }}>
                    {seatData.seatNumber && (
                      <Typography variant="body2" sx={{ opacity: 0.9, color: "white", mb: 0.5 }}>
                        Asiento: {seatData.seatNumber}
                      </Typography>
                    )}
                    <Typography variant="body2" sx={{ opacity: 0.9, color: "white" }}>
                      Clase: {flightData?.class}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Stepper */}
            <Stepper activeStep={activeStep} orientation="vertical" sx={{ mb: 4, '& .MuiStepContent-root': { pl: { xs: 2, md: 4 }, pr: { xs: 0, md: 2 } } }}>
              {steps.map((label, index) => (
                <Step key={label}>
                  <StepLabel
                    sx={{
                      "& .MuiStepLabel-label": {
                        fontSize: "0.875rem",
                        fontWeight: "500",
                      },
                    }}
                  >
                    {label}
                  </StepLabel>
                  {renderStepContent(index)}
                </Step>
              ))}
            </Stepper>

            {/* Navigation Buttons */}
            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 5, flexWrap: "wrap", gap: 3, pt: 3, borderTop: "2px solid #e5e7eb" }}>
              <button
                onClick={handleBack}
                className={cn(
                  "flex items-center gap-2 px-8 py-4",
                  "bg-gray-100 hover:bg-gray-200 text-gray-700",
                  "font-bold rounded-xl text-base",
                  "transition-all duration-200",
                  "hover:scale-105 active:scale-95",
                  "shadow-md hover:shadow-lg"
                )}
              >
                <Icon name="ArrowBack" sx={{ fontSize: 24 }} />
                {activeStep === 0 ? "Cancelar" : "Atrás"}
              </button>
              
              <button
                onClick={handleNext}
                disabled={!canProceed() || processing}
                className={cn(
                  "flex items-center gap-3 px-10 py-4",
                  activeStep === steps.length - 1
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-blue-600 hover:bg-blue-700",
                  "text-white font-bold rounded-xl",
                  "transition-all duration-200",
                  "hover:scale-105 active:scale-95",
                  "shadow-lg hover:shadow-xl",
                  "text-lg",
                  "disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                )}
              >
                {processing ? (
                  <CircularProgress size={20} color="inherit" />
                ) : activeStep === steps.length - 1 ? (
                  <Icon name="Download" sx={{ fontSize: 24 }} />
                ) : (
                  <Icon name="ArrowRight" sx={{ fontSize: 24 }} />
                )}
                {processing 
                  ? activeStep === steps.length - 1 
                    ? "Generando PDF..." 
                    : "Verificando..."
                  : activeStep === steps.length - 1 
                    ? "Generar Pase de Abordar"
                    : activeStep === 0
                    ? "Verificar Código"
                    : "Siguiente"
                }
              </button>
            </Box>
          </Paper>
        </Fade>
      </Container>
    </div>
  );
}

export default function CheckInProcessPage() {
  return (
    <Suspense fallback={
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <CircularProgress size={60} sx={{ color: "white", mb: 3 }} />
        <Typography variant="h6" sx={{ color: "white", textAlign: "center" }}>
          Iniciando proceso de check-in...
        </Typography>
      </Box>
    }>
      <CheckInProcessContent />
    </Suspense>
  );
}