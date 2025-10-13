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
import TextField from "@mui/material/TextField";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import { styled } from "@mui/material/styles";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Autocomplete from "@mui/material/Autocomplete";
import { VuelaVuelaLogoHeader, VuelaVuelaLogoSmall, Icon } from "../../src/components";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import { useAuth } from "../../src/contexts/AuthContext";
import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { apiService } from "../../src/services/api";
import Snackbar from "@mui/material/Snackbar";
import Collapse from "@mui/material/Collapse";

// Datos para los formularios
const cities = [
  "Bogotá", "Medellín", "Cali", "Cartagena", "Barranquilla", "Bucaramanga",
  "Pereira", "Santa Marta", "Cúcuta", "Manizales", "Pasto", "Armenia",
  "Ibagué", "Villavicencio", "Neiva", "Valledupar", "Montería", "Sincelejo",
  "Popayán", "Tunja", "Florencia", "Riohacha", "Quibdó", "Leticia",
  "San Andrés", "Providencia", "Madrid", "Barcelona", "París", "Londres", 
  "Nueva York", "Los Ángeles", "Miami", "Cancún", "Lima", "Buenos Aires", 
  "São Paulo", "Río de Janeiro"
];

const passengers = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

// Rangos de precios en COP
const priceRanges = [
  { value: "", label: "Cualquier precio" },
  { value: "100000-300000", label: "$100,000 - $300,000 COP" },
  { value: "300000-600000", label: "$300,000 - $600,000 COP" },
  { value: "600000-1000000", label: "$600,000 - $1,000,000 COP" },
  { value: "1000000-2000000", label: "$1,000,000 - $2,000,000 COP" },
  { value: "2000000+", label: "Más de $2,000,000 COP" }
];

// Styled components
const GradientAppBar = styled(AppBar)({
  background: "linear-gradient(135deg, #058ED0 0%, #0369a1 50%, #1e40af 100%)",
  boxShadow: "0 4px 20px rgba(5, 142, 208, 0.3)",
});

const SearchSection = styled(Box)({
  background: "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)",
  padding: "2rem 0",
  borderBottom: "1px solid #e2e8f0",
});

const StyledTextField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    backgroundColor: "#ffffff",
    transition: "all 0.3s ease",
    "&:hover": {
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
    },
    "&.Mui-focused": {
      boxShadow: "0 4px 16px rgba(5, 142, 208, 0.2)",
    },
  },
});

const SearchButton = styled(Button)({
  borderRadius: "12px",
  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
  color: "white",
  fontWeight: "600",
  padding: "16px 32px",
  fontSize: "1rem",
  boxShadow: "0 4px 16px rgba(16, 185, 129, 0.3)",
  "&:hover": {
    background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
    transform: "translateY(-2px)",
    boxShadow: "0 8px 24px rgba(16, 185, 129, 0.4)",
  },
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
  codigovuelo: string;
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
}

interface SearchData {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  passengers: string;
  priceRange: string;
  isOneWay: boolean;
}

interface SearchErrors {
  origin?: string;
  destination?: string;
  departureDate?: string;
  returnDate?: string;
}

function BusquedaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, isAuthenticated, logout } = useAuth();

  // Estados para la búsqueda
  const [searchData, setSearchData] = useState<SearchData>({
    origin: "",
    destination: "",
    departureDate: "",
    returnDate: "",
    passengers: "1",
    priceRange: "",
    isOneWay: false
  });
  
  const [searchErrors, setSearchErrors] = useState<SearchErrors>({});
  const [searchLoading, setSearchLoading] = useState(false);
  
  // Estados para los resultados
  const [loading, setLoading] = useState(false);
  const [flights, setFlights] = useState<any[]>([]);
  const [returnFlights, setReturnFlights] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  
  // Estados para la interfaz
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [profileMenuAnchor, setProfileMenuAnchor] = useState<null | HTMLElement>(null);
  const [expandedFlight, setExpandedFlight] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "error" as "error" | "success" | "info" | "warning"
  });

  // Cargar parámetros iniciales de la URL
  useEffect(() => {
    const params: SearchData = {
      origin: searchParams.get("origin") || "",
      destination: searchParams.get("destination") || "",
      departureDate: searchParams.get("departureDate") || "",
      returnDate: searchParams.get("returnDate") || "",
      passengers: searchParams.get("passengers") || "1", // Por defecto 1 pasajero
      priceRange: searchParams.get("priceRange") || "",
      isOneWay: searchParams.get("isOneWay") === "true" || false
    };

    setSearchData(params);

    // Si vienen parámetros válidos, realizar búsqueda automáticamente
    if (params.origin && params.destination && params.departureDate && (params.isOneWay || params.returnDate)) {
      searchFlights(params);
    }
  }, []);

  const validateSearch = (): boolean => {
    const errors: SearchErrors = {};
    let isValid = true;

    if (!searchData.origin.trim()) {
      errors.origin = "Por favor selecciona el origen";
      isValid = false;
    }

    if (!searchData.destination.trim()) {
      errors.destination = "Por favor selecciona el destino";
      isValid = false;
    }

    if (searchData.origin === searchData.destination) {
      errors.destination = "El destino debe ser diferente al origen";
      isValid = false;
    }

    if (!searchData.departureDate) {
      errors.departureDate = "Por favor selecciona la fecha de salida";
      isValid = false;
    }

    // Solo validar fecha de regreso si no es vuelo único
    if (!searchData.isOneWay) {
      if (!searchData.returnDate) {
        errors.returnDate = "Por favor selecciona la fecha de regreso";
        isValid = false;
      }

      if (searchData.departureDate && searchData.returnDate && 
          new Date(searchData.departureDate) >= new Date(searchData.returnDate)) {
        errors.returnDate = "La fecha de regreso debe ser posterior a la de salida";
        isValid = false;
      }
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (searchData.departureDate && new Date(searchData.departureDate) < today) {
      errors.departureDate = "La fecha de salida no puede ser anterior a hoy";
      isValid = false;
    }

    setSearchErrors(errors);
    return isValid;
  };

  const searchFlights = async (params: SearchData) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      console.log('🔍 Buscando vuelos con parámetros:', params);
      
      const searchRequest: any = {
        origin: params.origin,
        destination: params.destination,
        departureDate: params.departureDate,
        passengers: params.passengers,
        isOneWay: params.isOneWay
      };

      // Solo agregar returnDate si no es vuelo único
      if (!params.isOneWay && params.returnDate) {
        searchRequest.returnDate = params.returnDate;
      }
      
      const response = await apiService.searchFlights(searchRequest);

      console.log('✅ Respuesta de la API:', response);

      let filteredOutbound = response.outboundFlights;
      let filteredReturn = params.isOneWay ? [] : response.returnFlights;

      // Aplicar filtro de precio si está seleccionado
      if (params.priceRange && params.priceRange !== "") {
        const filterByPrice = (flights: any[]) => {
          return flights.filter(flight => {
            const price = flight.costo;
            if (params.priceRange === "2000000+") {
              return price >= 2000000;
            }
            const [min, max] = params.priceRange.split('-').map(Number);
            return price >= min && price <= max;
          });
        };

        filteredOutbound = filterByPrice(filteredOutbound);
        if (!params.isOneWay) {
          filteredReturn = filterByPrice(filteredReturn);
        }
      }

      // Mensajes de error específicos por tipo de vuelo
      if (params.isOneWay) {
        if (filteredOutbound.length === 0) {
          setError(`No se encontraron vuelos disponibles de ${params.origin} a ${params.destination} para la fecha ${params.departureDate}.`);
        }
      } else {
        if (filteredOutbound.length === 0 && filteredReturn.length === 0) {
          setError(`No se encontraron vuelos disponibles que coincidan con tus criterios de búsqueda.`);
        } else if (filteredOutbound.length === 0) {
          setError(`No se encontraron vuelos de ida disponibles de ${params.origin} a ${params.destination} para la fecha ${params.departureDate}.`);
        } else if (filteredReturn.length === 0) {
          setError(`No se encontraron vuelos de regreso disponibles de ${params.destination} a ${params.origin} para la fecha ${params.returnDate}.`);
        }
      }

      setFlights(filteredOutbound);
      setReturnFlights(filteredReturn);
    } catch (err: any) {
      console.error("❌ Error searching flights:", err);
      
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
      setSearchLoading(false);
    }
  };

  const handleSearch = () => {
    if (!validateSearch()) {
      setSnackbar({
        open: true,
        message: "Por favor completa todos los campos correctamente",
        severity: "error"
      });
      return;
    }

    setSearchErrors({});
    setSearchLoading(true);
    searchFlights(searchData);
  };

  const handleSelectFlight = (outboundFlight: any, returnFlight: any) => {
    const params = new URLSearchParams({
      outboundFlightId: outboundFlight.id,
      passengers: searchData.passengers,
      isOneWay: searchData.isOneWay.toString()
    });
    
    // Solo agregar returnFlightId si no es vuelo único
    if (returnFlight && !searchData.isOneWay) {
      params.append('returnFlightId', returnFlight.id);
    }
    
    router.push(`/cart?${params.toString()}`);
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
    router.push('/');
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <>
      {/* Header */}
      <GradientAppBar position="sticky">
        <Toolbar>
          <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1 }}>
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => router.push('/')}
              sx={{ mr: 2 }}
            >
              <VuelaVuelaLogoSmall />
            </IconButton>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, ml: 1 }}>
              Búsqueda de Vuelos
            </Typography>
          </Box>

          {/* Usuario autenticado */}
          {isAuthenticated && user ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography variant="body2" sx={{ color: "#e2e8f0" }}>
                ¡Hola, {user.nombre || user.usuario}!
              </Typography>
              <IconButton
                onClick={handleProfileMenuOpen}
                color="inherit"
              >
                <Avatar 
                  src={user.imagen ? `data:image/jpeg;base64,${user.imagen}` : undefined}
                  sx={{ 
                    bgcolor: "#fbbf24", 
                    color: "#1e3a8a",
                    width: 32, 
                    height: 32,
                    fontSize: "0.9rem",
                    fontWeight: "bold"
                  }}
                >
                  {user.nombre && user.apellido 
                    ? `${user.nombre.charAt(0)}${user.apellido.charAt(0)}`.toUpperCase()
                    : user.usuario 
                      ? user.usuario.charAt(0).toUpperCase()
                      : "U"
                  }
                </Avatar>
              </IconButton>
              <Menu
                anchorEl={profileMenuAnchor}
                open={Boolean(profileMenuAnchor)}
                onClose={handleProfileMenuClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              >
                <MenuItem onClick={handleProfileClick}>
                  <Icon name="Person" sx={{ mr: 1 }} />
                  Mi Perfil
                </MenuItem>
                <MenuItem onClick={handleLogout}>
                  <Icon name="Logout" sx={{ mr: 1 }} />
                  Cerrar Sesión
                </MenuItem>
              </Menu>
            </Box>
          ) : (
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button 
                color="inherit" 
                onClick={() => router.push('/password/login')}
                sx={{ textTransform: "none", fontWeight: "500" }}
              >
                Iniciar Sesión
              </Button>
              <Button 
                variant="outlined" 
                onClick={() => router.push('/password/signup')}
                sx={{ 
                  color: "white", 
                  borderColor: "white",
                  textTransform: "none", 
                  fontWeight: "500",
                  "&:hover": { 
                    borderColor: "#fbbf24", 
                    backgroundColor: "rgba(251, 191, 36, 0.1)" 
                  }
                }}
              >
                Registrarse
              </Button>
            </Box>
          )}
        </Toolbar>
      </GradientAppBar>

      {/* Formulario de Búsqueda */}
      <SearchSection>
        <Container maxWidth="xl">
          <Typography 
            variant="h4" 
            component="h1" 
            gutterBottom 
            sx={{ 
              fontWeight: "bold", 
              color: "#1e40af", 
              textAlign: "center",
              mb: 4
            }}
          >
            Buscar Vuelos
          </Typography>

          <Typography 
            variant="body1" 
            sx={{ 
              textAlign: "center",
              mb: 3,
              color: "#64748b",
              maxWidth: "600px",
              mx: "auto"
            }}
          >
            Refina tu búsqueda de vuelos ajustando los criterios. Aquí puedes modificar fechas, 
            agregar el número de pasajeros y filtrar por rango de precios.
          </Typography>
          
          <Box sx={{ 
            display: "flex", 
            flexWrap: "wrap", 
            gap: 2, 
            alignItems: "flex-start",
            justifyContent: "center"
          }}>
            {/* Origen */}
            <Box sx={{ flex: "1 1 200px", minWidth: "200px" }}>
              <Autocomplete
                options={cities}
                value={searchData.origin}
                onChange={(_, value) => setSearchData({...searchData, origin: value || ""})}
                sx={{
                  "& .MuiAutocomplete-popupIndicator": {
                    color: "#64748b",
                  },
                  "& .MuiAutocomplete-clearIndicator": {
                    color: "#64748b",
                  },
                }}
                renderInput={(params) => (
                  <StyledTextField
                    {...params}
                    label="Origen"
                    placeholder="¿Desde dónde viajas?"
                    error={!!searchErrors.origin}
                    helperText={searchErrors.origin}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="FlightTakeoff" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Box>

            {/* Destino */}
            <Box sx={{ flex: "1 1 200px", minWidth: "200px" }}>
              <Autocomplete
                options={cities}
                value={searchData.destination}
                onChange={(_, value) => setSearchData({...searchData, destination: value || ""})}
                sx={{
                  "& .MuiAutocomplete-popupIndicator": {
                    color: "#64748b",
                  },
                  "& .MuiAutocomplete-clearIndicator": {
                    color: "#64748b",
                  },
                }}
                renderInput={(params) => (
                  <StyledTextField
                    {...params}
                    label="Destino"
                    placeholder="¿A dónde vas?"
                    error={!!searchErrors.destination}
                    helperText={searchErrors.destination}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="FlightLand" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Box>

            {/* Tipo de Vuelo */}
            <Box sx={{ flex: "1 1 200px", minWidth: "200px" }}>
              <Autocomplete
                options={[
                  { value: false, label: "Ida y Vuelta" },
                  { value: true, label: "Solo Ida" }
                ]}
                value={searchData.isOneWay ? { value: true, label: "Solo Ida" } : { value: false, label: "Ida y Vuelta" }}
                onChange={(_, value) => {
                  const isOneWay = value?.value || false;
                  setSearchData({
                    ...searchData, 
                    isOneWay,
                    returnDate: isOneWay ? "" : searchData.returnDate
                  });
                }}
                getOptionLabel={(option) => option.label}
                sx={{
                  "& .MuiAutocomplete-popupIndicator": {
                    color: "#64748b",
                  },
                  "& .MuiAutocomplete-clearIndicator": {
                    color: "#64748b",
                  },
                }}
                renderInput={(params) => (
                  <StyledTextField
                    {...params}
                    label="Tipo de Vuelo"
                    placeholder="Seleccionar tipo"
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="FlightTakeoff" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Box>

            {/* Fecha de Salida */}
            <Box sx={{ flex: "1 1 200px", minWidth: "200px" }}>
              <StyledTextField
                fullWidth
                label="Fecha de Salida"
                type="date"
                value={searchData.departureDate}
                onChange={(e) => setSearchData({...searchData, departureDate: e.target.value})}
                error={!!searchErrors.departureDate}
                helperText={searchErrors.departureDate}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="CalendarToday" sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            {/* Fecha de Regreso - Solo si no es vuelo único */}
            {!searchData.isOneWay && (
              <Box sx={{ flex: "1 1 200px", minWidth: "200px" }}>
                <StyledTextField
                  fullWidth
                  label="Fecha de Regreso"
                  type="date"
                  value={searchData.returnDate}
                  onChange={(e) => setSearchData({...searchData, returnDate: e.target.value})}
                  error={!!searchErrors.returnDate}
                  helperText={searchErrors.returnDate}
                  InputLabelProps={{ shrink: true }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="CalendarToday" sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
            )}

            {/* Pasajeros */}
            <Box sx={{ flex: "1 1 150px", minWidth: "150px" }}>
              <Autocomplete
                options={passengers}
                value={searchData.passengers}
                onChange={(_, value) => setSearchData({...searchData, passengers: value || "1"})}
                sx={{
                  "& .MuiAutocomplete-popupIndicator": {
                    color: "#64748b",
                  },
                  "& .MuiAutocomplete-clearIndicator": {
                    color: "#64748b",
                  },
                }}
                renderInput={(params) => (
                  <StyledTextField
                    {...params}
                    label="Pasajeros"
                    placeholder="Seleccionar pasajeros"
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="Person" sx={{ color: "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Box>

            {/* Rango de Precio */}
            <Box sx={{ flex: "1 1 200px", minWidth: "200px" }}>
              <Autocomplete
                options={priceRanges}
                value={priceRanges.find(option => option.value === searchData.priceRange) || priceRanges[0]}
                onChange={(_, value) => setSearchData({...searchData, priceRange: value?.value || ""})}
                getOptionLabel={(option) => option.label}
                sx={{
                  "& .MuiAutocomplete-popupIndicator": {
                    color: "#64748b",
                  },
                  "& .MuiAutocomplete-clearIndicator": {
                    color: "#64748b",
                  },
                }}
                renderInput={(params) => (
                  <StyledTextField
                    {...params}
                    label="Rango de Precio"
                    placeholder="Seleccionar presupuesto"
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <span style={{ color: "#64748b", fontSize: "24px" }}>💰</span>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Box>

            {/* Botón de Búsqueda */}
            <Box sx={{ flex: "0 0 auto", minWidth: "120px" }}>
              <SearchButton
                fullWidth
                variant="contained"
                startIcon={searchLoading ? <CircularProgress size={20} sx={{ color: "#1e40af" }} /> : <Icon name="Search" />}
                onClick={handleSearch}
                disabled={searchLoading}
                sx={{ height: "56px" }}
              >
                {searchLoading ? "BUSCANDO..." : "BUSCAR"}
              </SearchButton>
            </Box>
          </Box>
        </Container>
      </SearchSection>

      {/* Resultados */}
      <Box sx={{ flexGrow: 1, py: 4, backgroundColor: "#f8fafc", minHeight: "60vh" }}>
        <Container maxWidth="xl">
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
              <CircularProgress size={60} />
              <Typography variant="h6" sx={{ ml: 2, color: "#64748b" }}>
                Buscando vuelos disponibles...
              </Typography>
            </Box>
          )}

          {error && (
            <Alert 
              severity="info" 
              sx={{ 
                mb: 4, 
                borderRadius: 2,
                "& .MuiAlert-message": {
                  fontSize: "1.1rem"
                }
              }}
            >
              {error}
            </Alert>
          )}

          {hasSearched && !loading && !error && flights.length > 0 && (searchData.isOneWay || returnFlights.length > 0) && (
            <Box>
              <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: "bold", color: "#1e40af", mb: 3 }}>
                Resultados de Búsqueda
              </Typography>
              
              <Typography variant="body1" sx={{ mb: 4, color: "#64748b" }}>
                {searchData.isOneWay 
                  ? `Encontramos ${flights.length} vuelos de ida para tu búsqueda. Selecciona el que más te convenga.`
                  : `Encontramos ${flights.length} vuelos de ida y ${returnFlights.length} vuelos de regreso para tu búsqueda. Selecciona una combinación para continuar con la reserva.`
                }
              </Typography>

              {/* Lista de vuelos */}
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                {flights.map((outboundFlight) => (
                  <FlightCard key={outboundFlight.id}>
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="h6" component="h3" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2 }}>
                        Vuelo de Ida: {outboundFlight.origen} → {outboundFlight.destino}
                      </Typography>
                      
                      {/* Barra compacta del vuelo de ida */}
                      <Box 
                        sx={{ 
                          display: "flex", 
                          alignItems: "center", 
                          justifyContent: "space-between", 
                          flexWrap: "wrap", 
                          gap: 2, 
                          mb: 2,
                          p: 2,
                          backgroundColor: "#f8fafc",
                          borderRadius: 2,
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            backgroundColor: "#f1f5f9",
                            transform: "translateY(-1px)"
                          }
                        }}
                        onClick={() => setExpandedFlight(expandedFlight === `outbound-${outboundFlight.id}` ? null : `outbound-${outboundFlight.id}`)}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                          <Chip 
                            icon={<Icon name="FlightTakeoff" />}
                            label={`${outboundFlight.flightNumber || outboundFlight.codigovuelo} - ${outboundFlight.airline || outboundFlight.aerolinea}`}
                            variant="outlined"
                            size="small"
                          />
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: "600", color: "#334155" }}>
                              {outboundFlight.departureTime || outboundFlight.horasalida} - {outboundFlight.arrivalTime || outboundFlight.horallegada}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                              {outboundFlight.duration || outboundFlight.duracion}
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <PriceTag sx={{ fontSize: "1.1rem", padding: "8px 16px" }}>
                            {formatPrice(outboundFlight.price || outboundFlight.costo)}
                          </PriceTag>
                          <IconButton size="small">
                            <Icon name={expandedFlight === `outbound-${outboundFlight.id}` ? "ExpandLess" : "ExpandMore"} />
                          </IconButton>
                        </Box>
                      </Box>

                      {/* Información detallada expandible */}
                      <Collapse in={expandedFlight === `outbound-${outboundFlight.id}`}>
                        <Box sx={{ mb: 3, p: 2, backgroundColor: "#f8fafc", borderRadius: 2, border: "1px solid #e2e8f0" }}>
                          <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2 }}>
                            Detalles del Vuelo
                          </Typography>
                          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 2 }}>
                            <Box>
                              <Typography variant="caption" color="textSecondary">Código de Vuelo</Typography>
                              <Typography variant="body2" sx={{ fontWeight: "600" }}>
                                {outboundFlight.flightNumber || outboundFlight.codigovuelo}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" color="textSecondary">Aerolínea</Typography>
                              <Typography variant="body2" sx={{ fontWeight: "600" }}>
                                {outboundFlight.airline || outboundFlight.aerolinea}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" color="textSecondary">Fecha de Salida</Typography>
                              <Typography variant="body2" sx={{ fontWeight: "600" }}>
                                {formatDate(outboundFlight.departureDate || outboundFlight.fechasalida)}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" color="textSecondary">Fecha de Llegada</Typography>
                              <Typography variant="body2" sx={{ fontWeight: "600" }}>
                                {formatDate(outboundFlight.arrivalDate || outboundFlight.fechallegada)}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" color="textSecondary">Hora de Salida</Typography>
                              <Typography variant="body2" sx={{ fontWeight: "600" }}>
                                {outboundFlight.departureTime || outboundFlight.horasalida}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" color="textSecondary">Hora de Llegada</Typography>
                              <Typography variant="body2" sx={{ fontWeight: "600" }}>
                                {outboundFlight.arrivalTime || outboundFlight.horallegada}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" color="textSecondary">Duración</Typography>
                              <Typography variant="body2" sx={{ fontWeight: "600" }}>
                                {outboundFlight.duration || outboundFlight.duracion}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" color="textSecondary">Asientos Disponibles</Typography>
                              <Typography variant="body2" sx={{ fontWeight: "600" }}>
                                {outboundFlight.availableSeats || outboundFlight.asientosdisponibles}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" color="textSecondary">Clase</Typography>
                              <Typography variant="body2" sx={{ fontWeight: "600" }}>
                                {outboundFlight.class || outboundFlight.tipo}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" color="textSecondary">Precio</Typography>
                              <Typography variant="body2" sx={{ fontWeight: "600", color: "#10b981" }}>
                                {formatPrice(outboundFlight.price || outboundFlight.costo)}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      </Collapse>

                      {!searchData.isOneWay && (
                        <>
                          <Divider sx={{ my: 2 }} />

                          <Typography variant="h6" component="h4" sx={{ fontWeight: "bold", color: "#1e40af", mb: 2 }}>
                            Selecciona tu vuelo de regreso: {outboundFlight.destino} → {outboundFlight.origen}
                          </Typography>
                        </>
                      )}

                      {/* Para vuelos únicos, mostrar botón de seleccionar directamente */}
                      {searchData.isOneWay && (
                        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
                          <ActionButton 
                            variant="contained" 
                            size="large"
                            onClick={() => handleSelectFlight(outboundFlight, null)}
                          >
                            Seleccionar Vuelo
                          </ActionButton>
                        </Box>
                      )}

                      {!searchData.isOneWay && (
                        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 2 }}>
                        {returnFlights.map((returnFlight) => (
                          <Card 
                            key={returnFlight.id}
                            sx={{ 
                              borderRadius: 2,
                              transition: "all 0.2s ease",
                              "&:hover": {
                                transform: "translateY(-2px)",
                                boxShadow: 3
                              }
                            }}
                          >
                            <CardContent sx={{ p: 2 }}>
                              {/* Barra compacta del vuelo de regreso */}
                              <Box 
                                sx={{ 
                                  display: "flex", 
                                  justifyContent: "space-between", 
                                  alignItems: "center", 
                                  mb: 1,
                                  cursor: "pointer"
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedFlight(expandedFlight === `return-${returnFlight.id}` ? null : `return-${returnFlight.id}`);
                                }}
                              >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                  <Chip 
                                    icon={<Icon name="FlightLand" />}
                                    label={`${returnFlight.flightNumber || returnFlight.codigovuelo} - ${returnFlight.airline || returnFlight.aerolinea}`}
                                    size="small"
                                    variant="outlined"
                                  />
                                  <IconButton size="small">
                                    <Icon name={expandedFlight === `return-${returnFlight.id}` ? "ExpandLess" : "ExpandMore"} />
                                  </IconButton>
                                </Box>
                                <Typography variant="h6" sx={{ fontWeight: "bold", color: "#10b981" }}>
                                  {formatPrice(returnFlight.price || returnFlight.costo)}
                                </Typography>
                              </Box>
                              
                              <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                                {formatDate(returnFlight.departureDate || returnFlight.fechasalida)} • {returnFlight.departureTime || returnFlight.horasalida} - {returnFlight.arrivalTime || returnFlight.horallegada}
                              </Typography>
                              
                              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                                Duración: {returnFlight.duration || returnFlight.duracion}
                              </Typography>

                              {/* Información detallada expandible */}
                              <Collapse in={expandedFlight === `return-${returnFlight.id}`}>
                                <Box sx={{ mb: 2, p: 2, backgroundColor: "#f8fafc", borderRadius: 1, border: "1px solid #e2e8f0" }}>
                                  <Typography variant="subtitle2" sx={{ fontWeight: "bold", color: "#1e40af", mb: 1 }}>
                                    Detalles del Vuelo de Regreso
                                  </Typography>
                                  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 1, fontSize: "0.8rem" }}>
                                    <Box>
                                      <Typography variant="caption" color="textSecondary">Código</Typography>
                                      <Typography variant="body2" sx={{ fontWeight: "600", fontSize: "0.8rem" }}>
                                        {returnFlight.flightNumber || returnFlight.codigovuelo}
                                      </Typography>
                                    </Box>
                                    <Box>
                                      <Typography variant="caption" color="textSecondary">Aerolínea</Typography>
                                      <Typography variant="body2" sx={{ fontWeight: "600", fontSize: "0.8rem" }}>
                                        {returnFlight.airline || returnFlight.aerolinea}
                                      </Typography>
                                    </Box>
                                    <Box>
                                      <Typography variant="caption" color="textSecondary">Asientos</Typography>
                                      <Typography variant="body2" sx={{ fontWeight: "600", fontSize: "0.8rem" }}>
                                        {returnFlight.availableSeats || returnFlight.asientosdisponibles}
                                      </Typography>
                                    </Box>
                                    <Box>
                                      <Typography variant="caption" color="textSecondary">Clase</Typography>
                                      <Typography variant="body2" sx={{ fontWeight: "600", fontSize: "0.8rem" }}>
                                        {returnFlight.class || returnFlight.tipo}
                                      </Typography>
                                    </Box>
                                  </Box>
                                </Box>
                              </Collapse>

                              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 2 }}>
                                <Typography variant="body2" sx={{ fontWeight: "bold", color: "#1e40af" }}>
                                  Total: {formatPrice((outboundFlight.price || outboundFlight.costo) + (returnFlight.price || returnFlight.costo))}
                                </Typography>
                                <ActionButton 
                                  variant="contained" 
                                  size="small"
                                  onClick={() => handleSelectFlight(outboundFlight, returnFlight)}
                                >
                                  Seleccionar
                                </ActionButton>
                              </Box>
                            </CardContent>
                          </Card>
                        ))}
                        </Box>
                      )}
                    </CardContent>
                  </FlightCard>
                ))}
              </Box>
            </Box>
          )}

          {hasSearched && !loading && !error && (flights.length === 0 || (!searchData.isOneWay && returnFlights.length === 0)) && (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Icon name="Search" sx={{ fontSize: 80, color: "#94a3b8", mb: 2 }} />
              <Typography variant="h5" component="h2" gutterBottom sx={{ color: "#64748b" }}>
                No se encontraron vuelos
              </Typography>
              <Typography variant="body1" sx={{ color: "#94a3b8", mb: 4 }}>
                Intenta modificar tus criterios de búsqueda para encontrar más opciones.
              </Typography>
            </Box>
          )}

          {!hasSearched && (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Icon name="Search" sx={{ fontSize: 80, color: "#94a3b8", mb: 2 }} />
              <Typography variant="h5" component="h2" gutterBottom sx={{ color: "#64748b" }}>
                Encuentra tu vuelo perfecto
              </Typography>
              <Typography variant="body1" sx={{ color: "#94a3b8" }}>
                Completa el formulario de búsqueda para encontrar los mejores vuelos disponibles.
              </Typography>
            </Box>
          )}
        </Container>
      </Box>

      {/* Snackbar para errores */}
      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={6000} 
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default function BusquedaPage() {
  return (
    <Suspense fallback={
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress size={60} />
      </Box>
    }>
      <BusquedaContent />
    </Suspense>
  );
}