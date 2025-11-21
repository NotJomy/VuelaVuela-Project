"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Card,
  CardContent,
  Chip,
  Fade,
  Alert,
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

const MainContainer = styled(Container)({
  flexGrow: 1,
  paddingTop: "32px",
  paddingBottom: "32px",
});

const ResultsCard = styled(Paper)({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  padding: "32px",
  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
});

const FlightCard = styled(Card)({
  marginBottom: "16px",
  borderRadius: "16px",
  transition: "all 0.3s ease",
  cursor: "pointer",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 8px 24px rgba(30, 58, 138, 0.15)",
  },
});

const CheckInButton = styled(Button)({
  borderRadius: "12px",
  padding: "12px 24px",
  fontWeight: "600",
  textTransform: "none",
});

export default function CheckInResultsPage() {
  const router = useRouter();
  const [flights, setFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Obtener vuelos desde sessionStorage
    const savedFlights = sessionStorage.getItem('checkInFlights');
    if (savedFlights) {
      try {
        const flightData = JSON.parse(savedFlights);
        setFlights(Array.isArray(flightData) ? flightData : [flightData]);
      } catch (error) {
        console.error('Error parsing flight data:', error);
      }
    }
    setLoading(false);
  }, []);

  const handleBackClick = () => {
    router.push('/check-in/main');
  };

  const handleFlightSelect = (flight: any) => {
    if (flight.checkInStatus === 'available') {
      // Redirigir al proceso de check-in
      sessionStorage.setItem('checkInFlights', JSON.stringify([flight]));
      router.push(`/check-in/online/process?flightId=${flight.id}`);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'success';
      case 'pending':
        return 'warning';
      case 'closed':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <GradientBackground>
        <Header showCartButton={false} />
        <MainContainer maxWidth="lg">
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <Typography variant="h6" color="white">Cargando vuelos...</Typography>
          </Box>
        </MainContainer>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <Header showCartButton={false} />
      
      <MainContainer maxWidth="lg">
        <Fade in timeout={800}>
          <ResultsCard>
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
                  Vuelos Encontrados
                </Typography>
                <Typography variant="body1" sx={{ color: "#64748b" }}>
                  Selecciona el vuelo para el cual deseas hacer check-in
                </Typography>
              </Box>
            </Box>

            {/* Results */}
            {flights.length === 0 ? (
              <Alert severity="info" sx={{ borderRadius: "12px" }}>
                No se encontraron vuelos para el documento ingresado.
              </Alert>
            ) : (
              <Box>
                <Typography variant="h6" sx={{ mb: 3, color: "#374151" }}>
                  {flights.length} vuelo{flights.length !== 1 ? 's' : ''} encontrado{flights.length !== 1 ? 's' : ''}
                </Typography>
                
                {flights.map((flight, index) => (
                  <FlightCard key={index} onClick={() => handleFlightSelect(flight)}>
                    <CardContent>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "start", mb: 2 }}>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
                            {flight.flightNumber} - {flight.route}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#64748b", mb: 1 }}>
                            {flight.date} • {flight.departureTime}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#64748b" }}>
                            Clase: {flight.class}
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: "right" }}>
                          <Chip
                            label={flight.checkInWindow || 'Estado desconocido'}
                            color={getStatusColor(flight.checkInStatus)}
                            sx={{ mb: 2 }}
                          />
                          {flight.checkInStatus === 'available' && (
                            <CheckInButton
                              variant="contained"
                              color="primary"
                              startIcon={<Icon name="FlightTakeoff" />}
                            >
                              Hacer Check-In
                            </CheckInButton>
                          )}
                        </Box>
                      </Box>
                      
                      {flight.codigoCompra && (
                        <Typography variant="caption" sx={{ color: "#9ca3af" }}>
                          Código de compra: {flight.codigoCompra}
                        </Typography>
                      )}
                    </CardContent>
                  </FlightCard>
                ))}
              </Box>
            )}
          </ResultsCard>
        </Fade>
      </MainContainer>
    </GradientBackground>
  );
}