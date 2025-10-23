"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Card,
  CardContent,
  Fade,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Header, Icon } from "../../../src/components";

// Styled Components
const GradientBackground = styled(Box)({
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)",
  display: "flex",
  flexDirection: "column",
});

const ConfirmationCard = styled(Paper)({
  backgroundColor: "rgba(255, 255, 255, 0.98)",
  backdropFilter: "blur(20px)",
  borderRadius: "20px",
  padding: "32px",
  textAlign: "center",
  maxWidth: "600px",
  width: "100%",
  margin: "0 auto",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
});

const FlightDetailsCard = styled(Card)({
  backgroundColor: "#f8fafc",
  borderRadius: "12px",
  marginTop: "24px",
  marginBottom: "24px",
  border: "1px solid #e2e8f0",
});

const ActionButton = styled(Button)({
  borderRadius: "8px",
  textTransform: "none",
  fontWeight: "600",
  padding: "12px 24px",
  fontSize: "1rem",
});

const PrimaryButton = styled(ActionButton)({
  backgroundColor: "#22c55e",
  color: "white",
  boxShadow: "0 4px 12px rgba(34, 197, 94, 0.3)",
  "&:hover": {
    backgroundColor: "#16a34a",
    boxShadow: "0 6px 16px rgba(34, 197, 94, 0.4)",
  },
});

const SecondaryButton = styled(ActionButton)({
  backgroundColor: "transparent",
  color: "#1e40af",
  border: "2px solid #1e40af",
  "&:hover": {
    backgroundColor: "rgba(30, 64, 175, 0.1)",
  },
});

function CheckInConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [flightData, setFlightData] = useState<any>(null);

  const flightId = searchParams.get("flightId");

  useEffect(() => {
    const loadConfirmationData = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const mockData = {
          flightNumber: "VV-4521",
          route: "Pereira → Frankfurt",
          date: "05 de Septiembre de 2024",
          departureTime: "13:10",
          gate: "A12",
          terminal: "T2",
          seat: "12A",
          passenger: "Juan Pérez García",
          boardingTime: "12:30",
          checkInTime: new Date().toLocaleString('es-ES'),
          confirmationCode: "ABC123XYZ",
        };

        setFlightData(mockData);
      } catch (err) {
        console.error("Error loading confirmation data:", err);
      } finally {
        setLoading(false);
      }
    };

    if (flightId) {
      loadConfirmationData();
    } else {
      router.push("/check-in/online");
    }
  }, [flightId, router]);

  const handleDownloadBoardingPass = () => {
    // Aquí iría la lógica para generar y descargar el pase de abordar
    alert("Descarga del pase de abordar - Funcionalidad próximamente disponible");
  };

  const handleBackToFlights = () => {
    router.push("/check-in/online");
  };

  const handleBackToHome = () => {
    router.push("/");
  };

  if (loading) {
    return (
      <GradientBackground>
        <Header showCartButton={false} showReserveButton={false} />
        <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
          <Box sx={{ textAlign: "center", width: "100%" }}>
            <CircularProgress size={60} sx={{ color: "white", mb: 3 }} />
            <Typography variant="h6" sx={{ color: "white" }}>
              Completando tu check-in...
            </Typography>
            <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)", mt: 1 }}>
              Estamos generando tu pase de abordar
            </Typography>
          </Box>
        </Container>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <Header showCartButton={false} showReserveButton={false} />
      
      <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
        <Fade in timeout={800}>
          <ConfirmationCard>
            {/* Success Icon */}
            <Box sx={{ mb: 3 }}>
              <Box
                sx={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  backgroundColor: "#dcfce7",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto",
                  mb: 2,
                }}
              >
                <Icon name="CheckCircle" sx={{ fontSize: "3rem", color: "#22c55e" }} />
              </Box>
              
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "#22c55e", mb: 1 }}>
                ¡Check-in Completado!
              </Typography>
              
              <Typography variant="body1" sx={{ color: "#64748b", lineHeight: 1.6 }}>
                Tu check-in ha sido procesado exitosamente. Ya puedes dirigirte al aeropuerto.
              </Typography>
            </Box>

            {/* Flight Details */}
            <FlightDetailsCard>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937", mb: 2 }}>
                  Detalles del Vuelo
                </Typography>
                
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 2 }}>
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Vuelo
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1f2937" }}>
                      {flightData?.flightNumber}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Ruta
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1f2937" }}>
                      {flightData?.route}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Fecha
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1f2937" }}>
                      {flightData?.date}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Hora de Salida
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1f2937" }}>
                      {flightData?.departureTime}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Asiento
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1e40af" }}>
                      {flightData?.seat}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Puerta
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1e40af" }}>
                      {flightData?.gate}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ 
                  backgroundColor: "#dbeafe", 
                  borderRadius: "8px", 
                  p: 2, 
                  mt: 2,
                  textAlign: "center"
                }}>
                  <Typography variant="body2" sx={{ color: "#1e40af", fontWeight: "600" }}>
                    <Icon name="Clock" sx={{ fontSize: "1rem", mr: 0.5, verticalAlign: "middle" }} />
                    Abordaje: {flightData?.boardingTime} | Terminal: {flightData?.terminal}
                  </Typography>
                </Box>
              </CardContent>
            </FlightDetailsCard>

            {/* Important Information */}
            <Box sx={{ 
              backgroundColor: "#fef3c7", 
              borderRadius: "8px", 
              p: 2, 
              mb: 3,
              textAlign: "left"
            }}>
              <Typography variant="body2" sx={{ color: "#92400e", fontWeight: "600", mb: 1 }}>
                <Icon name="Info" sx={{ fontSize: "1rem", mr: 0.5, verticalAlign: "middle" }} />
                Información Importante:
              </Typography>
              <Typography variant="body2" sx={{ color: "#92400e", fontSize: "0.875rem", lineHeight: 1.5 }}>
                • Presentarse 2 horas antes del vuelo internacional<br/>
                • Llevar documento de identidad válido<br/>
                • Revisar restricciones de equipaje<br/>
                • El pase de abordar ha sido enviado a tu email
              </Typography>
            </Box>

            {/* Action Buttons */}
            <Box sx={{ display: "flex", gap: 2, justifyContent: "center", flexWrap: "wrap" }}>
              <PrimaryButton
                onClick={handleDownloadBoardingPass}
                startIcon={<Icon name="Download" />}
              >
                Descargar Pase de Abordar
              </PrimaryButton>
              
              <SecondaryButton
                onClick={handleBackToFlights}
                startIcon={<Icon name="FlightTakeoff" />}
              >
                Ver Mis Vuelos
              </SecondaryButton>
              
              <SecondaryButton
                onClick={handleBackToHome}
                startIcon={<Icon name="Home" />}
              >
                Ir al Inicio
              </SecondaryButton>
            </Box>

            {/* Confirmation Details */}
            <Box sx={{ mt: 4, p: 2, backgroundColor: "#f8fafc", borderRadius: "8px" }}>
              <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 1 }}>
                Detalles de Confirmación
              </Typography>
              <Typography variant="body2" sx={{ color: "#374151", mb: 0.5 }}>
                Código de Confirmación: <strong>{flightData?.confirmationCode}</strong>
              </Typography>
              <Typography variant="body2" sx={{ color: "#374151", mb: 0.5 }}>
                Pasajero: <strong>{flightData?.passenger}</strong>
              </Typography>
              <Typography variant="body2" sx={{ color: "#374151" }}>
                Check-in realizado: <strong>{flightData?.checkInTime}</strong>
              </Typography>
            </Box>
          </ConfirmationCard>
        </Fade>
      </Container>
    </GradientBackground>
  );
}

export default function CheckInConfirmationPage() {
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
          Generando confirmación...
        </Typography>
      </Box>
    }>
      <CheckInConfirmationContent />
    </Suspense>
  );
}