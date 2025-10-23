"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Chip,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  Fade,
  Alert,
  CircularProgress,
  Badge,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Header, Icon } from "../../../src/components";
import { useAuth } from "../../../src/contexts/AuthContext";

// Styled Components
const GradientBackground = styled(Box)({
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)",
  display: "flex",
  flexDirection: "column",
});

const MainContainer = styled(Container)({
  flexGrow: 1,
  paddingTop: "24px",
  paddingBottom: "24px",
});

const HeaderSection = styled(Box)({
  backgroundColor: "rgba(255, 255, 255, 0.1)",
  backdropFilter: "blur(20px)",
  borderRadius: "20px",
  padding: "24px",
  marginBottom: "24px",
  color: "white",
});

const StatsCard = styled(Paper)({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "16px",
  padding: "20px",
  textAlign: "center",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.15)",
  },
});

const FlightCard = styled(Card)({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "16px",
  marginBottom: "16px",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.15)",
  },
});

const CheckInButton = styled(Button)({
  backgroundColor: "#22c55e",
  color: "white",
  fontWeight: "600",
  borderRadius: "8px",
  textTransform: "none",
  padding: "8px 16px",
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

// Tipos
interface Flight {
  id: string;
  flightNumber: string;
  route: string;
  origin: string;
  destination: string;
  date: string;
  departureTime: string;
  arrivalTime?: string;
  duration: string;
  aircraft: string;
  class: string;
  terminal: string;
  gate?: string;
  status: "available" | "not_available" | "completed";
  checkInStatus: "pending" | "available" | "closed" | "completed";
  checkInWindow?: string;
  timeUntilCheckIn?: string;
}

export default function CheckInOnlinePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUserFlights = async () => {
      try {
        // Simular carga de vuelos del usuario
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const mockFlights: Flight[] = [
          {
            id: "1",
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
            status: "available",
            checkInStatus: "available",
            checkInWindow: "23h hasta el vuelo",
            timeUntilCheckIn: "Disponible"
          },
          {
            id: "2",
            flightNumber: "VV-4522",
            route: "Frankfurt → Pereira",
            origin: "Frankfurt",
            destination: "Pereira",
            date: "10 de Septiembre de 2024",
            departureTime: "06:50",
            duration: "12h 30m",
            aircraft: "Boeing 787",
            class: "Estándar",
            terminal: "T1",
            gate: "B08",
            status: "not_available",
            checkInStatus: "closed",
            checkInWindow: "Faltan más de 24h. No se puede realizar el check-in",
            timeUntilCheckIn: "No Disponible"
          },
          {
            id: "3",
            flightNumber: "VV-7834",
            route: "Pereira → Madrid",
            origin: "Pereira",
            destination: "Madrid",
            date: "15 de Septiembre de 2024",
            departureTime: "18:30",
            duration: "10h 20m",
            aircraft: "Airbus A350",
            class: "Premium",
            terminal: "T1",
            gate: "C15",
            status: "available",
            checkInStatus: "available",
            checkInWindow: "18h hasta el vuelo",
            timeUntilCheckIn: "Disponible"
          }
        ];

        setFlights(mockFlights);
      } catch (err) {
        setError("Error al cargar los vuelos");
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadUserFlights();
    } else {
      router.push("/password/login");
    }
  }, [user, router]);

  const handleCheckIn = (flight: Flight) => {
    if (flight.checkInStatus === "available") {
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

  const filteredFlights = flights.filter(flight =>
    flight.flightNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    flight.route.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const availableFlights = flights.filter(f => f.checkInStatus === "available").length;
  const upcomingFlight = flights.find(f => f.checkInStatus === "available");
  const totalFlights = flights.length;

  if (loading) {
    return (
      <GradientBackground>
        <Header showCartButton={false} showReserveButton={false} />
        <MainContainer maxWidth="lg">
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
              Cargando tus vuelos...
            </Typography>
          </Box>
        </MainContainer>
      </GradientBackground>
    );
  }

  if (error) {
    return (
      <GradientBackground>
        <Header showCartButton={false} showReserveButton={false} />
        <MainContainer maxWidth="lg">
          <Alert 
            severity="error" 
            sx={{ 
              backgroundColor: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: "12px"
            }}
          >
            {error}
          </Alert>
        </MainContainer>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
      <Header showCartButton={false} showReserveButton={false} />
      
      <MainContainer maxWidth="lg">
        {/* Header Section */}
        <Fade in timeout={800}>
          <HeaderSection>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: "bold", mb: 1 }}>
                  Check-In Online
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  Realiza el check-in de tus vuelos de forma rápida y sencilla
                </Typography>
              </Box>
              
              {/* Search Bar */}
              <TextField
                placeholder="Buscar por ciudad o número de vuelo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{
                  width: "300px",
                  "& .MuiOutlinedInput-root": {
                    backgroundColor: "rgba(255, 255, 255, 0.15)",
                    borderRadius: "25px",
                    "& fieldset": {
                      borderColor: "rgba(255, 255, 255, 0.3)",
                    },
                    "&:hover fieldset": {
                      borderColor: "rgba(255, 255, 255, 0.5)",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "rgba(255, 255, 255, 0.8)",
                    },
                    "& input": {
                      color: "white",
                      "&::placeholder": {
                        color: "rgba(255, 255, 255, 0.7)",
                      },
                    },
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Search" sx={{ color: "rgba(255, 255, 255, 0.7)" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            {/* Stats Cards */}
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" }, gap: 2 }}>
              <StatsCard>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", mb: 1 }}>
                  <Icon name="FlightTakeoff" sx={{ fontSize: "2rem", color: "#22c55e", mr: 1 }} />
                  <Typography variant="h4" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                    {availableFlights}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ color: "#64748b", fontWeight: "500" }}>
                  Vuelos Disponibles
                </Typography>
              </StatsCard>

              <StatsCard>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", mb: 1 }}>
                  <Icon name="Clock" sx={{ fontSize: "2rem", color: "#3b82f6", mr: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                    {upcomingFlight ? `En ${upcomingFlight.timeUntilCheckIn?.split(' ')[0] || '18'}h` : "N/A"}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ color: "#64748b", fontWeight: "500" }}>
                  Próximo Vuelo
                </Typography>
              </StatsCard>

              <StatsCard>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", mb: 1 }}>
                  <Icon name="AccountCircle" sx={{ fontSize: "2rem", color: "#8b5cf6", mr: 1 }} />
                  <Typography variant="h4" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                    {totalFlights}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ color: "#64748b", fontWeight: "500" }}>
                  Total de Vuelos
                </Typography>
              </StatsCard>
            </Box>
          </HeaderSection>
        </Fade>

        {/* Flights Section */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Typography variant="h5" sx={{ color: "white", fontWeight: "bold" }}>
              Tus Vuelos
            </Typography>
            <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.8)" }}>
              {filteredFlights.length} vuelos
            </Typography>
          </Box>

          {/* Flight Cards */}
          {filteredFlights.map((flight, index) => (
            <Fade in timeout={800 + index * 200} key={flight.id}>
              <FlightCard>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
                    {/* Flight Image and Basic Info */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Box
                        sx={{
                          width: "80px",
                          height: "60px",
                          borderRadius: "8px",
                          background: "linear-gradient(135deg, #0ea5e9 0%, #1e40af 100%)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icon name="FlightTakeoff" sx={{ color: "white", fontSize: "1.5rem" }} />
                      </Box>
                      
                      <Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                          <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                            {flight.route}
                          </Typography>
                          {getStatusChip(flight)}
                        </Box>
                        <Typography variant="body2" sx={{ color: "#64748b", mb: 0.5 }}>
                          {flight.flightNumber} • {flight.aircraft}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Check-in Button or Status */}
                    {flight.checkInStatus === "available" ? (
                      <CheckInButton
                        onClick={() => handleCheckIn(flight)}
                        startIcon={<Icon name="FlightTakeoff" />}
                      >
                        Realizar Check-In
                      </CheckInButton>
                    ) : (
                      <DisabledText>
                        Check-in No Disponible
                      </DisabledText>
                    )}
                  </Box>

                  {/* Flight Details */}
                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(4, 1fr)" }, gap: 2 }}>
                    {/* Date */}
                    <Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <Icon name="CalendarToday" sx={{ fontSize: "1rem", color: "#64748b" }} />
                        <Typography variant="caption" sx={{ color: "#64748b", fontWeight: "500" }}>
                          Fecha
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: "500", color: "#374151" }}>
                        {flight.date}
                      </Typography>
                    </Box>

                    {/* Departure Time */}
                    <Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <Icon name="Clock" sx={{ fontSize: "1rem", color: "#64748b" }} />
                        <Typography variant="caption" sx={{ color: "#64748b", fontWeight: "500" }}>
                          Hora de Salida
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: "500", color: "#374151" }}>
                        {flight.departureTime}
                      </Typography>
                    </Box>

                    {/* Class */}
                    <Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <Icon name="AccountCircle" sx={{ fontSize: "1rem", color: "#64748b" }} />
                        <Typography variant="caption" sx={{ color: "#64748b", fontWeight: "500" }}>
                          Clase
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: "500", color: "#374151" }}>
                        {flight.class}
                      </Typography>
                    </Box>

                    {/* Terminal/Gate */}
                    <Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <Icon name="Place" sx={{ fontSize: "1rem", color: "#64748b" }} />
                        <Typography variant="caption" sx={{ color: "#64748b", fontWeight: "500" }}>
                          Terminal / Puerta
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: "500", color: "#374151" }}>
                        {flight.terminal} / {flight.gate || "--"}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Duration and Check-in Window */}
                  <Box sx={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "center", 
                    mt: 2, 
                    pt: 2, 
                    borderTop: "1px solid #e5e7eb" 
                  }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <Icon name="Clock" sx={{ fontSize: "1rem", color: "#64748b" }} />
                      <Typography variant="body2" sx={{ color: "#64748b" }}>
                        Duración: {flight.duration}
                      </Typography>
                    </Box>

                    {flight.checkInStatus === "available" ? (
                      <Typography variant="body2" sx={{ color: "#22c55e", fontWeight: "500" }}>
                        Check-in disponible - {flight.checkInWindow}
                      </Typography>
                    ) : (
                      <Typography variant="body2" sx={{ color: "#f59e0b", fontWeight: "500" }}>
                        {flight.checkInWindow}
                      </Typography>
                    )}
                  </Box>
                </CardContent>
              </FlightCard>
            </Fade>
          ))}

          {filteredFlights.length === 0 && (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Icon name="Search" sx={{ fontSize: "4rem", color: "rgba(255, 255, 255, 0.5)", mb: 2 }} />
              <Typography variant="h6" sx={{ color: "white", mb: 1 }}>
                No se encontraron vuelos
              </Typography>
              <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.7)" }}>
                Intenta con otros términos de búsqueda
              </Typography>
            </Box>
          )}
        </Box>
      </MainContainer>
    </GradientBackground>
  );
}