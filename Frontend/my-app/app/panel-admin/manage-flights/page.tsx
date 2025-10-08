"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../src/contexts/AuthContext";
import { flightService, Flight } from "../../../src/services/flightService";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  AppBar,
  Toolbar,
  IconButton,
  Snackbar,
  Alert,
  Card,
  CardContent,
  Chip,
  Grid,
  InputAdornment,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Icon } from "../../../src/components";
import GradientBackground from "../../../src/components/GradientBackground";
import FloatingElements from "../../../src/components/FloatingElements";
import AdminProfileGuard from "../../../src/components/AdminProfileGuard";

// Styled components similares al create-flight
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
  position: "relative",
  overflow: "visible",
}));

const StyledCard = styled(Card)(({ theme }) => ({
  backgroundColor: "rgba(255, 255, 255, 0.9)",
  backdropFilter: "blur(20px)",
  borderRadius: "16px",
  border: "1px solid rgba(226, 232, 240, 0.8)",
  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.1)",
  marginBottom: theme.spacing(2),
  cursor: "pointer",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.15)",
  },
}));

const StyledSelectedCard = styled(Card)(({ theme }) => ({
  backgroundColor: "rgba(25, 118, 210, 0.05)",
  backdropFilter: "blur(20px)",
  borderRadius: "16px",
  border: "2px solid #1976d2",
  boxShadow: "0 6px 20px rgba(25, 118, 210, 0.2)",
  marginBottom: theme.spacing(3),
}));

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderBottom: "1px solid rgba(226, 232, 240, 0.8)",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
}));

export default function ManageFlightsPage() {
  const router = useRouter();
  const { user, isAdmin, isRoot, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(false);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [searchCode, setSearchCode] = useState("");
  const [editingPrice, setEditingPrice] = useState(false);
  const [newPrice, setNewPrice] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ 
    open: false, 
    message: "", 
    severity: "success" as "success" | "error" 
  });

  // Verificar acceso de admin
  useEffect(() => {
    if (authLoading) {
      return;
    }
    
    if (!user) {
      router.push("/password/login");
      return;
    }
    
    // Solo admins tienen acceso (no root)
    if (!isAdmin) {
      router.push("/");
      return;
    }
  }, [user, isAdmin, authLoading, router]);

  // Cargar vuelos al iniciar
  useEffect(() => {
    loadFlights();
  }, []);

  const loadFlights = async () => {
    try {
      setLoading(true);
      const flightsData = await flightService.getAllFlights();
      setFlights(flightsData);
    } catch (error) {
      console.error("Error al cargar vuelos:", error);
      setSnackbar({
        open: true,
        message: "Error al cargar los vuelos",
        severity: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  // Filtrar vuelos por código
  const filteredFlights = flights.filter(flight =>
    flight.codigoVuelo && flight.codigoVuelo.toLowerCase().includes(searchCode.toLowerCase())
  );

  const handleFlightSelect = (flight: Flight) => {
    setSelectedFlight(flight);
    setNewPrice((flight.costo || 0).toString());
    setEditingPrice(false);
  };

  const handleEditPrice = () => {
    setEditingPrice(true);
  };

  const handleSavePrice = async () => {
    if (!selectedFlight) return;

    try {
      setLoading(true);
      const updatedFlight = {
        ...selectedFlight,
        costo: parseFloat(newPrice)
      };
      
      await flightService.updateFlight(selectedFlight.idVuelo!, updatedFlight);
      
      // Actualizar el vuelo en la lista
      setFlights(prev => prev.map(flight => 
        flight.idVuelo === selectedFlight.idVuelo ? updatedFlight : flight
      ));
      setSelectedFlight(updatedFlight);
      setEditingPrice(false);
      
      setSnackbar({
        open: true,
        message: "Precio actualizado exitosamente",
        severity: "success"
      });
    } catch (error) {
      console.error("Error al actualizar precio:", error);
      setSnackbar({
        open: true,
        message: "Error al actualizar el precio",
        severity: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingPrice(false);
    setNewPrice((selectedFlight?.costo || 0).toString());
  };

  const handleDeleteFlight = async () => {
    if (!selectedFlight) return;

    try {
      setLoading(true);
      await flightService.deleteFlight(selectedFlight.idVuelo!);
      
      // Remover el vuelo de la lista
      setFlights(prev => prev.filter(flight => flight.idVuelo !== selectedFlight.idVuelo));
      setSelectedFlight(null);
      setDeleteDialogOpen(false);
      
      setSnackbar({
        open: true,
        message: "Vuelo eliminado exitosamente",
        severity: "success"
      });
    } catch (error) {
      console.error("Error al eliminar vuelo:", error);
      setSnackbar({
        open: true,
        message: "Error al eliminar el vuelo",
        severity: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/panel-admin");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "disponible":
        return "success";
      case "cancelado":
        return "error";
      case "realizado":
        return "info";
      case "completado":
        return "default";
      default:
        return "default";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "disponible":
        return "Disponible";
      case "cancelado":
        return "Cancelado";
      case "realizado":
        return "Realizado";
      case "completado":
        return "Completado";
      default:
        return status;
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  return (
    <AdminProfileGuard>
      <GradientBackground>
        <FloatingElements currentPage="login" />
        
        {/* Header */}
        <StyledAppBar position="fixed">
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              onClick={handleBack}
              sx={{ color: "#1976d2", mr: 2 }}
            >
              <Icon name="ArrowBack" />
            </IconButton>
            
            <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1 }}>
              <Icon name="Settings" sx={{ color: "#1976d2", mr: 1 }} />
              <Typography variant="h6" sx={{ color: "#1976d2", fontWeight: 600 }}>
                Sistema VuelaVuela
              </Typography>
            </Box>

            <Chip 
              label="Administrar Vuelos" 
              sx={{ 
                backgroundColor: "rgba(25, 118, 210, 0.1)",
                color: "#1976d2",
                fontWeight: 500
              }} 
            />
          </Toolbar>
        </StyledAppBar>

        {/* Main Content */}
        <Container maxWidth="xl" sx={{ mt: 12, mb: 4 }}>
          <StyledPaper>
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" sx={{ color: "#1976d2", fontWeight: 700, mb: 1 }}>
                Administrar Vuelos
              </Typography>
              <Typography variant="subtitle1" sx={{ color: "#64748b" }}>
                Gestión completa de vuelos - Panel administrativo
              </Typography>
            </Box>

            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 4 }}>
              {/* Panel de Búsqueda y Lista */}
              <Box>
                {/* Barra de Búsqueda */}
                <Box sx={{ mb: 3 }}>
                  <TextField
                    fullWidth
                    label="Buscar por código de vuelo"
                    value={searchCode}
                    onChange={(e) => setSearchCode(e.target.value)}
                    placeholder="Ej: VV1234"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="Search" />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ mb: 2 }}
                  />
                  
                  <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                    <Icon name="Flight" sx={{ color: "#1976d2", mr: 1 }} />
                    <Typography variant="h6" sx={{ color: "#1976d2", fontWeight: 600 }}>
                      Vuelos Disponibles ({filteredFlights.length})
                    </Typography>
                    <Button
                      onClick={loadFlights}
                      sx={{ ml: "auto" }}
                      startIcon={<Icon name="Search" />}
                    >
                      Actualizar
                    </Button>
                  </Box>
                </Box>

                {/* Lista de Vuelos */}
                <Box sx={{ maxHeight: "600px", overflow: "auto", pr: 1 }}>
                  {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                      <CircularProgress />
                    </Box>
                  ) : filteredFlights.length === 0 ? (
                    <Box sx={{ textAlign: "center", p: 4, color: "#64748b" }}>
                      <Icon name="Flight" sx={{ fontSize: 48, mb: 2 }} />
                      <Typography variant="h6">
                        {searchCode ? "No se encontraron vuelos" : "No hay vuelos registrados"}
                      </Typography>
                    </Box>
                  ) : (
                    filteredFlights.map((flight) => (
                      <StyledCard
                        key={flight.idVuelo}
                        onClick={() => handleFlightSelect(flight)}
                        sx={{
                          border: selectedFlight?.idVuelo === flight.idVuelo ? "2px solid #1976d2" : "1px solid rgba(226, 232, 240, 0.8)"
                        }}
                      >
                        <CardContent>
                          <Box sx={{ display: "flex", justifyContent: "between", alignItems: "flex-start", mb: 2 }}>
                            <Box>
                              <Typography variant="h6" sx={{ fontWeight: 600, color: "#1976d2" }}>
                                {flight.codigoVuelo || 'Código no disponible'}
                              </Typography>
                              <Typography variant="body2" sx={{ color: "#64748b" }}>
                                {flight.aerolinea || 'Aerolínea no especificada'}
                              </Typography>
                            </Box>
                            <Chip
                              label={getStatusText(flight.estado || 'disponible')}
                              color={getStatusColor(flight.estado || 'disponible') as any}
                              size="small"
                            />
                          </Box>
                          
                          <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                            <Icon name="FlightTakeoff" sx={{ fontSize: 16, mr: 1, color: "#64748b" }} />
                            <Typography variant="body2" sx={{ color: "#64748b" }}>
                              {flight.origen || 'N/A'} → {flight.destino || 'N/A'}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: "flex", justifyContent: "between" }}>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>
                              {flight.fechaSalida || 'N/A'} - {flight.horaSalida || 'N/A'}
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600, color: "#1976d2" }}>
                              ${flight.costo || 0}
                            </Typography>
                          </Box>
                        </CardContent>
                      </StyledCard>
                    ))
                  )}
                </Box>
              </Box>

              {/* Panel de Detalles */}
              <Box>
                {selectedFlight ? (
                  <StyledSelectedCard>
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                        <Icon name="Info" sx={{ color: "#1976d2", mr: 2 }} />
                        <Typography variant="h6" sx={{ color: "#1976d2", fontWeight: 600 }}>
                          Detalles del Vuelo
                        </Typography>
                      </Box>

                      <Box sx={{ mb: 3 }}>
                        <Typography variant="h5" sx={{ fontWeight: 700, color: "#1976d2", mb: 1 }}>
                          {selectedFlight.codigoVuelo || 'Código no disponible'}
                        </Typography>
                        <Typography variant="body1" sx={{ color: "#64748b", mb: 2 }}>
                          {selectedFlight.aerolinea || 'Aerolínea no especificada'}
                        </Typography>
                        <Chip
                          label={getStatusText(selectedFlight.estado || 'disponible')}
                          color={getStatusColor(selectedFlight.estado || 'disponible') as any}
                        />
                      </Box>

                      <Divider sx={{ mb: 3 }} />

                      {/* Información de Ruta */}
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                          Información de Ruta
                        </Typography>
                        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                          <Box>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>Origen</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {selectedFlight.origen || 'N/A'}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>Destino</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {selectedFlight.destino || 'N/A'}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>Fecha Salida</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {selectedFlight.fechaSalida || 'N/A'}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>Hora Salida</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {selectedFlight.horaSalida || 'N/A'}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>Fecha Llegada</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {selectedFlight.fechaLlegada || 'N/A'}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>Hora Llegada</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {selectedFlight.horaLlegada || 'N/A'}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>

                      <Divider sx={{ mb: 3 }} />

                      {/* Información de Capacidad */}
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                          Información de Capacidad
                        </Typography>
                        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 2 }}>
                          <Box>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>Duración</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {selectedFlight.duracion || 0} min
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>Capacidad</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {selectedFlight.asientosTotales || 0}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>Disponibles</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {selectedFlight.asientosDisponibles || 0}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>

                      <Divider sx={{ mb: 3 }} />

                      {/* Edición de Precio */}
                      <Box sx={{ mb: 3 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                          Precio del Vuelo
                        </Typography>
                        {editingPrice ? (
                          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                            <TextField
                              label="Nuevo Precio (USD)"
                              type="number"
                              value={newPrice}
                              onChange={(e) => setNewPrice(e.target.value)}
                              inputProps={{ step: "0.01", min: "0" }}
                              size="small"
                              sx={{ flex: 1 }}
                            />
                            <Button
                              variant="contained"
                              onClick={handleSavePrice}
                              disabled={loading}
                              size="small"
                            >
                              <Icon name="CheckCircle" />
                            </Button>
                            <Button
                              variant="outlined"
                              onClick={handleCancelEdit}
                              size="small"
                            >
                              <Icon name="X" />
                            </Button>
                          </Box>
                        ) : (
                          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <Typography variant="h5" sx={{ fontWeight: 700, color: "#1976d2" }}>
                              ${selectedFlight.costo || 0}
                            </Typography>
                            <Button
                              variant="outlined"
                              onClick={handleEditPrice}
                              startIcon={<Icon name="Edit" />}
                            >
                              Editar Precio
                            </Button>
                          </Box>
                        )}
                      </Box>

                      <Divider sx={{ mb: 3 }} />

                      {/* Botón de Eliminar */}
                      <Box sx={{ display: "flex", justifyContent: "center" }}>
                        <Button
                          variant="contained"
                          color="error"
                          onClick={() => setDeleteDialogOpen(true)}
                          startIcon={<Icon name="Delete" />}
                          sx={{
                            px: 4,
                            py: 1.5,
                            fontWeight: 600,
                            "&:hover": {
                              backgroundColor: "#d32f2f",
                            }
                          }}
                        >
                          Eliminar Vuelo
                        </Button>
                      </Box>
                    </CardContent>
                  </StyledSelectedCard>
                ) : (
                  <StyledCard>
                    <CardContent sx={{ textAlign: "center", py: 8 }}>
                      <Icon name="Flight" sx={{ fontSize: 64, color: "#e0e0e0", mb: 2 }} />
                      <Typography variant="h6" sx={{ color: "#64748b", mb: 1 }}>
                        Selecciona un vuelo
                      </Typography>
                      <Typography variant="body2" sx={{ color: "#9e9e9e" }}>
                        Haz clic en cualquier vuelo de la lista para ver sus detalles
                      </Typography>
                    </CardContent>
                  </StyledCard>
                )}
              </Box>
            </Box>
          </StyledPaper>
        </Container>

        {/* Dialog de Confirmación de Eliminación */}
        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ color: "#d32f2f", fontWeight: 600 }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Icon name="Delete" sx={{ mr: 1 }} />
              Confirmar Eliminación
            </Box>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ mb: 2 }}>
              ¿Estás seguro de que deseas eliminar el vuelo{" "}
              <strong>{selectedFlight?.codigoVuelo}</strong>?
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              Esta acción no se puede deshacer. Toda la información del vuelo se perderá permanentemente.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setDeleteDialogOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleDeleteFlight}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={16} /> : <Icon name="Delete" />}
            >
              {loading ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </GradientBackground>
    </AdminProfileGuard>
  );
}