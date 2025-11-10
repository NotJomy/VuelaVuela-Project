"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import { styled } from "@mui/material/styles";
import IconButton from "@mui/material/IconButton";
import { VuelaVuelaLogoHeader, VuelaVuelaLogoSmall, Icon } from "../../../src/components";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import { useAuth } from "../../../src/contexts/AuthContext";
import { getCalculatedArrivalTime } from "../../../src/services/timezoneService";
import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { apiService } from "../../../src/services/api";

// Styled components
const GradientAppBar = styled(AppBar)({
  background: "linear-gradient(135deg, #058ED0 0%, #0369a1 50%, #1e40af 100%)",
  boxShadow: "0 4px 20px rgba(5, 142, 208, 0.3)",
});

const FlightCard = styled(Card)({
  borderRadius: "16px",
  overflow: "hidden",
  marginBottom: "16px",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: "0 12px 40px rgba(0, 0, 0, 0.15)",
  },
});

const PriceTag = styled(Box)({
  background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
  color: "#1e40af",
  padding: "12px 24px",
  borderRadius: "12px",
  fontWeight: "bold",
  fontSize: "1.5rem",
  boxShadow: "0 4px 12px rgba(251, 191, 36, 0.3)",
});

const ActionButton = styled(Button)(({ theme, variant }) => ({
  borderRadius: "8px",
  padding: "8px 16px",
  fontWeight: "600",
  textTransform: "none",
  fontSize: "0.9rem",
  minWidth: "120px",
  ...(variant === "contained" && {
    backgroundColor: "#10b981",
    color: "white",
    "&:hover": {
      backgroundColor: "#059669",
      transform: "translateY(-1px)",
    },
  }),
  ...(variant === "outlined" && {
    borderColor: "#3b82f6",
    color: "#3b82f6",
    "&:hover": {
      borderColor: "#2563eb",
      backgroundColor: "rgba(59, 130, 246, 0.05)",
    },
  }),
}));

interface FlightDetails {
  id: string;
  codigovuelo: string; // Código del vuelo
  origen: string;
  destino: string;
  fechasalida: string;
  fechallegada: string;
  horasalida: string;
  horallegada: string;
  duracion: string;
  costo: number;
  aerolinea: string;
  availableSeats: number;
  class: string;
  // Propiedades legacy para compatibilidad
  airline?: string;
  flightNumber?: string;
  origin?: string;
  destination?: string;
  departureTime?: string;
  arrivalTime?: string;
  duration?: string;
  price?: number;
}

interface SearchParams {
  origin?: string;
  destination?: string;
  departureDate?: string;
  returnDate?: string;
  passengers: string;
}

function SearchResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, isAuthenticated, logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [flights, setFlights] = useState<any[]>([]);
  const [returnFlights, setReturnFlights] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchCriteria, setSearchCriteria] = useState<SearchParams | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [profileMenuAnchor, setProfileMenuAnchor] = useState<null | HTMLElement>(null);
  const [expandedFlight, setExpandedFlight] = useState<string | null>(null);

  useEffect(() => {
    // Obtener parámetros de búsqueda
    const params: SearchParams = {
      origin: searchParams.get("origin") || "",
      destination: searchParams.get("destination") || "",
      departureDate: searchParams.get("departureDate") || "",
      returnDate: searchParams.get("returnDate") || "",
      passengers: searchParams.get("passengers") || "1",
    };

    if (!params.origin || !params.destination || !params.departureDate || !params.returnDate) {
      setError("Parámetros de búsqueda inválidos");
      setLoading(false);
      return;
    }

    setSearchCriteria(params);
    searchFlights(params);
  }, [searchParams]);

  const searchFlights = async (params: SearchParams) => {
    setLoading(true);
    setError(null);

    try {
      console.log('🔍 Buscando vuelos con parámetros:', params);
      
      // Llamada real a la API
      const response = await apiService.searchFlights({
        origin: params.origin,
        destination: params.destination,
        departureDate: params.departureDate,
        returnDate: params.returnDate,
        passengers: params.passengers,
        isOneWay: !params.returnDate // Determine if it's a one-way trip based on the absence of a return date
      });

      console.log('✅ Respuesta de la API:', response);

      // Verificar si hay resultados
      if (!response.summary.hasResults) {
        if (response.outboundFlights.length === 0) {
          setError(`No se encontraron vuelos disponibles de ${params.origin} a ${params.destination} para la fecha ${params.departureDate}.`);
        } else if (response.returnFlights.length === 0) {
          setError(`No se encontraron vuelos de regreso disponibles de ${params.destination} a ${params.origin} para la fecha ${params.returnDate}.`);
        }
        setFlights([]);
        setReturnFlights([]);
      } else {
        // Hay resultados, actualizar el estado
        setFlights(response.outboundFlights);
        setReturnFlights(response.returnFlights);
      }
    } catch (err: any) {
      console.error("❌ Error searching flights:", err);
      
      // Manejar diferentes tipos de errores
      if (err.apiResponse) {
        setError(err.apiResponse.error || err.apiResponse.message || "Error al buscar vuelos.");
      } else if (err.message) {
        setError(err.message);
      } else {
        setError("Error al buscar vuelos. Por favor intenta nuevamente.");
      }
      
      setFlights([]);
      setReturnFlights([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectFlight = (outboundFlight: any, returnFlight: any) => {
    // Guardar vuelos seleccionados en localStorage o contexto
    const bookingData = {
      outboundFlight,
      returnFlight,
      searchCriteria,
      totalPrice: (outboundFlight.costo || outboundFlight.price || 0) + (returnFlight.costo || returnFlight.price || 0)
    };

    localStorage.setItem("selectedFlights", JSON.stringify(bookingData));
    
    // Navegar a la página de checkout o carrito
    router.push("/cart");
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setProfileMenuAnchor(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileMenuAnchor(null);
  };

  const handleProfileClick = () => {
    router.push('/profile');
    handleProfileMenuClose();
  };

  const handleLogout = () => {
    logout();
    handleProfileMenuClose();
  };

  const handleToggleExpand = (flightId: string) => {
    setExpandedFlight(expandedFlight === flightId ? null : flightId);
  };

  const handleBuyNow = (flight: any) => {
    // Navegar directamente al checkout
    const bookingData = {
      flights: [flight],
      searchCriteria,
      action: 'buy'
    };
    localStorage.setItem("selectedFlights", JSON.stringify(bookingData));
    router.push("/checkout");
  };

  const handleReserve = (flight: any) => {
    // Navegar al proceso de reserva
    const reservationData = {
      flights: [flight],
      searchCriteria,
      action: 'reserve'
    };
    localStorage.setItem("reservationData", JSON.stringify(reservationData));
    router.push("/reservation");
  };

  const handleAddToCart = (flight: any) => {
    // Agregar al carrito
    const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");
    const cartItem = {
      ...flight,
      searchCriteria,
      addedAt: new Date().toISOString()
    };
    existingCart.push(cartItem);
    localStorage.setItem("cart", JSON.stringify(existingCart));
    
    // Mostrar feedback al usuario
    alert("Vuelo agregado al carrito exitosamente");
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#f8fafc" }}>
      {/* Header */}
      <GradientAppBar position="static">
        <Toolbar sx={{ py: 1, px: { xs: 2, sm: 3 } }}>
          <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1, cursor: "pointer" }} onClick={() => router.push("/")}>
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              <VuelaVuelaLogoSmall />
            </Box>
            <Box sx={{ display: { xs: "none", md: "block" } }}>
              <VuelaVuelaLogoHeader />
            </Box>
          </Box>

          {/* Desktop Menu */}
          <Box sx={{ display: { xs: "none", md: "flex" }, gap: 2, alignItems: "center" }}>
            {isAuthenticated && user ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Chip
                  avatar={
                    <Avatar 
                      src={user.imagen ? `data:image/jpeg;base64,${user.imagen}` : undefined}
                      sx={{ bgcolor: "#fbbf24", color: "#1e3a8a" }}
                    >
                      {user.usuario?.charAt(0).toUpperCase() || "U"}
                    </Avatar>
                  }
                  label={user.usuario || "Usuario"}
                  variant="outlined"
                  sx={{
                    color: "white",
                    borderColor: "rgba(255, 255, 255, 0.3)",
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    "& .MuiChip-label": { color: "white", fontWeight: "500" },
                    "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.2)" }
                  }}
                  onClick={handleProfileMenuOpen}
                  clickable
                />
              </Box>
            ) : (
              <Button
                href="/password/login"
                variant="contained"
                sx={{
                  backgroundColor: "#1e40af",
                  color: "white",
                  fontSize: "0.9rem",
                  fontWeight: "600",
                  textTransform: "none",
                  px: 3,
                  py: 1,
                  borderRadius: "8px",
                  "&:hover": { backgroundColor: "#1e3a8a" }
                }}
              >
                INICIAR SESIÓN
              </Button>
            )}
            
            <Button
              onClick={() => router.push('/cart')}
              sx={{
                color: "white",
                minWidth: "48px",
                width: "48px",
                height: "48px",
                borderRadius: "8px",
                "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.15)" }
              }}
            >
              <Icon name="ShoppingCart" sx={{ fontSize: 24 }} />
            </Button>
          </Box>

          {/* Mobile Menu */}
          <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center" }}>
            {isAuthenticated && user ? (
              <Chip
                avatar={
                  <Avatar 
                    src={user.imagen ? `data:image/jpeg;base64,${user.imagen}` : undefined}
                    sx={{ bgcolor: "#fbbf24", color: "#1e3a8a", width: 24, height: 24, fontSize: "0.8rem" }}
                  >
                    {user.usuario?.charAt(0).toUpperCase() || "U"}
                  </Avatar>
                }
                label={user.usuario || "Usuario"}
                variant="outlined"
                size="small"
                sx={{
                  color: "white",
                  borderColor: "rgba(255, 255, 255, 0.3)",
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  mr: 1,
                  "& .MuiChip-label": { color: "white", fontWeight: "500", fontSize: "0.75rem" },
                  "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.2)" }
                }}
                onClick={handleProfileMenuOpen}
                clickable
              />
            ) : (
              <Button
                href="/password/login"
                variant="contained"
                size="small"
                sx={{
                  backgroundColor: "#1e40af",
                  color: "white",
                  fontSize: "0.8rem",
                  fontWeight: "600",
                  textTransform: "none",
                  px: 2,
                  py: 0.5,
                  borderRadius: "6px",
                  mr: 1,
                  minWidth: "auto",
                  "&:hover": { backgroundColor: "#1e3a8a" }
                }}
              >
                LOGIN
              </Button>
            )}
            <IconButton
              edge="end"
              color="inherit"
              onClick={handleMenuOpen}
              sx={{ color: "white", "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.15)" } }}
            >
              <Icon name="Menu" />
            </IconButton>
          </Box>
        </Toolbar>

        {/* Mobile Menu Dropdown */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiPaper-root": { backgroundColor: "#1e40af", color: "white", minWidth: 200 }
          }}
        >
          <MenuItem onClick={() => { handleMenuClose(); router.push('/'); }}>
            <Icon name="Home" sx={{ mr: 1 }} /> Inicio
          </MenuItem>
          <MenuItem onClick={() => { handleMenuClose(); router.push('/cart'); }}>
            <Icon name="ShoppingCart" sx={{ mr: 1 }} /> Carrito
          </MenuItem>
        </Menu>

        {/* Profile Menu */}
        <Menu
          anchorEl={profileMenuAnchor}
          open={Boolean(profileMenuAnchor)}
          onClose={handleProfileMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <MenuItem onClick={handleProfileClick}>
            <Icon name="AccountCircle" sx={{ mr: 2 }} /> Mi Perfil
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ color: "#dc2626" }}>
            <Icon name="Logout" sx={{ mr: 2 }} /> Cerrar Sesión
          </MenuItem>
        </Menu>
      </GradientAppBar>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ py: 4, flexGrow: 1 }}>
        {/* Search Summary */}
        {searchCriteria && (
          <Card sx={{ mb: 4, borderRadius: "16px", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)" }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1f2937", mb: 1 }}>
                    Resultados de Búsqueda
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                    <Chip
                      icon={<Icon name="FlightTakeoff" />}
                      label={`${searchCriteria.origin} → ${searchCriteria.destination}`}
                      sx={{ fontWeight: "500", fontSize: "0.9rem" }}
                    />
                    {searchCriteria.departureDate && (
                      <Chip
                        icon={<Icon name="CalendarToday" />}
                        label={formatDate(searchCriteria.departureDate)}
                        variant="outlined"
                        sx={{ fontWeight: "500", fontSize: "0.9rem" }}
                      />
                    )}
                    <Chip
                      icon={<Icon name="Person" />}
                      label={`${searchCriteria.passengers} pasajero${parseInt(searchCriteria.passengers) > 1 ? 's' : ''}`}
                      variant="outlined"
                      sx={{ fontWeight: "500", fontSize: "0.9rem" }}
                    />
                  </Box>
                </Box>
                <Button
                  variant="outlined"
                  startIcon={<Icon name="Edit" />}
                  onClick={() => router.push("/")}
                  sx={{
                    borderColor: "#058ED0",
                    color: "#058ED0",
                    fontWeight: "600",
                    textTransform: "none",
                    "&:hover": {
                      borderColor: "#0369a1",
                      backgroundColor: "rgba(5, 142, 208, 0.05)"
                    }
                  }}
                >
                  Modificar búsqueda
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {loading && (
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", py: 8 }}>
            <CircularProgress size={60} sx={{ color: "#058ED0", mb: 3 }} />
            <Typography variant="h6" sx={{ color: "#64748b", fontWeight: "500" }}>
              Buscando los mejores vuelos para ti...
            </Typography>
          </Box>
        )}

        {/* Error State */}
        {error && !loading && (
          <Alert 
            severity="error" 
            sx={{ mb: 4, borderRadius: "12px" }}
            action={
              <Button color="inherit" size="small" onClick={() => router.push("/")}>
                Volver
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* No Results Message */}
        {!loading && !error && flights.length === 0 && returnFlights.length === 0 && (
          <Card sx={{ borderRadius: "16px", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)" }}>
            <CardContent sx={{ p: 6, textAlign: "center" }}>
              <Icon name="FlightTakeoff" sx={{ fontSize: 80, color: "#cbd5e1", mb: 3 }} />
              <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1f2937", mb: 2 }}>
                No se encontraron vuelos disponibles
              </Typography>
              <Typography variant="body1" sx={{ color: "#64748b", mb: 3 }}>
                No hay vuelos disponibles para la ruta <strong>{searchCriteria?.origin}</strong> → <strong>{searchCriteria?.destination}</strong> en las fechas seleccionadas.
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2, alignItems: "center" }}>
                <Typography variant="body2" sx={{ color: "#64748b" }}>
                  Sugerencias:
                </Typography>
                <Box component="ul" sx={{ textAlign: "left", color: "#64748b", maxWidth: "500px" }}>
                  <li>Intenta con fechas diferentes</li>
                  <li>Verifica que las ciudades estén escritas correctamente</li>
                  <li>Busca rutas alternativas o con escalas</li>
                  <li>Consulta vuelos para otros días de la semana</li>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<Icon name="Search" />}
                  onClick={() => router.push("/")}
                  sx={{
                    mt: 2,
                    backgroundColor: "#058ED0",
                    color: "white",
                    fontWeight: "600",
                    textTransform: "none",
                    px: 4,
                    py: 1.5,
                    "&:hover": {
                      backgroundColor: "#0369a1"
                    }
                  }}
                >
                  Realizar nueva búsqueda
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {!loading && !error && flights.length > 0 && (
          <>
            {/* Outbound Flights */}
            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1f2937", mb: 3 }}>
              Vuelos de Ida{searchCriteria!.departureDate ? ` - ${formatDate(searchCriteria!.departureDate)}` : ''}
            </Typography>
            {flights.map((flight) => {
              const isExpanded = expandedFlight === flight.id;
              return (
                <FlightCard key={flight.id}>
                  <CardContent sx={{ p: 3 }}>
                    {/* Vista básica - siempre visible */}
                    <Box 
                      sx={{ 
                        display: "flex", 
                        alignItems: "center", 
                        justifyContent: "space-between", 
                        flexWrap: "wrap", 
                        gap: 3,
                        cursor: "pointer"
                      }}
                      onClick={() => handleToggleExpand(flight.id)}
                    >
                      {/* Información básica del vuelo */}
                      <Box sx={{ flex: 1, minWidth: "250px" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                          <Icon name="FlightTakeoff" sx={{ fontSize: 32, color: "#058ED0" }} />
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                              {flight.aerolinea || flight.airline}
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>
                              Vuelo {flight.codigovuelo || flight.flightNumber}
                            </Typography>
                          </Box>
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 3, mb: 2 }}>
                          <Box>
                            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                              {flight.horasalida || flight.departureTime}
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>
                              {flight.origen || flight.origin}
                            </Typography>
                          </Box>

                          <Box sx={{ flex: 1, textAlign: "center" }}>
                            <Typography variant="body2" sx={{ color: "#64748b", mb: 0.5 }}>
                              {flight.duracion || flight.duration}
                            </Typography>
                            <Divider sx={{ borderColor: "#cbd5e1" }} />
                            <Icon name="FlightTakeoff" sx={{ color: "#64748b", fontSize: 20, mt: 0.5 }} />
                          </Box>

                          <Box sx={{ textAlign: "right" }}>
                            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                              {(() => {
                                const calculatedTime = getCalculatedArrivalTime(
                                  flight.origen || flight.origin || '',
                                  flight.destino || flight.destination || '',
                                  flight.fechasalida || '',
                                  flight.horasalida || flight.departureTime || '',
                                  typeof flight.duracion === 'string' ? parseInt(flight.duracion) || 0 : flight.duracion || 0
                                );
                                return calculatedTime.includes('Error') || calculatedTime.includes('Datos') ? 
                                  (flight.horallegada || flight.arrivalTime) : calculatedTime;
                              })()}
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#64748b" }}>
                              {flight.destino || flight.destination}
                            </Typography>
                          </Box>
                        </Box>

                        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
                          <Chip 
                            label={flight.class} 
                            size="small" 
                            sx={{ backgroundColor: "#e0f2fe", color: "#0369a1", fontWeight: "500" }}
                          />
                          <Chip 
                            label={`${flight.availableSeats} asientos disponibles`} 
                            size="small" 
                            variant="outlined"
                            sx={{ borderColor: "#cbd5e1", color: "#64748b" }}
                          />
                          <Button 
                            size="small" 
                            endIcon={<Icon name={isExpanded ? "ExpandLess" : "ExpandMore"} />}
                            sx={{ color: "#058ED0", fontWeight: "500", textTransform: "none" }}
                          >
                            {isExpanded ? "Menos detalles" : "Ver detalles"}
                          </Button>
                        </Box>
                      </Box>

                      {/* Precio y acciones rápidas */}
                      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                        <PriceTag>
                          ${(flight.costo || flight.price)?.toLocaleString('es-CO')} COP
                        </PriceTag>
                        <Typography variant="body2" sx={{ color: "#64748b" }}>
                          por persona
                        </Typography>
                      </Box>
                    </Box>

                    {/* Detalles expandidos */}
                    {isExpanded && (
                      <Box sx={{ mt: 3, pt: 3, borderTop: "1px solid #e5e7eb" }}>
                        <Typography variant="h6" sx={{ fontWeight: "bold", mb: 3, color: "#1f2937" }}>
                          Detalles Completos del Vuelo
                        </Typography>
                        
                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, mb: 3 }}>
                          {/* Columna 1 */}
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: "bold", color: "#374151", mb: 1 }}>
                              Información del Vuelo
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                <Typography variant="body2" sx={{ color: "#64748b" }}>Código de vuelo:</Typography>
                                <Typography variant="body2" sx={{ fontWeight: "500" }}>{flight.codigovuelo || flight.flightNumber}</Typography>
                              </Box>
                              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                <Typography variant="body2" sx={{ color: "#64748b" }}>Aerolínea:</Typography>
                                <Typography variant="body2" sx={{ fontWeight: "500" }}>{flight.aerolinea || flight.airline}</Typography>
                              </Box>
                              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                <Typography variant="body2" sx={{ color: "#64748b" }}>Duración:</Typography>
                                <Typography variant="body2" sx={{ fontWeight: "500" }}>{flight.duracion || flight.duration}</Typography>
                              </Box>
                              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                <Typography variant="body2" sx={{ color: "#64748b" }}>Clase:</Typography>
                                <Typography variant="body2" sx={{ fontWeight: "500" }}>{flight.class}</Typography>
                              </Box>
                            </Box>
                          </Box>

                          {/* Columna 2 */}
                          <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: "bold", color: "#374151", mb: 1 }}>
                              Fechas y Horarios
                            </Typography>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                <Typography variant="body2" sx={{ color: "#64748b" }}>Fecha de salida:</Typography>
                                <Typography variant="body2" sx={{ fontWeight: "500" }}>{flight.fechasalida || "N/A"}</Typography>
                              </Box>
                              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                <Typography variant="body2" sx={{ color: "#64748b" }}>Hora de salida:</Typography>
                                <Typography variant="body2" sx={{ fontWeight: "500" }}>{flight.horasalida || flight.departureTime}</Typography>
                              </Box>
                              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                <Typography variant="body2" sx={{ color: "#64748b" }}>Fecha de llegada:</Typography>
                                <Typography variant="body2" sx={{ fontWeight: "500" }}>{flight.fechallegada || "N/A"}</Typography>
                              </Box>
                              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                                <Typography variant="body2" sx={{ color: "#64748b" }}>Hora de llegada (local {flight.destino || flight.destination}):</Typography>
                                <Typography variant="body2" sx={{ fontWeight: "500", color: "#10b981" }}>
                                  {(() => {
                                    const calculatedTime = getCalculatedArrivalTime(
                                      flight.origen || flight.origin || '',
                                      flight.destino || flight.destination || '',
                                      flight.fechasalida || '',
                                      flight.horasalida || flight.departureTime || '',
                                      typeof flight.duracion === 'string' ? parseInt(flight.duracion) || 0 : flight.duracion || 0
                                    );
                                    return calculatedTime.includes('Error') || calculatedTime.includes('Datos') ? 
                                      (flight.horallegada || flight.arrivalTime) : calculatedTime;
                                  })()}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </Box>

                        {/* Botones de acción */}
                        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "center" }}>
                          <ActionButton 
                            variant="contained"
                            startIcon={<Icon name="ShoppingCart" />}
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              handleBuyNow(flight); 
                            }}
                          >
                            Comprar Ahora
                          </ActionButton>
                          
                          <ActionButton 
                            variant="outlined"
                            startIcon={<Icon name="BookmarkAdd" />}
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              handleReserve(flight); 
                            }}
                          >
                            Reservar
                          </ActionButton>
                          
                          <ActionButton 
                            variant="outlined"
                            startIcon={<Icon name="Add" />}
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              handleAddToCart(flight); 
                            }}
                          >
                            Agregar al Carrito
                          </ActionButton>
                        </Box>
                      </Box>
                    )}
                  </CardContent>
                </FlightCard>
              );
            })}

            {/* Return Flights */}
            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1f2937", mb: 3, mt: 6 }}>
              Vuelos de Regreso{searchCriteria!.returnDate ? ` - ${formatDate(searchCriteria!.returnDate)}` : ''}
            </Typography>
            {returnFlights.map((flight) => (
              <FlightCard key={flight.id}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 3 }}>
                    {/* Flight Info */}
                    <Box sx={{ flex: 1, minWidth: "250px" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                        <Icon name="FlightLand" sx={{ fontSize: 32, color: "#7c3aed" }} />
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                            {flight.airline}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#64748b" }}>
                            Vuelo {flight.flightNumber}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: "flex", alignItems: "center", gap: 3, mb: 2 }}>
                        <Box>
                          <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                            {flight.departureTime}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#64748b" }}>
                            {flight.origin}
                          </Typography>
                        </Box>

                        <Box sx={{ flex: 1, textAlign: "center" }}>
                          <Typography variant="body2" sx={{ color: "#64748b", mb: 0.5 }}>
                            {flight.duration}
                          </Typography>
                          <Divider sx={{ borderColor: "#cbd5e1" }} />
                          <Icon name="FlightLand" sx={{ color: "#64748b", fontSize: 20, mt: 0.5 }} />
                        </Box>

                        <Box sx={{ textAlign: "right" }}>
                          <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1f2937" }}>
                            {(() => {
                              const calculatedTime = getCalculatedArrivalTime(
                                flight.origin || '',
                                flight.destination || '',
                                flight.fechasalida || '',
                                flight.departureTime || '',
                                typeof flight.duration === 'string' ? parseInt(flight.duration) || 0 : flight.duration || 0
                              );
                              return calculatedTime.includes('Error') || calculatedTime.includes('Datos') ? 
                                flight.arrivalTime : calculatedTime;
                            })()}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#64748b" }}>
                            {flight.destination}
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                        <Chip 
                          label={flight.class} 
                          size="small" 
                          sx={{ backgroundColor: "#fae8ff", color: "#7c3aed", fontWeight: "500" }}
                        />
                        <Chip 
                          label={`${flight.availableSeats} asientos disponibles`} 
                          size="small" 
                          variant="outlined"
                          sx={{ borderColor: "#cbd5e1", color: "#64748b" }}
                        />
                      </Box>
                    </Box>

                    {/* Price and Action */}
                    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                      <PriceTag>
                        ${flight.price}
                      </PriceTag>
                      <Typography variant="body2" sx={{ color: "#64748b" }}>
                        por persona
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </FlightCard>
            ))}


          </>
        )}
      </Container>
    </Box>
  );
}

// Componente principal con Suspense
export default function SearchResults() {
  return (
    <Suspense fallback={
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <CircularProgress size={60} sx={{ color: "#058ED0" }} />
      </Box>
    }>
      <SearchResultsContent />
    </Suspense>
  );
}
