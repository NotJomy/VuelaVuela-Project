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
  TextField,
  Fade,
  Alert,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Header, Icon } from "../../../../src/components";
import { useAuth } from "../../../../src/contexts/AuthContext";

// Styled Components
const GradientBackground = styled(Box)({
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)",
  display: "flex",
  flexDirection: "column",
});

const ProcessCard = styled(Paper)({
  backgroundColor: "rgba(255, 255, 255, 0.98)",
  backdropFilter: "blur(20px)",
  borderRadius: "20px",
  padding: "32px",
  maxWidth: "600px",
  width: "100%",
  margin: "0 auto",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
});

const FlightHeader = styled(Box)({
  backgroundColor: "#f8fafc",
  borderRadius: "12px",
  padding: "20px",
  marginBottom: "24px",
  border: "1px solid #e2e8f0",
});

const StepContent = styled(Box)({
  backgroundColor: "#f0f9ff",
  borderRadius: "12px",
  padding: "20px",
  marginTop: "16px",
  marginBottom: "24px",
});

const NextButton = styled(Button)({
  backgroundColor: "#1e40af",
  color: "white",
  fontWeight: "600",
  borderRadius: "8px",
  textTransform: "none",
  padding: "12px 32px",
  fontSize: "1rem",
  boxShadow: "0 4px 12px rgba(30, 64, 175, 0.3)",
  "&:hover": {
    backgroundColor: "#1e3a8a",
    boxShadow: "0 6px 16px rgba(30, 58, 138, 0.4)",
  },
  "&:disabled": {
    backgroundColor: "#9ca3af",
    boxShadow: "none",
  },
});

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
}

interface PassengerData {
  name: string;
  email: string;
  phone: string;
}

const steps = ["Pasajero", "Asiento", "Equipaje", "Confirmar"];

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
  });
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const flightId = searchParams.get("flightId");

  useEffect(() => {
    const loadFlightData = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock flight data based on flightId
        const mockFlightData: FlightData = {
          id: flightId || "1",
          flightNumber: "VV-4521",
          route: "Pereira → Frankfurt",
          origin: "Pereira",
          destination: "Frankfurt",
          date: "05 de Septiembre de 2024",
          departureTime: "13:10",
          duration: "11h 45m",
          aircraft: "Boeing 787",
          class: "Estándar",
          terminal: "T2",
          gate: "A12",
        };

        const mockPassengerData: PassengerData = {
          name: user?.nombre || "Juan Pérez García",
          email: user?.email || "juan.perez@email.com",
          phone: "+57 300 123 4567",
        };

        setFlightData(mockFlightData);
        setPassengerData(mockPassengerData);
      } catch (err) {
        setError("Error al cargar los datos del vuelo");
      } finally {
        setLoading(false);
      }
    };

    if (flightId && user) {
      loadFlightData();
    } else if (!flightId) {
      router.push("/check-in/online");
    } else if (!user) {
      router.push("/password/login");
    }
  }, [flightId, user, router]);

  const handleNext = async () => {
    if (activeStep === steps.length - 1) {
      // Final step - complete check-in
      setProcessing(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 2000));
        router.push(`/check-in/confirmation?flightId=${flightId}`);
      } catch (err) {
        setError("Error al completar el check-in");
        setProcessing(false);
      }
    } else {
      setActiveStep(prevStep => prevStep + 1);
    }
  };

  const handleBack = () => {
    if (activeStep === 0) {
      router.push("/check-in/online");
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

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <StepContent>
            <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2 }}>
              Información del Pasajero
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
              Verifica que tus datos sean correctos antes de continuar
            </Typography>
            
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <TextField
                label="Nombre Completo"
                value={passengerData.name}
                onChange={handlePassengerDataChange("name")}
                fullWidth
                InputProps={{
                  startAdornment: <Icon name="Person" sx={{ color: "#64748b", mr: 1 }} />,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                  },
                }}
              />
              
              <TextField
                label="Correo Electrónico"
                value={passengerData.email}
                onChange={handlePassengerDataChange("email")}
                fullWidth
                type="email"
                InputProps={{
                  startAdornment: <Icon name="Email" sx={{ color: "#64748b", mr: 1 }} />,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                  },
                }}
              />
              
              <TextField
                label="Teléfono"
                value={passengerData.phone}
                onChange={handlePassengerDataChange("phone")}
                fullWidth
                InputProps={{
                  startAdornment: <Icon name="LocationOn" sx={{ color: "#64748b", mr: 1 }} />,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                  },
                }}
              />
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
              Tu asiento ha sido asignado automáticamente
            </Typography>
            
            <Box sx={{ 
              backgroundColor: "white", 
              borderRadius: "8px", 
              p: 3, 
              border: "2px solid #e5e7eb",
              textAlign: "center"
            }}>
              <Icon name="FlightTakeoff" sx={{ fontSize: "3rem", color: "#1e40af", mb: 2 }} />
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "#1e40af", mb: 1 }}>
                12A
              </Typography>
              <Typography variant="body2" sx={{ color: "#64748b" }}>
                Asiento asignado automáticamente
              </Typography>
              <Typography variant="caption" sx={{ color: "#64748b", display: "block", mt: 1 }}>
                Ventana • Clase Estándar
              </Typography>
            </Box>
            
            <Alert severity="info" sx={{ mt: 2, borderRadius: "8px" }}>
              <Typography variant="body2">
                Si deseas cambiar tu asiento, puedes hacerlo en el aeropuerto o contactar a nuestro servicio al cliente.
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
              Confirma tu equipaje para este vuelo
            </Typography>
            
            <Box sx={{ 
              backgroundColor: "white", 
              borderRadius: "8px", 
              p: 3, 
              border: "2px solid #e5e7eb" 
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
              
              <Typography variant="caption" sx={{ color: "#64748b", display: "block", mt: 2 }}>
                * Equipaje adicional puede ser añadido en el aeropuerto
              </Typography>
            </Box>
          </StepContent>
        );
      
      case 3:
        return (
          <StepContent>
            <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2 }}>
              Confirmar Check-in
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
              Revisa todos los detalles antes de confirmar
            </Typography>
            
            <Box sx={{ 
              backgroundColor: "white", 
              borderRadius: "8px", 
              p: 3, 
              border: "2px solid #e5e7eb" 
            }}>
              <Typography variant="subtitle1" sx={{ fontWeight: "600", mb: 2 }}>
                Resumen del check-in:
              </Typography>
              
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 2 }}>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Pasajero
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    {passengerData.name}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Asiento
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    12A
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Email
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    {passengerData.email}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    Equipaje
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: "500" }}>
                    Incluido
                  </Typography>
                </Box>
              </Box>
            </Box>
            
            <Alert severity="success" sx={{ mt: 2, borderRadius: "8px" }}>
              <Typography variant="body2">
                <strong>¡Todo listo!</strong> Al confirmar, recibirás tu pase de abordar por email.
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
      <GradientBackground>
        <Header showCartButton={false} showReserveButton={false} />
        <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
          <Box sx={{ textAlign: "center", width: "100%" }}>
            <CircularProgress size={60} sx={{ color: "white", mb: 3 }} />
            <Typography variant="h6" sx={{ color: "white" }}>
              Cargando información del vuelo...
            </Typography>
          </Box>
        </Container>
      </GradientBackground>
    );
  }

  if (error) {
    return (
      <GradientBackground>
        <Header showCartButton={false} showReserveButton={false} />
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
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <Header showCartButton={false} showReserveButton={false} />
      
      <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
        <Fade in timeout={800}>
          <ProcessCard>
            {/* Close Button */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1e40af" }}>
                Check-In - Vuelo {flightData?.flightNumber}
              </Typography>
              <IconButton onClick={() => router.push("/check-in/online")}>
                <Icon name="X" />
              </IconButton>
            </Box>

            {/* Flight Header */}
            <FlightHeader>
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
            </FlightHeader>

            {/* Stepper */}
            <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
              {steps.map((label) => (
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
                </Step>
              ))}
            </Stepper>

            {/* Step Content */}
            {renderStepContent(activeStep)}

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
              
              <NextButton
                onClick={handleNext}
                disabled={processing}
                startIcon={
                  processing ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : activeStep === steps.length - 1 ? (
                    <Icon name="CheckCircle" />
                  ) : (
                    <Icon name="ArrowRight" />
                  )
                }
              >
                {processing 
                  ? "Procesando..." 
                  : activeStep === steps.length - 1 
                    ? "Continuar a Selección de Asiento"
                    : "Siguiente"
                }
              </NextButton>
            </Box>
          </ProcessCard>
        </Fade>
      </Container>
    </GradientBackground>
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