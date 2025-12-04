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
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { SearchHeader, Icon, Header } from "../../src/components";
import { useAuth } from "../../src/contexts/AuthContext";
import { TailwindStyles, getButtonStyles } from "../../src/styles/tailwind-components";
import * as HistorialStyles from "../../src/styles/styles-historialdevuelos";
import { getUserFlightHistory, FlightHistoryItem } from "../../src/services/flightHistoryService_v2";

// Interfaces importadas del servicio

// Los datos ahora se obtienen de la API backend
const API_BASE_URL = 'https://vuelavuela-project.onrender.com/api';
console.log('🌐 Historial vuelos API_BASE_URL:', API_BASE_URL);

function HistorialVuelosContent() {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"recientes" | "antiguos" | "precio">("recientes");
  const [statusFilter, setStatusFilter] = useState<"todos" | "proximo" | "completado" | "cancelado">("todos");
  const [flights, setFlights] = useState<FlightHistoryItem[]>([]);
  const [loadingFlights, setLoadingFlights] = useState(true);
  const [flightsError, setFlightsError] = useState<string | null>(null);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [flightToCancel, setFlightToCancel] = useState<FlightHistoryItem | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');

  // Verificar autenticación
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/password/login');
    }
  }, [isAuthenticated, loading, router]);

  // Abrir diálogo de confirmación de cancelación
  const handleOpenCancelDialog = (flight: FlightHistoryItem) => {
    setFlightToCancel(flight);
    setCancelDialogOpen(true);
  };

  // Cerrar diálogo de confirmación
  const handleCloseCancelDialog = () => {
    setCancelDialogOpen(false);
    setFlightToCancel(null);
  };

  // Confirmar cancelación
  const handleConfirmCancel = async () => {
    if (!flightToCancel) return;

    setCancelLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No se encontró el token de autenticación');
      }

      const endpoint = flightToCancel.tipo === 'reserva'
        ? `${API_BASE_URL}/reservas/${flightToCancel.id}/cancelar`
        : `${API_BASE_URL}/compras/${flightToCancel.id}/cancelar`;

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al cancelar');
      }

      // Actualizar la lista de vuelos
      setFlights(prevFlights => 
        prevFlights.map(f => 
          f.id === flightToCancel.id && f.tipo === flightToCancel.tipo
            ? { ...f, estado: 'cancelado' as const }
            : f
        )
      );

      setSnackbarMessage(
        flightToCancel.tipo === 'reserva'
          ? 'Reserva cancelada exitosamente'
          : 'Vuelo cancelado exitosamente. El reembolso será procesado.'
      );
      setSnackbarSeverity('success');
      setSnackbarOpen(true);
    } catch (error) {
      console.error('Error al cancelar:', error);
      setSnackbarMessage(
        error instanceof Error ? error.message : 'Error al cancelar'
      );
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    } finally {
      setCancelLoading(false);
      handleCloseCancelDialog();
    }
  };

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
                              <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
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
                                <Button
                                  variant="outlined"
                                  size="small"
                                  color="error"
                                  onClick={() => handleOpenCancelDialog(flight)}
                                  sx={{
                                    "&:hover": {
                                      backgroundColor: "rgba(239, 68, 68, 0.05)"
                                    }
                                  }}
                                >
                                  Cancelar {flight.tipo === 'reserva' ? 'Reserva' : 'Vuelo'}
                                </Button>
                              </Box>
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

      {/* Diálogo de confirmación de cancelación */}
      {cancelDialogOpen && flightToCancel && (
        <Box
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 2,
            bgcolor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(4px)',
            animation: 'fadeIn 0.2s ease-out'
          }}
          onClick={handleCloseCancelDialog}
        >
          <Box
            sx={{
              bgcolor: 'white',
              borderRadius: '16px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              maxWidth: '500px',
              width: '100%',
              overflow: 'hidden',
              animation: 'scaleIn 0.2s ease-out',
              '@keyframes fadeIn': {
                from: { opacity: 0 },
                to: { opacity: 1 }
              },
              '@keyframes scaleIn': {
                from: { transform: 'scale(0.95)', opacity: 0 },
                to: { transform: 'scale(1)', opacity: 1 }
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header con gradiente */}
            <Box
              sx={{
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                p: 3,
                color: 'white'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Icon name="Alert" sx={{ fontSize: 24 }} />
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 'bold', fontSize: '1.25rem' }}>
                  Confirmar Cancelación
                </Typography>
              </Box>
            </Box>

            {/* Contenido */}
            <Box sx={{ p: 3 }}>
              {flightToCancel.tipo === 'reserva' ? (
                <>
                  <Typography variant="body1" sx={{ mb: 2, color: '#475569' }}>
                    ¿Estás seguro de que deseas cancelar esta <strong>reserva</strong>?
                  </Typography>
                  
                  {/* Información de la reserva */}
                  <Box
                    sx={{
                      mt: 2,
                      p: 2,
                      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                      <Icon name="Flight" sx={{ fontSize: 16, color: '#3b82f6' }} />
                      <Typography component="span" variant="body2" sx={{ fontWeight: 'bold', color: '#64748b' }}>
                        Código:
                      </Typography>
                      <Typography component="span" variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 'bold', color: '#3b82f6' }}>
                        {flightToCancel.codigoReserva}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                      <Icon name="Place" sx={{ fontSize: 16, color: '#64748b' }} />
                      <Typography component="span" variant="body2" sx={{ fontWeight: 'bold', color: '#64748b' }}>
                        Ruta:
                      </Typography>
                      <Typography component="span" variant="body2" sx={{ fontWeight: '500', color: '#1e293b' }}>
                        {flightToCancel.origen} → {flightToCancel.destino}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Icon name="CalendarToday" sx={{ fontSize: 16, color: '#64748b' }} />
                      <Typography component="span" variant="body2" sx={{ fontWeight: 'bold', color: '#64748b' }}>
                        Fecha:
                      </Typography>
                      <Typography component="span" variant="body2" sx={{ fontWeight: '500', color: '#1e293b' }}>
                        {flightToCancel.fecha}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography variant="body2" sx={{ mt: 2, color: '#64748b', fontSize: '0.875rem' }}>
                    Los asientos serán liberados automáticamente.
                  </Typography>
                </>
              ) : (
                <>
                  <Typography variant="body1" sx={{ mb: 2, color: '#475569' }}>
                    ¿Estás seguro de que deseas cancelar este <strong>vuelo</strong>?
                  </Typography>
                  
                  {/* Información del vuelo */}
                  <Box
                    sx={{
                      mt: 2,
                      p: 2,
                      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                      <Icon name="Flight" sx={{ fontSize: 16, color: '#3b82f6' }} />
                      <Typography component="span" variant="body2" sx={{ fontWeight: 'bold', color: '#64748b' }}>
                        Código:
                      </Typography>
                      <Typography component="span" variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 'bold', color: '#3b82f6' }}>
                        {flightToCancel.codigoCompra}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                      <Icon name="Place" sx={{ fontSize: 16, color: '#64748b' }} />
                      <Typography component="span" variant="body2" sx={{ fontWeight: 'bold', color: '#64748b' }}>
                        Ruta:
                      </Typography>
                      <Typography component="span" variant="body2" sx={{ fontWeight: '500', color: '#1e293b' }}>
                        {flightToCancel.origen} → {flightToCancel.destino}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                      <Icon name="CalendarToday" sx={{ fontSize: 16, color: '#64748b' }} />
                      <Typography component="span" variant="body2" sx={{ fontWeight: 'bold', color: '#64748b' }}>
                        Fecha:
                      </Typography>
                      <Typography component="span" variant="body2" sx={{ fontWeight: '500', color: '#1e293b' }}>
                        {flightToCancel.fecha}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Icon name="AttachMoney" sx={{ fontSize: 16, color: '#10b981' }} />
                      <Typography component="span" variant="body2" sx={{ fontWeight: 'bold', color: '#64748b' }}>
                        Monto:
                      </Typography>
                      <Typography component="span" variant="body2" sx={{ fontWeight: '600', color: '#10b981' }}>
                        {HistorialStyles.formatPrice(flightToCancel.precio)}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography variant="body2" sx={{ mt: 2, color: '#64748b', fontSize: '0.875rem' }}>
                    Se procesará el reembolso del monto pagado. Los asientos serán liberados automáticamente.
                  </Typography>

                  {/* Advertencia */}
                  <Box
                    sx={{
                      mt: 2,
                      p: 2,
                      bgcolor: '#fef3c7',
                      borderRadius: '12px',
                      border: '1px solid #fde68a',
                      display: 'flex',
                      gap: 1.5
                    }}
                  >
                    <Icon name="Info" sx={{ fontSize: 20, color: '#d97706', flexShrink: 0, mt: 0.25 }} />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: '600', color: '#92400e', mb: 0.5, fontSize: '0.875rem' }}>
                        Esta acción no se puede deshacer
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#b45309', display: 'block', fontSize: '0.75rem' }}>
                        Solo se puede cancelar si no se ha realizado el check-in.
                      </Typography>
                    </Box>
                  </Box>
                </>
              )}

              {/* Botones */}
              <Box sx={{ display: 'flex', gap: 1.5, mt: 3 }}>
                <Button
                  onClick={handleCloseCancelDialog}
                  disabled={cancelLoading}
                  fullWidth
                  sx={{
                    py: 1.5,
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    fontSize: '0.9375rem',
                    textTransform: 'none',
                    background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
                    color: '#475569',
                    border: '1px solid #cbd5e1',
                    transition: 'all 0.2s',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%)',
                      borderColor: '#94a3b8',
                      transform: 'scale(1.02)'
                    },
                    '&:active': {
                      transform: 'scale(0.98)'
                    },
                    '&:disabled': {
                      opacity: 0.5,
                      cursor: 'not-allowed',
                      transform: 'none'
                    }
                  }}
                >
                  No, mantener
                </Button>
                <Button
                  onClick={handleConfirmCancel}
                  disabled={cancelLoading}
                  fullWidth
                  sx={{
                    py: 1.5,
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    fontSize: '0.9375rem',
                    textTransform: 'none',
                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1,
                    '&:hover': {
                      background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                      boxShadow: '0 6px 16px rgba(239, 68, 68, 0.4)',
                      transform: 'scale(1.02)'
                    },
                    '&:active': {
                      transform: 'scale(0.98)'
                    },
                    '&:disabled': {
                      opacity: 0.5,
                      cursor: 'not-allowed',
                      transform: 'none'
                    }
                  }}
                >
                  {cancelLoading ? (
                    <>
                      <CircularProgress size={16} sx={{ color: 'white' }} />
                      <span>Cancelando...</span>
                    </>
                  ) : (
                    <>
                      <Icon name="Close" sx={{ fontSize: 20 }} />
                      <span>Sí, cancelar</span>
                    </>
                  )}
                </Button>
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* Snackbar para mensajes */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbarOpen(false)} 
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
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
