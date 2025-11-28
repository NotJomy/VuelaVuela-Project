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
import { cn } from "../../../src/styles/tailwind-components";
import { verificarCheckinRealizado } from "../../../src/services/checkInService";

export default function CheckInResultsPage() {
  const router = useRouter();
  const [flights, setFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkInError, setCheckInError] = useState("");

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

  const handleFlightSelect = async (flight: any) => {
    if (flight.checkInStatus !== 'available') {
      return;
    }

    setCheckInError("");

    try {
      // Verificar si ya se realizó el check-in antes de continuar
      const idvuelo = parseInt(flight.id);
      const idcliente = flight.idcompra || flight.idreserva;
      
      if (!idcliente || isNaN(idvuelo)) {
        console.error('❌ Datos incompletos en results:', { idvuelo, idcliente });
        setCheckInError('Error al validar los datos del vuelo');
        return;
      }
      
      console.log('🔍 Verificando check-in previo desde results:', { idvuelo, idcliente, flightId: flight.id });
      const verificacion = await verificarCheckinRealizado(idvuelo, idcliente);
      console.log('📊 Respuesta verificación desde results:', verificacion);
      
      // Si el check-in ya fue realizado, mostrar error inmediatamente
      if (verificacion.success && verificacion.data?.checkinRealizado === true) {
        console.log('❌ Check-in YA REALIZADO - Bloqueando acceso desde results');
        setCheckInError('✈️ El check-in para este vuelo ya fue realizado anteriormente. Tu pase de abordar fue enviado a tu correo electrónico. Si no lo encuentras, revisa tu bandeja de spam.');
        return;
      }
      
      console.log('✅ Check-in NO realizado - Procediendo con check-in desde results...');
      
      // Redirigir al proceso de check-in
      sessionStorage.setItem('checkInFlights', JSON.stringify([flight]));
      router.push(`/check-in/online/process?flightId=${flight.id}`);
    } catch (err) {
      console.error('Error verificando check-in desde results:', err);
      setCheckInError('Ha ocurrido un error al verificar el check-in. Por favor intente nuevamente.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'info'; // Azul para check-in realizado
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
      <div className="min-h-screen bg-white flex flex-col">
        <Header showCartButton={false} />
        <Container maxWidth="lg" sx={{ flexGrow: 1, py: 4, pt: "120px" }}>
          <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="400px" gap={3}>
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <Typography variant="h6" color="primary.main" fontWeight="bold">Cargando vuelos...</Typography>
          </Box>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header showCartButton={false} />
      
      <Container maxWidth="xl" sx={{ flexGrow: 1, py: 4, pt: "120px", px: 4 }}>
        <Fade in timeout={800}>
          <Paper 
            elevation={12}
            sx={{
              borderRadius: '24px',
              background: '#ffffff',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              p: { xs: 4, sm: 5, md: 6 },
            }}
          >
            {/* Header */}
            <div className="mb-8">
              <button
                onClick={handleBackClick}
                className={cn(
                  "flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6",
                  "py-2 px-3 rounded-lg hover:bg-blue-50",
                  "transition-all duration-300 font-medium",
                  "hover:scale-105 active:scale-95"
                )}
              >
                <Icon name="ArrowBack" className="w-5 h-5" />
                <span>Volver</span>
              </button>
              <div>
                <Typography variant="h4" sx={{ fontWeight: "bold", color: "primary.main", mb: 1, fontSize: { xs: "1.5rem", md: "2rem" } }}>
                  Vuelos Encontrados
                </Typography>
                <Typography variant="body1" sx={{ color: "text.secondary", fontSize: "1.1rem" }}>
                  Selecciona el vuelo para el cual deseas hacer check-in
                </Typography>
              </div>
            </div>

            {/* Check-In Error Alert */}
            {checkInError && (
              <Alert 
                severity="warning" 
                className="mb-6 rounded-xl"
                onClose={() => setCheckInError("")}
                sx={{
                  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                  fontSize: '0.875rem',
                }}
              >
                {checkInError}
              </Alert>
            )}

            {/* Results */}
            {flights.length === 0 ? (
              <Alert severity="info" sx={{ borderRadius: '12px', p: 2 }}>
                No se encontraron vuelos para el documento ingresado.
              </Alert>
            ) : (
              <Box>
                <Typography variant="h5" sx={{ mb: 4, color: "primary.main", fontWeight: 600 }}>
                  {flights.length} vuelo{flights.length !== 1 ? 's' : ''} encontrado{flights.length !== 1 ? 's' : ''}
                </Typography>
                
                {flights.map((flight, index) => (
                  <Card
                    key={index}
                    onClick={() => handleFlightSelect(flight)}
                    variant="outlined"
                    sx={{
                      mb: 3,
                      borderRadius: '16px',
                      backgroundColor: 'background.paper',
                      border: '2px solid',
                      borderColor: flight.checkInStatus === 'available' ? 'primary.main' : 
                                   flight.checkInStatus === 'completed' ? 'info.main' : 'divider',
                      cursor: flight.checkInStatus === 'available' ? 'pointer' : 'default',
                      transition: 'all 0.3s ease',
                      opacity: flight.checkInStatus === 'completed' ? 0.7 : 1,
                      '&:hover': flight.checkInStatus === 'available' ? {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 24px rgba(59, 130, 246, 0.2)',
                        borderColor: 'primary.dark',
                      } : {}
                    }}
                  >
                    <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                      <Box sx={{ 
                        display: "flex", 
                        flexDirection: { xs: "column", md: "row" },
                        justifyContent: "space-between", 
                        alignItems: { xs: "stretch", md: "start" },
                        gap: { xs: 3, md: 2 }
                      }}>
                        {/* Información del vuelo */}
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            mb: 2,
                            justifyContent: { xs: 'center', md: 'flex-start' }
                          }}>
                            <Icon name="Flight" className="w-5 h-5 text-blue-600 mr-2" />
                            <Typography 
                              variant="h6" 
                              sx={{ 
                                fontWeight: "bold", 
                                color: "primary.main",
                                fontSize: { xs: "1rem", sm: "1.25rem" },
                                textAlign: { xs: 'center', md: 'left' }
                              }}
                            >
                              {(flight.codigoVuelo || flight.numeroVuelo || flight.codigovuelo || flight.flightNumber)} - {flight.route}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: 1.5,
                            alignItems: { xs: 'center', md: 'flex-start' }
                          }}>
                            <Typography 
                              variant="body1" 
                              sx={{ 
                                color: "text.secondary", 
                                fontWeight: 500,
                                fontSize: { xs: "0.9rem", sm: "1rem" },
                                textAlign: { xs: 'center', md: 'left' }
                              }}
                            >
                              📅 {flight.date}
                            </Typography>
                            <Typography 
                              variant="body1" 
                              sx={{ 
                                color: "text.secondary", 
                                fontWeight: 500,
                                fontSize: { xs: "0.9rem", sm: "1rem" },
                                textAlign: { xs: 'center', md: 'left' }
                              }}
                            >
                              🕒 Salida: {flight.departureTime}
                            </Typography>
                            <Typography 
                              variant="body1" 
                              sx={{ 
                                color: "text.secondary", 
                                fontWeight: 500,
                                fontSize: { xs: "0.9rem", sm: "1rem" },
                                textAlign: { xs: 'center', md: 'left' }
                              }}
                            >
                              ✈️ Clase: {flight.class}
                            </Typography>
                          </Box>
                        </Box>

                        {/* Estado y botón */}
                        <Box sx={{ 
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: { xs: 'center', md: 'flex-end' },
                          gap: 2,
                          minWidth: { xs: '100%', md: '200px' }
                        }}>
                          <Chip
                            label={flight.checkInWindow || 'Estado desconocido'}
                            color={getStatusColor(flight.checkInStatus)}
                            sx={{ 
                              fontSize: { xs: '0.75rem', sm: '0.875rem' },
                              height: { xs: '28px', sm: '32px' },
                              px: { xs: 1, sm: 2 }
                            }}
                          />
                          {flight.checkInStatus === 'available' ? (
                            <button
                              onClick={() => handleFlightSelect(flight)}
                              className={cn(
                                "flex items-center justify-center gap-2",
                                "px-4 py-3 sm:px-6",
                                "bg-blue-600 hover:bg-blue-700 text-white",
                                "font-bold rounded-xl",
                                "transition-all duration-200",
                                "hover:scale-105 active:scale-95",
                                "shadow-lg hover:shadow-xl",
                                "w-full md:w-auto"
                              )}
                            >
                              <Icon name="FlightTakeoff" sx={{ fontSize: 20 }} />
                              <span className="text-sm sm:text-base">Hacer Check-In</span>
                            </button>
                          ) : flight.checkInStatus === 'completed' ? (
                            <Box sx={{ 
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              px: 3,
                              py: 2,
                              bgcolor: 'info.light',
                              borderRadius: '12px',
                              border: '2px solid',
                              borderColor: 'info.main'
                            }}>
                              <Icon name="CheckCircle" sx={{ fontSize: 20, color: 'info.main' }} />
                              <Typography sx={{ 
                                color: 'info.dark',
                                fontWeight: 600,
                                fontSize: { xs: '0.85rem', sm: '0.95rem' }
                              }}>
                                Check-in Completado
                              </Typography>
                            </Box>
                          ) : null}
                        </Box>
                      </Box>
                      
                      {flight.codigoCompra && (
                        <Box sx={{ 
                          mt: 3, 
                          pt: 2, 
                          borderTop: '1px solid',
                          borderColor: 'divider',
                          textAlign: { xs: 'center', md: 'left' }
                        }}>
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              color: "#9ca3af",
                              fontSize: { xs: '0.7rem', sm: '0.75rem' }
                            }}
                          >
                            Código de compra: {flight.codigoCompra}
                          </Typography>
                        </Box>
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