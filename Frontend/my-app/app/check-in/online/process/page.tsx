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
  viajeros?: Array<{
    numerosilla: string;
    nombres: string;
    apellidos: string;
    documento: string;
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
          const flightInfo: FlightData = {
            id: foundFlight.id,
            flightNumber: foundFlight.flightNumber || `VV-${foundFlight.id}`,
            route: foundFlight.route || `${foundFlight.origen} → ${foundFlight.destino}`,
            origin: foundFlight.origen || foundFlight.origin,
            destination: foundFlight.destino || foundFlight.destination,
            date: foundFlight.fecha || foundFlight.date,
            departureTime: foundFlight.horaSalida || foundFlight.departureTime,
            duration: foundFlight.duration || "2h 30m",
            aircraft: "Boeing 737",
            class: foundFlight.clase || "Económica", 
            terminal: "Terminal 1",
            gate: "A12",
            codigoReserva: foundFlight.codigoReserva,
            codigoCompra: foundFlight.codigoCompra,
            viajeros: foundFlight.viajeros || [], // Incluir información de viajeros
          };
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
            const userSeat = foundFlight.viajeros[0].numerosilla;
            if (userSeat) {
              const row = parseInt(userSeat.slice(1));
              const column = userSeat.charAt(0);
              const seatType = (row <= 5 && ['A', 'B', 'C', 'D', 'E', 'F'].includes(column)) ? 'premium' : 'economy';
              
              const originalSeatData = {
                seatNumber: userSeat,
                seatType: seatType,
                hasChanged: false
              };
              
              console.log('🪑 Estableciendo asiento original:', originalSeatData);
              setSeatData(originalSeatData as SeatData);
            }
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
            terminal: "T2",
            gate: "A12",
          };
          setFlightData(mockFlightData);
        }

        // Datos del pasajero
        const mockPassengerData: PassengerData = {
          name: user?.nombre || user?.usuario || "Pasajero",
          email: user?.correo || "pasajero@email.com",
          phone: "+57 300 123 4567",
          documentNumber: "12345678",
        };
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
    // Redirigir a la página de selección de asientos
    const currentUrl = window.location.href;
    sessionStorage.setItem('checkInReturnUrl', currentUrl);
    sessionStorage.setItem('checkInFlightId', flightId || '');
    router.push('/seleccion-asiento');
  };

  const handleBaggageSelection = () => {
    // Redirigir a la página de equipaje
    const currentUrl = window.location.href;
    sessionStorage.setItem('checkInReturnUrl', currentUrl);
    sessionStorage.setItem('checkInFlightId', flightId || '');
    router.push('/equipaje');
  };

  const generatePDF = async () => {
    setProcessing(true);
    try {
      // Simular generación de PDF
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // En una implementación real, aquí se generaría el PDF
      console.log('✅ Generando pasabordo PDF para:', {
        flight: flightData,
        passenger: passengerData,
        seat: seatData,
        baggage: baggageData
      });
      
      // Limpiar datos guardados del check-in al completar
      sessionStorage.removeItem('checkInSeatData');
      sessionStorage.removeItem('checkInFlightData');
      sessionStorage.removeItem('checkInStep');
      
      setShowPDF(true);
    } catch (err) {
      console.error('❌ Error al generar el pasabordo:', err);
      setError("Error al generar el pasabordo");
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
          // Determinar tipo basado en la fila y columna
          const row = parseInt(selectedSeat.slice(1));
          const column = selectedSeat.charAt(0);
          // Filas 1-5 y columnas A-F son premium
          seatType = (row <= 5 && ['A', 'B', 'C', 'D', 'E', 'F'].includes(column)) ? 'premium' : 'economy';
          console.log('🔄 Calculando tipo de asiento:', { row, column, seatType });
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
            <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2 }}>
              Verificación del Tiquete
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
              Ingresa el código de tu tiquete para continuar con el check-in
            </Typography>
            
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <TextField
                label="Código del Tiquete"
                value={ticketCode}
                onChange={(e) => setTicketCode(e.target.value)}
                fullWidth
                placeholder="Ej: VV123456789"
                InputProps={{
                  startAdornment: <Icon name="Key" sx={{ color: "#64748b", mr: 1 }} />,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                  },
                }}
              />
              
              {flightData?.codigoReserva && (
                <Alert severity="info" sx={{ borderRadius: "8px" }}>
                  <Typography variant="body2">
                    <strong>Código de Reserva:</strong> {flightData.codigoReserva}
                  </Typography>
                </Alert>
              )}
              
              {flightData?.codigoCompra && (
                <Alert severity="info" sx={{ borderRadius: "8px" }}>
                  <Typography variant="body2">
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
            <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2 }}>
              Selección de Asiento
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
              {seatData.seatNumber 
                ? "Asiento seleccionado correctamente" 
                : "Selecciona tu asiento preferido para el vuelo"
              }
            </Typography>
            
            {seatData.seatNumber ? (
              <Box sx={{ 
                backgroundColor: "white", 
                borderRadius: "8px", 
                p: 3, 
                border: "2px solid #22c55e",
                textAlign: "center"
              }}>
                <Icon name="Person" sx={{ fontSize: "3rem", color: "#22c55e", mb: 2 }} />
                <Typography variant="h4" sx={{ fontWeight: "bold", color: "#1e40af", mb: 1 }}>
                  {seatData.seatNumber}
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b" }}>
                  Asiento {seatData.seatType === 'premium' ? 'Premium' : 'Económico'} seleccionado
                </Typography>
                <Typography variant="caption" sx={{ color: "#64748b", display: "block", mt: 1 }}>
                  {seatData.seatNumber.charAt(0) >= 'A' && seatData.seatNumber.charAt(0) <= 'C' ? 'Ventana' : 
                   seatData.seatNumber.charAt(0) >= 'D' && seatData.seatNumber.charAt(0) <= 'F' ? 'Pasillo' : 'Centro'}
                </Typography>
                
                <Button
                  variant="outlined"
                  onClick={() => {
                    // Guardar estado actual y navegar a selección de asientos
                    sessionStorage.setItem('checkInFlightData', JSON.stringify(flightData));
                    sessionStorage.setItem('checkInStep', activeStep.toString());
                    sessionStorage.setItem('checkInReturnUrl', window.location.href);
                    router.push(`/seleccion-asiento?flightId=${flightData?.id}&returnTo=checkin`);
                  }}
                  sx={{ mt: 2, borderRadius: "8px", textTransform: "none" }}
                >
                  Cambiar asiento
                </Button>
              </Box>
            ) : (
              <Box sx={{ 
                backgroundColor: "white", 
                borderRadius: "8px", 
                p: 3, 
                border: "2px dashed #e5e7eb",
                textAlign: "center"
              }}>
                <Icon name="Person" sx={{ fontSize: "3rem", color: "#94a3b8", mb: 2 }} />
                <Typography variant="h6" sx={{ color: "#64748b", mb: 2 }}>
                  Sin asiento asignado
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
                  Selecciona tu asiento preferido
                </Typography>
                
                <Button
                  variant="contained"
                  onClick={() => {
                    // Guardar estado actual y navegar a selección de asientos
                    sessionStorage.setItem('checkInFlightData', JSON.stringify(flightData));
                    sessionStorage.setItem('checkInStep', activeStep.toString());
                    sessionStorage.setItem('checkInReturnUrl', window.location.href);
                    router.push(`/seleccion-asiento?flightId=${flightData?.id}&returnTo=checkin`);
                  }}
                  sx={{ 
                    backgroundColor: "#1e40af",
                    borderRadius: "8px", 
                    textTransform: "none",
                    px: 4,
                    py: 1.5
                  }}
                >
                  Seleccionar Asiento
                </Button>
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
            <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2 }}>
              Equipaje
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
              Gestiona tu equipaje para este vuelo
            </Typography>
            
            <Box sx={{ 
              backgroundColor: "white", 
              borderRadius: "8px", 
              p: 3, 
              border: "2px solid #e5e7eb",
              mb: 2
            }}>
              <Typography variant="subtitle1" sx={{ fontWeight: "600", mb: 2 }}>
                Equipaje incluido:
              </Typography>
              
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <Icon name="CheckCircle" sx={{ color: "#22c55e", mr: 1 }} />
                <Typography variant="body2">
                  1 equipaje de mano (8kg)
                </Typography>
              </Box>
              
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <Icon name="CheckCircle" sx={{ color: "#22c55e", mr: 1 }} />
                <Typography variant="body2">
                  1 equipaje facturado (23kg)
                </Typography>
              </Box>
            </Box>

            {baggageData.quantity > 0 && (
              <Box sx={{ 
                backgroundColor: "#f0f9ff", 
                borderRadius: "8px", 
                p: 3, 
                border: "2px solid #0ea5e9",
                mb: 2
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
            <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2 }}>
              Confirmar Check-in
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
              Revisa todos los detalles antes de generar tu pase de abordar
            </Typography>
            
            {/* Información del vuelo */}
            <Box sx={{ 
              backgroundColor: "white", 
              borderRadius: "8px", 
              p: 3, 
              border: "2px solid #e5e7eb",
              mb: 2
            }}>
              <Typography variant="subtitle1" sx={{ fontWeight: "600", mb: 2 }}>
                Información del vuelo:
              </Typography>
              
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 2 }}>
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
                    Ruta
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    {flightData?.route}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Fecha y Hora
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    {flightData?.date} - {flightData?.departureTime}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Terminal
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    {flightData?.terminal} - Puerta {flightData?.gate}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Resumen del check-in */}
            <Box sx={{ 
              backgroundColor: "white", 
              borderRadius: "8px", 
              p: 3, 
              border: "2px solid #e5e7eb",
              mb: 2
            }}>
              <Typography variant="subtitle1" sx={{ fontWeight: "600", mb: 2 }}>
                Resumen del check-in:
              </Typography>
              
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Código de Tiquete
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    {ticketCode}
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
                Asiento
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: "500" }}>
                {seatData.seatNumber}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ color: "#64748b" }}>
                Embarque
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: "500" }}>
                Terminal 1 - Puerta A5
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

        <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
          <Button
            variant="contained"
            onClick={() => {
              // Simular descarga del PDF
              const element = document.createElement('a');
              element.setAttribute('href', 'data:text/plain;charset=utf-8,' + 
                encodeURIComponent(`PASE DE ABORDAR\n\nVuelo: ${flightData?.flightNumber}\nAsiento: ${seatData.seatNumber}\nCódigo: ${ticketCode}`));
              element.setAttribute('download', `pase-abordar-${flightData?.flightNumber}.txt`);
              element.style.display = 'none';
              document.body.appendChild(element);
              element.click();
              document.body.removeChild(element);
            }}
            sx={{
              backgroundColor: "#1e40af",
              borderRadius: "8px",
              textTransform: "none"
            }}
            startIcon={<Icon name="Download" />}
          >
            Descargar PDF
          </Button>
          
          <Button
            variant="outlined"
            onClick={() => {
              setShowPDF(false);
              router.push("/flights");
            }}
            sx={{ borderRadius: "8px", textTransform: "none" }}
          >
            Ver mis vuelos
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 flex flex-col">
      <Header showCartButton={false} />
      <PDFModal />
      
      <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
        <Fade in timeout={800}>
          <Paper className="bg-white/98 backdrop-blur-xl rounded-3xl p-8 max-w-2xl w-full mx-auto border border-white/20 shadow-2xl">
            {/* Close Button */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1e40af" }}>
                Check-In - Vuelo {flightData?.flightNumber}
              </Typography>
              <IconButton onClick={() => router.push("/check-in/main")}>
                <Icon name="Close" />
              </IconButton>
            </Box>

            {/* Flight Header */}
            <div className="bg-slate-50 rounded-xl p-5 mb-6 border border-slate-200">
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                    {flightData?.route}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    {flightData?.date} • {flightData?.departureTime}
                  </Typography>
                </Box>
                <Icon name="FlightTakeoff" sx={{ fontSize: "2rem", color: "#1e40af" }} />
              </Box>
            </div>

            {/* Stepper */}
            <Stepper activeStep={activeStep} orientation="vertical" sx={{ mb: 3 }}>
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
            <Box sx={{ display: "flex", justifyContent: "space-between", mt: 3 }}>
              <Button
                onClick={handleBack}
                sx={{
                  color: "#64748b",
                  textTransform: "none",
                  fontWeight: "500",
                }}
              >
                {activeStep === 0 ? "Cancelar" : "Atrás"}
              </Button>
              
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={!canProceed() || processing}
                className="bg-blue-900 text-white font-semibold rounded-xl normal-case py-3 px-8 text-base shadow-lg hover:bg-blue-800 hover:shadow-xl transition-all disabled:bg-gray-400 disabled:shadow-none"
                startIcon={
                  processing ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : activeStep === steps.length - 1 ? (
                    <Icon name="Download" />
                  ) : (
                    <Icon name="ArrowRight" />
                  )
                }
              >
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
              </Button>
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