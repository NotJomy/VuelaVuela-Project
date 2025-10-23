"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Card,
  CardContent,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Header, Icon } from "../../../src/components";
import { TailwindStyles } from "../../../src/styles/tailwind-components";

// Styled Components
const GradientBackground = styled(Box)({
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)",
  display: "flex",
  flexDirection: "column",
});

const CheckInContainer = styled(Container)({
  flexGrow: 1,
  paddingTop: "24px",
  paddingBottom: "24px",
});

const FlightInfoCard = styled(Paper)({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "16px",
  padding: "24px",
  marginBottom: "24px",
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
});

const SeatSelectionCard = styled(Paper)({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "16px",
  padding: "24px",
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
});

const SuccessCard = styled(Paper)({
  backgroundColor: "rgba(34, 197, 94, 0.1)",
  backdropFilter: "blur(20px)",
  borderRadius: "16px",
  padding: "32px",
  textAlign: "center",
  boxShadow: "0 8px 32px rgba(34, 197, 94, 0.2)",
  border: "1px solid rgba(34, 197, 94, 0.3)",
});

function SeatSelectionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [checkInComplete, setCheckInComplete] = useState(false);
  const [flightData, setFlightData] = useState<any>(null);
  const [error, setError] = useState("");

  // Obtener parámetros de la URL
  const codigo = searchParams.get("codigo");
  const documento = searchParams.get("documento");
  const checkInMethod = codigo ? "codigo" : "documento";
  const checkInValue = codigo || documento;

  useEffect(() => {
    const loadFlightData = async () => {
      try {
        // Simular carga de datos del vuelo
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Datos simulados del vuelo
        const mockFlightData = {
          reservationCode: codigo || "ABC123XYZ",
          passenger: {
            name: "Juan Carlos Pérez",
            document: documento || "12345678",
            email: "juan.perez@email.com"
          },
          flight: {
            number: "VV-1234",
            route: "Pereira → Bogotá",
            origin: "Pereira (PEI)",
            destination: "Bogotá (BOG)",
            date: "2025-10-25",
            time: "14:30",
            gate: "A12",
            seat: "12A",
            class: "Económica"
          },
          checkInTime: new Date().toLocaleString('es-ES')
        };

        setFlightData(mockFlightData);
      } catch (err) {
        setError("Error al cargar los datos del vuelo");
      } finally {
        setLoading(false);
      }
    };

    if (checkInValue) {
      loadFlightData();
    } else {
      router.push("/check-in");
    }
  }, [checkInValue, codigo, documento, router]);

  const handleCompleteCheckIn = async () => {
    setLoading(true);
    try {
      // Simular finalización del check-in
      await new Promise(resolve => setTimeout(resolve, 2000));
      setCheckInComplete(true);
    } catch (err) {
      setError("Error al completar el check-in");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToHome = () => {
    router.push("/");
  };

  const handlePrintBoardingPass = () => {
    // Aquí iría la lógica para imprimir o descargar el pase de abordar
    alert("Funcionalidad de impresión próximamente disponible");
  };

  if (loading && !flightData) {
    return (
      <GradientBackground>
        <Header showCartButton={false} showReserveButton={false} />
        <CheckInContainer maxWidth="md">
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "60vh",
            }}
          >
            <CircularProgress size={60} sx={{ color: "white", mb: 3 }} />
            <Typography variant="h6" sx={{ color: "white", textAlign: "center" }}>
              Procesando check-in...
            </Typography>
            <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)", textAlign: "center", mt: 1 }}>
              Por favor espere mientras verificamos su información
            </Typography>
          </Box>
        </CheckInContainer>
      </GradientBackground>
    );
  }

  if (error) {
    return (
      <GradientBackground>
        <Header showCartButton={false} showReserveButton={false} />
        <CheckInContainer maxWidth="md">
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3, 
              borderRadius: "12px",
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)"
            }}
            action={
              <Button onClick={() => router.push("/check-in")} color="inherit" size="small">
                Intentar de nuevo
              </Button>
            }
          >
            {error}
          </Alert>
        </CheckInContainer>
      </GradientBackground>
    );
  }

  if (checkInComplete) {
    return (
      <GradientBackground>
        <Header showCartButton={false} showReserveButton={false} />
        <CheckInContainer maxWidth="md">
          <SuccessCard>
            <Box sx={{ mb: 3 }}>
              <Icon 
                name="CheckCircle" 
                sx={{ 
                  fontSize: "4rem", 
                  color: "#22c55e",
                  mb: 2
                }} 
              />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: "bold", color: "#16a34a", mb: 2 }}>
              ¡Check-in Completado!
            </Typography>
            <Typography variant="body1" sx={{ color: "#374151", mb: 4, lineHeight: 1.6 }}>
              Su check-in ha sido procesado exitosamente. Ya puede dirigirse al aeropuerto.
            </Typography>
            
            <Box sx={{ display: "flex", gap: 2, justifyContent: "center", flexWrap: "wrap" }}>
              <Button
                variant="contained"
                startIcon={<Icon name="Download" />}
                onClick={handlePrintBoardingPass}
                sx={{
                  backgroundColor: "#22c55e",
                  "&:hover": { backgroundColor: "#16a34a" },
                  borderRadius: "8px",
                  textTransform: "none",
                  fontWeight: "600"
                }}
              >
                Descargar Pase de Abordar
              </Button>
              <Button
                variant="outlined"
                startIcon={<Icon name="Home" />}
                onClick={handleBackToHome}
                sx={{
                  borderColor: "#22c55e",
                  color: "#22c55e",
                  "&:hover": { 
                    borderColor: "#16a34a",
                    backgroundColor: "rgba(34, 197, 94, 0.1)"
                  },
                  borderRadius: "8px",
                  textTransform: "none",
                  fontWeight: "600"
                }}
              >
                Volver al Inicio
              </Button>
            </Box>
          </SuccessCard>
        </CheckInContainer>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <Header showCartButton={false} showReserveButton={false} />
      <CheckInContainer maxWidth="md">
        {/* Flight Information Card */}
        <FlightInfoCard>
          <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
            <Icon name="FlightTakeoff" sx={{ fontSize: "2rem", color: "#1e40af", mr: 2 }} />
            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1e3a8a" }}>
              Información del Vuelo
            </Typography>
          </Box>
          
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3 }}>
            <Box>
              <Typography variant="subtitle2" sx={{ color: "#64748b", mb: 1 }}>
                Pasajero
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: "600", color: "#374151", mb: 2 }}>
                {flightData?.passenger.name}
              </Typography>
              
              <Typography variant="subtitle2" sx={{ color: "#64748b", mb: 1 }}>
                Código de Reserva
              </Typography>
              <Chip 
                label={flightData?.reservationCode}
                sx={{ 
                  backgroundColor: "#dbeafe", 
                  color: "#1e40af",
                  fontWeight: "bold",
                  mb: 2
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="subtitle2" sx={{ color: "#64748b", mb: 1 }}>
                Vuelo
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: "600", color: "#374151", mb: 1 }}>
                {flightData?.flight.number}
              </Typography>
              <Typography variant="body1" sx={{ color: "#64748b", mb: 2 }}>
                {flightData?.flight.route}
              </Typography>
              
              <Typography variant="subtitle2" sx={{ color: "#64748b", mb: 1 }}>
                Fecha y Hora
              </Typography>
              <Typography variant="body1" sx={{ color: "#374151", fontWeight: "500" }}>
                {flightData?.flight.date} - {flightData?.flight.time}
              </Typography>
            </Box>
          </Box>
          
          <Divider sx={{ my: 3 }} />
          
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "1fr 1fr 1fr" }, gap: 2 }}>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="subtitle2" sx={{ color: "#64748b" }}>
                Asiento
              </Typography>
              <Typography variant="h6" sx={{ color: "#1e40af", fontWeight: "bold" }}>
                {flightData?.flight.seat}
              </Typography>
            </Box>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="subtitle2" sx={{ color: "#64748b" }}>
                Puerta
              </Typography>
              <Typography variant="h6" sx={{ color: "#1e40af", fontWeight: "bold" }}>
                {flightData?.flight.gate}
              </Typography>
            </Box>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="subtitle2" sx={{ color: "#64748b" }}>
                Clase
              </Typography>
              <Typography variant="h6" sx={{ color: "#1e40af", fontWeight: "bold" }}>
                {flightData?.flight.class}
              </Typography>
            </Box>
          </Box>
        </FlightInfoCard>

        {/* Seat Selection or Confirmation Card */}
        <SeatSelectionCard>
          <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1e3a8a", mb: 2 }}>
            Confirmación de Check-in
          </Typography>
          
          <Alert severity="info" sx={{ mb: 3, borderRadius: "8px" }}>
            <Typography variant="body2">
              Su asiento <strong>{flightData?.flight.seat}</strong> ha sido confirmado automáticamente. 
              Si desea cambiar de asiento, puede hacerlo en el aeropuerto o contactar a nuestro servicio al cliente.
            </Typography>
          </Alert>

          <Card sx={{ mb: 3, backgroundColor: "#f8fafc" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: "600", color: "#374151", mb: 2 }}>
                Resumen del Check-in
              </Typography>
              
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                <Typography variant="body2" sx={{ color: "#64748b" }}>
                  Método utilizado:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: "500" }}>
                  {checkInMethod === "codigo" ? "Código de Reserva" : "Número de Documento"}
                </Typography>
              </Box>
              
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                <Typography variant="body2" sx={{ color: "#64748b" }}>
                  Valor ingresado:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: "500" }}>
                  {checkInValue}
                </Typography>
              </Box>
              
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ color: "#64748b" }}>
                  Hora de check-in:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: "500" }}>
                  {flightData?.checkInTime}
                </Typography>
              </Box>
            </CardContent>
          </Card>

          <Alert severity="success" sx={{ mb: 3, borderRadius: "8px" }}>
            <Typography variant="body2">
              <strong>¡Todo listo!</strong> Recuerde presentarse en el aeropuerto al menos 2 horas antes 
              de su vuelo doméstico con su documento de identidad.
            </Typography>
          </Alert>

          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleCompleteCheckIn}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Icon name="CheckCircle" />}
            sx={{
              backgroundColor: "#1e40af",
              "&:hover": { backgroundColor: "#1e3a8a" },
              borderRadius: "12px",
              padding: "12px",
              fontSize: "1.1rem",
              fontWeight: "600",
              textTransform: "none",
              boxShadow: "0 4px 12px rgba(30, 64, 175, 0.3)",
            }}
          >
            {loading ? "Completando Check-in..." : "Completar Check-in"}
          </Button>
        </SeatSelectionCard>
      </CheckInContainer>
    </GradientBackground>
  );
}

export default function SeatSelectionPage() {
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
          Cargando información del check-in...
        </Typography>
      </Box>
    }>
      <SeatSelectionContent />
    </Suspense>
  );
}