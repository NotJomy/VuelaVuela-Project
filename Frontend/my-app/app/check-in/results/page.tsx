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
import { Header, Icon } from "../../../src/components";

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
      <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 flex flex-col">
        <Header showCartButton={false} />
        <Container maxWidth="lg" className="flex-grow py-8">
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <Typography variant="h6" color="white">Cargando vuelos...</Typography>
          </Box>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 flex flex-col">
      <Header showCartButton={false} />
      
      <Container maxWidth="lg" className="flex-grow py-8">
        <Fade in timeout={800}>
          <Paper className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20">
            {/* Header */}
            <div className="flex items-center mb-8">
              <Button
                onClick={handleBackClick}
                startIcon={<Icon name="ArrowBack" />}
                className="text-slate-500 hover:bg-slate-500/10"
              >
                Volver
              </Button>
              <div className="ml-4">
                <Typography variant="h4" sx={{ fontWeight: "bold", color: "#1e3a8a" }}>
                  Vuelos Encontrados
                </Typography>
                <Typography variant="body1" sx={{ color: "#64748b" }}>
                  Selecciona el vuelo para el cual deseas hacer check-in
                </Typography>
              </div>
            </div>

            {/* Results */}
            {flights.length === 0 ? (
              <Alert severity="info" className="rounded-xl">
                No se encontraron vuelos para el documento ingresado.
              </Alert>
            ) : (
              <Box>
                <Typography variant="h6" sx={{ mb: 3, color: "#374151" }}>
                  {flights.length} vuelo{flights.length !== 1 ? 's' : ''} encontrado{flights.length !== 1 ? 's' : ''}
                </Typography>
                
                {flights.map((flight, index) => (
                  <Card
                    key={index}
                    onClick={() => handleFlightSelect(flight)}
                    className="mb-4 rounded-2xl transition-all duration-300 cursor-pointer hover:-translate-y-0.5 hover:shadow-2xl"
                  >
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
                            <Button
                              variant="contained"
                              color="primary"
                              startIcon={<Icon name="FlightTakeoff" />}
                              className="rounded-xl py-3 px-6 font-semibold normal-case"
                            >
                              Hacer Check-In
                            </Button>
                          )}
                        </Box>
                      </Box>
                      
                      {flight.codigoCompra && (
                        <Typography variant="caption" sx={{ color: "#9ca3af" }}>
                          Código de compra: {flight.codigoCompra}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Paper>
        </Fade>
      </Container>
    </div>
  );
}