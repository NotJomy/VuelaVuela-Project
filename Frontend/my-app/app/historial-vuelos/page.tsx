"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Button,
  TextField,
  InputAdornment,
  Chip,
  Grid,
  CircularProgress,
  Alert,
  Paper,
  Divider
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { SearchHeader, Icon, Header } from "../../src/components";
import { useAuth } from "../../src/contexts/AuthContext";
import { TailwindStyles, getButtonStyles } from "../../src/styles/tailwind-components";
import * as HistorialStyles from "../../src/styles/styles-historialdevuelos";
import { getUserFlightHistory, FlightHistoryItem } from "../../src/services/flightHistoryService_v2";

// Interfaces importadas del servicio

// Los datos ahora se obtienen de la API backend

function HistorialVuelosContent() {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"recientes" | "antiguos" | "precio">("recientes");
  const [statusFilter, setStatusFilter] = useState<"todos" | "proximo" | "completado" | "cancelado">("todos");
  const [flights, setFlights] = useState<FlightHistoryItem[]>([]);
  const [loadingFlights, setLoadingFlights] = useState(true);
  const [flightsError, setFlightsError] = useState<string | null>(null);

  // Verificar autenticación
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/password/login');
    }
  }, [isAuthenticated, loading, router]);

  // Cargar historial de vuelos
  useEffect(() => {
    const loadFlightHistory = async () => {
      console.log('🚀 useEffect ejecutándose para cargar historial');
      console.log('🔐 isAuthenticated:', isAuthenticated);
      console.log('👤 user:', user);
      console.log('🆔 idcliente directo:', user?.idcliente);
      
      if (!isAuthenticated) {
        console.log('⏸️ No autenticado - deteniendo carga');
        setLoadingFlights(false);
        return;
      }

      if (!user) {
        console.log('⏸️ Usuario no cargado aún - esperando...');
        setLoadingFlights(false);
        return;
      }

      // Buscar idcliente en diferentes ubicaciones posibles
      const clienteId = user?.idcliente || user?.id;
      console.log('🔍 Estructura completa del usuario:', JSON.stringify(user, null, 2));
      console.log('🆔 Cliente ID encontrado:', clienteId);
      console.log('👤 Rol del usuario:', user?.rol);
      
      // Solo proceder si es un cliente
      if (user?.rol !== 'cliente') {
        console.log('⚠️ Usuario no es cliente, es:', user?.rol);
        setLoadingFlights(false);
        setFlightsError('Esta función está disponible solo para clientes.');
        return;
      }
      
      if (!clienteId) {
        console.log('⏸️ No se pudo encontrar ID del cliente en la estructura del usuario');
        setLoadingFlights(false);
        setFlightsError('No se pudo identificar al cliente. Por favor, intente cerrar sesión e iniciar de nuevo.');
        return;
      }

      try {
        console.log('⏳ Iniciando carga de historial...');
        setLoadingFlights(true);
        setFlightsError(null);
        
        // Timeout de 15 segundos para toda la operación
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Timeout: operación tardó demasiado')), 15000)
        );
        
        const historyPromise = getUserFlightHistory(clienteId.toString());
        
        const response = await Promise.race([historyPromise, timeoutPromise]) as any;
        
        console.log('📦 Respuesta del servicio:', response);
        
        if (response.success) {
          console.log('✅ Historial cargado exitosamente:', (response.data || []).length, 'vuelos');
          setFlights(response.data || []);
          
          // Mostrar mensaje si se están usando datos de fallback
          if (response.message) {
            console.log('ℹ️ Información adicional:', response.message);
          }
        } else {
          console.log('❌ Error en respuesta del servicio:', response.error);
          setFlightsError(response.error || 'Error al cargar el historial de vuelos');
          setFlights([]);
        }
      } catch (error) {
        console.error('💥 Error cargando historial:', error);
        setFlightsError(error instanceof Error ? error.message : 'Error al cargar el historial de vuelos');
        setFlights([]);
      } finally {
        console.log('🏁 Finalizando carga de historial');
        setLoadingFlights(false);
      }
    };

    // Delay para asegurar que el user esté cargado completamente
    const timer = setTimeout(loadFlightHistory, 100);
    return () => clearTimeout(timer);
  }, [isAuthenticated, user]);

  // Calcular estadísticas
  const stats = {
    totalFlights: flights.length,
    totalSpent: flights.reduce((sum, flight) => {
      // Asegurar que el precio sea un número válido
      const precio = typeof flight.precio === 'number' && !isNaN(flight.precio) ? flight.precio : 0;
      return sum + precio;
    }, 0),
    upcomingFlights: flights.filter(flight => flight.estado === "proximo").length,
    completedFlights: flights.filter(flight => flight.estado === "completado").length
  };

  // Filtrar y ordenar vuelos
  const filteredFlights = flights
    .filter(flight => {
      const matchesSearch = flight.destino.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           flight.origen.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           flight.codigoVuelo.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "todos" || flight.estado === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortOrder) {
        case "recientes":
          return new Date(b.fechaCompleta).getTime() - new Date(a.fechaCompleta).getTime();
        case "antiguos":
          return new Date(a.fechaCompleta).getTime() - new Date(b.fechaCompleta).getTime();
        case "precio":
          return b.precio - a.precio;
        default:
          return 0;
      }
    });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "proximo":
        return { backgroundColor: "#3b82f6", color: "white" };
      case "completado":
        return { backgroundColor: "#10b981", color: "white" };
      case "cancelado":
        return { backgroundColor: "#ef4444", color: "white" };
      default:
        return { backgroundColor: "#6b7280", color: "white" };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "proximo":
        return "Próximo";
      case "completado":
        return "Completado";
      case "cancelado":
        return "Cancelado";
      default:
        return status;
    }
  };

  if (loading || loadingFlights) {
    return (
      <HistorialStyles.LoadingContainer>
        <HistorialStyles.LoadingSpinner />
        <HistorialStyles.LoadingText>
          {loading ? 'Verificando autenticación...' : 'Cargando historial de vuelos...'}
        </HistorialStyles.LoadingText>
      </HistorialStyles.LoadingContainer>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Header */}
      <Header showCartButton={true} />

      {/* Main Content */}
      <HistorialStyles.PageBackground>
        <HistorialStyles.MainContainer>
          {/* Page Header */}
          <Box sx={{ mb: 3, textAlign: "center" }}>
            <Typography 
              variant="h3" 
              component="h1" 
              sx={HistorialStyles.HistorialVuelosStyles.welcomeTitle}
            >
              <Icon name="FlightTakeoff" sx={{ mr: 2, fontSize: "inherit", color: "#1e40af" }} />
              Historial de Vuelos
            </Typography>
            <Typography variant="h6" sx={HistorialStyles.HistorialVuelosStyles.welcomeSubtitle}>
              Revisa todos tus vuelos pasados y próximos. Mantén un registro completo de tus viajes.
            </Typography>
          </Box>

          {/* Statistics Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <HistorialStyles.StatCard>
                <CardContent sx={{ textAlign: "center", py: 3 }}>
                  <Box sx={{ 
                    width: 64, 
                    height: 64, 
                    borderRadius: "50%", 
                    backgroundColor: "#3b82f6", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    mx: "auto", 
                    mb: 2 
                  }}>
                    <Icon name="FlightTakeoff" sx={{ color: "white", fontSize: 32 }} />
                  </Box>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      fontWeight: "bold", 
                      color: "#1e40af", 
                      mb: 1,
                      fontSize: "clamp(1.25rem, 3vw, 2rem)",
                      lineHeight: 1.2,
                    }}
                  >
                    {stats.totalFlights}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    Total de Vuelos
                  </Typography>
                </CardContent>
              </HistorialStyles.StatCard>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <HistorialStyles.StatCard>
                <CardContent sx={{ textAlign: "center", py: 3 }}>
                  <Box sx={{ 
                    width: 64, 
                    height: 64, 
                    borderRadius: "50%", 
                    backgroundColor: "#10b981", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    mx: "auto", 
                    mb: 2 
                  }}>
                    <Icon name="AttachMoney" sx={{ color: "white", fontSize: 32 }} />
                  </Box>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      fontWeight: "bold", 
                      color: "#1e40af", 
                      mb: 1,
                      fontSize: "clamp(1.25rem, 3vw, 2rem)", // Se adapta dinámicamente
                      wordBreak: "break-word",
                      textAlign: "center",
                      lineHeight: 1.2,
                    }}
                  >
                    {HistorialStyles.formatPrice(stats.totalSpent)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    Total Gastado
                  </Typography>
                </CardContent>
              </HistorialStyles.StatCard>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <HistorialStyles.StatCard>
                <CardContent sx={{ textAlign: "center", py: 3 }}>
                  <Box sx={{ 
                    width: 64, 
                    height: 64, 
                    borderRadius: "50%", 
                    backgroundColor: "#f59e0b", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    mx: "auto", 
                    mb: 2 
                  }}>
                    <Icon name="CalendarToday" sx={{ color: "white", fontSize: 32 }} />
                  </Box>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      fontWeight: "bold", 
                      color: "#1e40af", 
                      mb: 1,
                      fontSize: "clamp(1.25rem, 3vw, 2rem)",
                      lineHeight: 1.2,
                    }}
                  >
                    {stats.upcomingFlights}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    Próximos Vuelos
                  </Typography>
                </CardContent>
              </HistorialStyles.StatCard>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <HistorialStyles.StatCard>
                <CardContent sx={{ textAlign: "center", py: 3 }}>
                  <Box sx={{ 
                    width: 64, 
                    height: 64, 
                    borderRadius: "50%", 
                    backgroundColor: "#8b5cf6", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    mx: "auto", 
                    mb: 2 
                  }}>
                    <Icon name="CheckCircle" sx={{ color: "white", fontSize: 32 }} />
                  </Box>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      fontWeight: "bold", 
                      color: "#1e40af", 
                      mb: 1,
                      fontSize: "clamp(1.25rem, 3vw, 2rem)",
                      lineHeight: 1.2,
                    }}
                  >
                    {stats.completedFlights}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#64748b" }}>
                    Vuelos Completados
                  </Typography>
                </CardContent>
              </HistorialStyles.StatCard>
            </Grid>
          </Grid>

          {/* Filters and Search */}
          <Paper 
            sx={{ 
              p: 3, 
              borderRadius: "16px", 
              border: "1px solid rgba(0, 0, 0, 0.08)",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
              mb: 3
            }}
          >
            <Box sx={{ 
              display: "flex", 
              flexDirection: { xs: "column", md: "row" },
              gap: 3,
              alignItems: { xs: "stretch", md: "center" }
            }}>
              {/* Search Field */}
              <HistorialStyles.SearchField
                placeholder="Buscar por destino, origen o código de vuelo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ flex: 1 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="Search" sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                }}
              />

              {/* Sort Filters */}
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <HistorialStyles.FilterButton
                  variant={sortOrder === "recientes" ? "contained" : "outlined"}
                  onClick={() => setSortOrder("recientes")}
                  size="small"
                >
                  Más Recientes
                </HistorialStyles.FilterButton>
                <HistorialStyles.FilterButton
                  variant={sortOrder === "antiguos" ? "contained" : "outlined"}
                  onClick={() => setSortOrder("antiguos")}
                  size="small"
                >
                  Más Antiguos
                </HistorialStyles.FilterButton>
                <HistorialStyles.FilterButton
                  variant={sortOrder === "precio" ? "contained" : "outlined"}
                  onClick={() => setSortOrder("precio")}
                  size="small"
                >
                  Por Precio
                </HistorialStyles.FilterButton>
              </Box>

              {/* Status Filters */}
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <HistorialStyles.FilterButton
                  variant={statusFilter === "todos" ? "contained" : "outlined"}
                  onClick={() => setStatusFilter("todos")}
                  size="small"
                >
                  Todos
                </HistorialStyles.FilterButton>
                <HistorialStyles.FilterButton
                  variant={statusFilter === "proximo" ? "contained" : "outlined"}
                  onClick={() => setStatusFilter("proximo")}
                  size="small"
                >
                  Próximos
                </HistorialStyles.FilterButton>
                <HistorialStyles.FilterButton
                  variant={statusFilter === "completado" ? "contained" : "outlined"}
                  onClick={() => setStatusFilter("completado")}
                  size="small"
                >
                  Completados
                </HistorialStyles.FilterButton>
              </Box>
            </Box>
          </Paper>

          {/* Error Message */}
          {flightsError && (
            <Alert 
              severity="error" 
              sx={{ mb: 3, borderRadius: "12px" }}
              action={
                <Button 
                  color="inherit" 
                  size="small" 
                  onClick={() => window.location.reload()}
                >
                  Reintentar
                </Button>
              }
            >
              {flightsError}
            </Alert>
          )}

          {/* Flight Results */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1e40af", mb: 3 }}>
              {filteredFlights.length} vuelos encontrados
            </Typography>

            {flights.length === 0 && !flightsError ? (
              <Paper sx={{ p: 8, textAlign: "center", borderRadius: "16px" }}>
                <Icon name="FlightTakeoff" sx={{ fontSize: 80, color: "#94a3b8", mb: 2 }} />
                <Typography variant="h5" sx={{ color: "#64748b", mb: 2 }}>
                  No tienes vuelos en tu historial
                </Typography>
                <Typography variant="body1" sx={{ color: "#94a3b8", mb: 3 }}>
                  ¡Comienza a planear tu próximo viaje!
                </Typography>
                <Button
                  variant="contained"
                  sx={{
                    backgroundColor: "#058ED0",
                    "&:hover": {
                      backgroundColor: "#0369a1"
                    }
                  }}
                  onClick={() => router.push('/busqueda')}
                >
                  Buscar Vuelos
                </Button>
              </Paper>
            ) : filteredFlights.length === 0 ? (
              <Paper sx={{ p: 8, textAlign: "center", borderRadius: "16px" }}>
                <Icon name="Search" sx={{ fontSize: 80, color: "#94a3b8", mb: 2 }} />
                <Typography variant="h5" sx={{ color: "#64748b", mb: 2 }}>
                  No se encontraron vuelos
                </Typography>
                <Typography variant="body1" sx={{ color: "#94a3b8" }}>
                  Intenta modificar tus criterios de búsqueda o filtros
                </Typography>
              </Paper>
            ) : (
              <Grid container spacing={3}>
                {filteredFlights.map((flight) => (
                  <Grid size={{ xs: 12, md: 6, lg: 4 }} key={flight.id}>
                    <HistorialStyles.FlightCard>
                      <CardContent sx={{ p: 0 }}>
                        {/* Flight Header */}
                        <Box sx={{ 
                          background: "linear-gradient(135deg, #058ED0 0%, #0369a1 100%)",
                          color: "white",
                          p: 2
                        }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                              {flight.codigoVuelo}
                            </Typography>
                            <Chip
                              label={getStatusLabel(flight.estado)}
                              size="small"
                              sx={{
                                ...getStatusColor(flight.estado),
                                fontWeight: "bold"
                              }}
                            />
                          </Box>
                          <Typography variant="h5" sx={{ fontWeight: "bold" }}>
                            {flight.origen} → {flight.destino}
                          </Typography>
                        </Box>

                        {/* Flight Details */}
                        <Box sx={{ p: 3 }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                            <Icon name="CalendarToday" sx={{ color: "#64748b", fontSize: 20 }} />
                            <Typography variant="body2" sx={{ color: "#64748b" }}>
                              {HistorialStyles.formatDate(flight.fechaCompleta)}
                            </Typography>
                          </Box>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                            <Icon name="Clock" sx={{ color: "#64748b", fontSize: 20 }} />
                            <Typography variant="body2" sx={{ color: "#64748b" }}>
                              {flight.horaSalida} - {flight.horaLlegada}
                            </Typography>
                          </Box>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                            <Icon name="Person" sx={{ color: "#64748b", fontSize: 20 }} />
                            <Typography variant="body2" sx={{ color: "#64748b" }}>
                              {flight.pasajeros} pasajero{flight.pasajeros > 1 ? 's' : ''}
                            </Typography>
                          </Box>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
                            <Icon name="Person" sx={{ color: "#64748b", fontSize: 20 }} />
                            <Typography variant="body2" sx={{ color: "#64748b" }}>
                              {flight.clase}
                            </Typography>
                          </Box>

                          <Divider sx={{ mb: 2 }} />

                          <Box sx={HistorialStyles.HistorialVuelosStyles.priceContainer}>
                            <Typography 
                              variant="h5" 
                              sx={HistorialStyles.HistorialVuelosStyles.priceStyle}
                            >
                              {HistorialStyles.formatPrice(flight.precio)}
                            </Typography>
                            
                            {flight.estado === "proximo" && (
                              <Button
                                variant="outlined"
                                size="small"
                                sx={{
                                  borderColor: "#058ED0",
                                  color: "#058ED0",
                                  "&:hover": {
                                    backgroundColor: "rgba(5, 142, 208, 0.05)",
                                    borderColor: "#0369a1"
                                  }
                                }}
                              >
                                Ver Detalles
                              </Button>
                            )}
                          </Box>
                        </Box>
                      </CardContent>
                    </HistorialStyles.FlightCard>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </HistorialStyles.MainContainer>
      </HistorialStyles.PageBackground>
    </>
  );
}

export default function HistorialVuelos() {
  return (
    <Suspense fallback={
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress size={60} />
      </Box>
    }>
      <HistorialVuelosContent />
    </Suspense>
  );
}
