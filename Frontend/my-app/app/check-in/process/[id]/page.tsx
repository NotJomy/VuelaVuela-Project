"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Fade,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Header, Icon } from "../../../../src/components";

// Styled Components
const GradientBackground = styled(Box)({
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)",
  display: "flex",
  flexDirection: "column",
});

const MainContainer = styled(Container)({
  flexGrow: 1,
  paddingTop: "32px",
  paddingBottom: "32px",
});

const ProcessCard = styled(Paper)({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  padding: "32px",
  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
});

const FlightInfoCard = styled(Card)({
  marginBottom: "24px",
  borderRadius: "16px",
  background: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",
  color: "white",
});

const ActionButton = styled(Button)({
  padding: "16px 32px",
  fontSize: "1.1rem",
  fontWeight: "600",
  borderRadius: "12px",
  textTransform: "none",
  marginTop: "24px",
});

const steps = [
  'Verificación de vuelo',
  'Selección de asiento',
  'Confirmación'
];

export default function CheckInProcessPage() {
  const router = useRouter();
  const params = useParams();
  const flightId = params?.id;
  
  const [flight, setFlight] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    // Simular carga de datos del vuelo
    // En una implementación real, aquí harías una llamada a la API con el flightId
    const simulateFlight = {
      id: flightId,
      flightNumber: `VV-${flightId}`,
      route: "Cartagena → Pereira",
      origin: "Cartagena",
      destination: "Pereira", 
      date: "23 de noviembre de 2025",
      departureTime: "13:25",
      arrivalTime: "15:10",
      class: "Económica",
      terminal: "Terminal 1",
      gate: "A12",
      passenger: "Jonathan Morales",
      document: "1287237801",
      seat: "12A"
    };

    setTimeout(() => {
      setFlight(simulateFlight);
      setLoading(false);
    }, 1000);
  }, [flightId]);

  const handleBackClick = () => {
    router.push('/check-in/main');
  };

  const handleNextStep = () => {
    if (activeStep === 0) {
      // Ir a selección de asiento
      setActiveStep(1);
    } else if (activeStep === 1) {
      // Ir a confirmación
      setActiveStep(2);
    } else {
      // Completar check-in
      router.push('/check-in/confirmation');
    }
  };

  const handleSeatSelection = () => {
    router.push('/check-in/seat-selection');
  };

  if (loading) {
    return (
      <GradientBackground>
        <Header showCartButton={false} showReserveButton={false} />
        <MainContainer maxWidth="lg">
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="400px">
            <CircularProgress size={60} sx={{ color: "white", mb: 2 }} />
            <Typography variant="h6" color="white">Cargando información del vuelo...</Typography>
          </Box>
        </MainContainer>
      </GradientBackground>
    );
  }

  if (!flight) {
    return (
      <GradientBackground>
        <Header showCartButton={false} showReserveButton={false} />
        <MainContainer maxWidth="lg">
          <ProcessCard>
            <Alert severity="error" sx={{ borderRadius: "12px" }}>
              No se pudo cargar la información del vuelo.
            </Alert>
            <Button onClick={handleBackClick} sx={{ mt: 2 }}>
              Volver al Check-In
            </Button>
          </ProcessCard>
        </MainContainer>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <Header showCartButton={false} showReserveButton={false} />
      
      <MainContainer maxWidth="lg">
        <Fade in timeout={800}>
          <ProcessCard>
            {/* Header */}
            <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
              <Button
                onClick={handleBackClick}
                startIcon={<Icon name="ArrowBack" />}
                sx={{
                  color: "#64748b",
                  "&:hover": { backgroundColor: "rgba(100, 116, 139, 0.1)" }
                }}
              >
                Volver
              </Button>
              <Box sx={{ ml: 2 }}>
                <Typography variant="h4" sx={{ fontWeight: "bold", color: "#1e3a8a" }}>
                  Check-In en Progreso
                </Typography>
                <Typography variant="body1" sx={{ color: "#64748b" }}>
                  Completa tu check-in para el vuelo {flight.flightNumber}
                </Typography>
              </Box>
            </Box>

            {/* Stepper */}
            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {/* Flight Information */}
            <FlightInfoCard>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: "bold", mb: 2 }}>
                      {flight.flightNumber}
                    </Typography>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      {flight.route}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      📅 {flight.date}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      🕒 Salida: {flight.departureTime} • Llegada: {flight.arrivalTime}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      👤 Pasajero: {flight.passenger}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "right" }}>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Terminal: {flight.terminal}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Puerta: {flight.gate}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Asiento: {flight.seat}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Clase: {flight.class}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </FlightInfoCard>

            {/* Step Content */}
            {activeStep === 0 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 2, color: "#374151" }}>
                  Verificación de Información
                </Typography>
                <Alert severity="success" sx={{ mb: 3, borderRadius: "12px" }}>
                  ✅ Información del vuelo verificada correctamente
                </Alert>
                <Typography variant="body1" sx={{ color: "#64748b", mb: 3 }}>
                  Hemos confirmado tu reserva y los detalles del vuelo. Puedes continuar con el proceso de check-in.
                </Typography>
              </Box>
            )}

            {activeStep === 1 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 2, color: "#374151" }}>
                  Selección de Asiento
                </Typography>
                <Typography variant="body1" sx={{ color: "#64748b", mb: 3 }}>
                  Tu asiento actual es {flight.seat}. ¿Deseas cambiarlo o continuar con este asiento?
                </Typography>
                <Box sx={{ display: "flex", gap: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={handleSeatSelection}
                    startIcon={<Icon name="EventSeat" />}
                  >
                    Cambiar Asiento
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleNextStep}
                    startIcon={<Icon name="Check" />}
                  >
                    Mantener Asiento {flight.seat}
                  </Button>
                </Box>
              </Box>
            )}

            {activeStep === 2 && (
              <Box>
                <Typography variant="h6" sx={{ mb: 2, color: "#374151" }}>
                  Confirmación Final
                </Typography>
                <Alert severity="info" sx={{ mb: 3, borderRadius: "12px" }}>
                  📱 Tu tarjeta de embarque se enviará por correo electrónico y estará disponible para descarga
                </Alert>
                <Typography variant="body1" sx={{ color: "#64748b", mb: 3 }}>
                  Revisa que toda la información sea correcta antes de completar tu check-in.
                </Typography>
              </Box>
            )}

            {/* Actions */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Box>
                {activeStep > 0 && (
                  <Button
                    onClick={() => setActiveStep(activeStep - 1)}
                    startIcon={<Icon name="ArrowBack" />}
                  >
                    Anterior
                  </Button>
                )}
              </Box>
              <ActionButton
                variant="contained"
                color="primary"
                onClick={handleNextStep}
                startIcon={
                  activeStep === 2 ? <Icon name="CheckCircle" /> : <Icon name="ArrowForward" />
                }
              >
                {activeStep === 2 ? "Completar Check-In" : "Continuar"}
              </ActionButton>
            </Box>
          </ProcessCard>
        </Fade>
      </MainContainer>
    </GradientBackground>
  );
}