"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import TextField from "@mui/material/TextField";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import { styled } from "@mui/material/styles";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Autocomplete from "@mui/material/Autocomplete";
import Slider from "@mui/material/Slider";
import { VuelaVuelaLogoHeader, VuelaVuelaLogoSmall, Icon, Header } from "../../src/components";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import { useAuth } from "../../src/contexts/AuthContext";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { apiService } from "../../src/services/api";
import { cartService, type CartItem } from "../../src/services/cartService";
import Snackbar from "@mui/material/Snackbar";
import Collapse from "@mui/material/Collapse";
import { AuthModal, CartAnimation } from "../../src/components";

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

// Constantes para el slider de precios
const MIN_PRICE = 100000;
const MAX_PRICE = 5000000;
const MIN_DISTANCE = 100000;

// Styled components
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
  priceRange: number[];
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
    priceRange: [MIN_PRICE, MAX_PRICE],
    isOneWay: false
  });
  
  const [searchErrors, setSearchErrors] = useState<SearchErrors>({});
  const [searchLoading, setSearchLoading] = useState(false);
  const [addingToCart, setAddingToCart] = useState<string | null>(null); // ID del vuelo que se está agregando
  
  // Estados para los resultados
  const [loading, setLoading] = useState(false);
  const [flights, setFlights] = useState<any[]>([]);
  const [returnFlights, setReturnFlights] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  
  // Estados para la interfaz
  const [expandedFlight, setExpandedFlight] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "error" as "error" | "success" | "info" | "warning"
  });
  
  // Estados para modal de autenticación y animación
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showCartAnimation, setShowCartAnimation] = useState(false);
  const [cartAnimationData, setCartAnimationData] = useState<{
    codigoVuelo: string;
    origen: string;
    destino: string;
    passengers: number;
  } | null>(null);

  // Cargar parámetros iniciales de la URL
  useEffect(() => {
    const priceRangeParam = searchParams.get("priceRange");
    let priceRange = [MIN_PRICE, MAX_PRICE];
    
    if (priceRangeParam) {
      try {
        const rangeParts = priceRangeParam.split('-').map(Number);
        if (rangeParts.length === 2 && !isNaN(rangeParts[0]) && !isNaN(rangeParts[1])) {
          priceRange = [rangeParts[0], rangeParts[1]];
        }
      } catch (e) {
        // Si hay error parseando, usar valores por defecto
        priceRange = [MIN_PRICE, MAX_PRICE];
      }
    }

    const params: SearchData = {
      origin: searchParams.get("origin") || "",
      destination: searchParams.get("destination") || "",
      departureDate: searchParams.get("departureDate") || "",
      returnDate: searchParams.get("returnDate") || "",
      passengers: searchParams.get("passengers") || "1", // Por defecto 1 pasajero
      priceRange: priceRange,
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
          new Date(searchData.departureDate) > new Date(searchData.returnDate)) {
        errors.returnDate = "La fecha de regreso no puede ser anterior a la fecha de salida";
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
      if (params.priceRange && params.priceRange.length === 2) {
        const [minPrice, maxPrice] = params.priceRange;
        const filterByPrice = (flights: any[]) => {
          return flights.filter(flight => {
            const price = flight.costo;
            return price >= minPrice && price <= maxPrice;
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

  // Funciones para el slider de precios
  const handlePriceRangeChange = (event: Event, newValue: number[], activeThumb: number) => {
    if (activeThumb === 0) {
      setSearchData({
        ...searchData, 
        priceRange: [Math.min(newValue[0], searchData.priceRange[1] - MIN_DISTANCE), searchData.priceRange[1]]
      });
    } else {
      setSearchData({
        ...searchData, 
        priceRange: [searchData.priceRange[0], Math.max(newValue[1], searchData.priceRange[0] + MIN_DISTANCE)]
      });
    }
  };

  const formatPriceLabel = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleSelectFlight = async (outboundFlight: any, returnFlight: any) => {
    // Verificar que el usuario esté autenticado
    if (!isAuthenticated || !user || !user.idcliente) {
      setShowAuthModal(true);
      return;
    }

    const flightKey = `${outboundFlight.id}${returnFlight ? `-${returnFlight.id}` : ''}`;
    setAddingToCart(flightKey);

    try {
      // Agregar vuelo de ida al carrito
      const outboundCartItem: CartItem = {
        idVuelo: parseInt(outboundFlight.id),
        passengers: parseInt(searchData.passengers),
        codigoVuelo: outboundFlight.codigovuelo,
        origen: outboundFlight.origen,
        destino: outboundFlight.destino,
        fechaSalida: outboundFlight.fechasalida,
        horaSalida: outboundFlight.horasalida,
        fechaLlegada: outboundFlight.fechallegada,
        horaLlegada: outboundFlight.horallegada,
        duracion: outboundFlight.duracion,
        costo: outboundFlight.costo,
        tipo: outboundFlight.tipo || 'Económica',
        aerolinea: outboundFlight.aerolinea,
        image: cartService.getDestinationImage(outboundFlight.destino)
      };

      await cartService.addToCart(user.idcliente, outboundCartItem);

      // Agregar vuelo de regreso si existe
      if (returnFlight && !searchData.isOneWay) {
        const returnCartItem: CartItem = {
          idVuelo: parseInt(returnFlight.id),
          passengers: parseInt(searchData.passengers),
          codigoVuelo: returnFlight.codigovuelo,
          origen: returnFlight.origen,
          destino: returnFlight.destino,
          fechaSalida: returnFlight.fechasalida,
          horaSalida: returnFlight.horasalida,
          fechaLlegada: returnFlight.fechallegada,
          horaLlegada: returnFlight.horallegada,
          duracion: returnFlight.duracion,
          costo: returnFlight.costo,
          tipo: returnFlight.tipo || 'Económica',
          aerolinea: returnFlight.aerolinea,
          image: cartService.getDestinationImage(returnFlight.destino)
        };

        await cartService.addToCart(user.idcliente, returnCartItem);
      }

      // Preparar datos para la animación
      setCartAnimationData({
        codigoVuelo: outboundFlight.codigovuelo,
        origen: outboundFlight.origen,
        destino: outboundFlight.destino,
        passengers: parseInt(searchData.passengers)
      });

      // Mostrar animación del carrito
      setShowCartAnimation(true);

    } catch (error: any) {
      console.error('Error agregando vuelos al carrito:', error);
      setSnackbar({
        open: true,
        message: error.message || "Error al agregar vuelos al carrito. Por favor intenta nuevamente.",
        severity: "error"
      });
    } finally {
      setAddingToCart(null);
    }
  };

  // Funciones para el modal de autenticación
  const handleAuthModalLogin = () => {
    setShowAuthModal(false);
    router.push('/password/login');
  };

  const handleAuthModalContinue = () => {
    setShowAuthModal(false);
  };

  // Función para cuando termina la animación del carrito
  const handleCartAnimationComplete = () => {
    setShowCartAnimation(false);
    setCartAnimationData(null);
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
      <Header showCartButton={true} showReserveButton={false} />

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

          {/* Grid separado para el slider de precios */}
          <Box sx={{ 
            display: "flex", 
            justifyContent: "center",
            mt: 3
          }}>
            <Box sx={{ width: "100%", maxWidth: "100%" }}>
              <Box sx={{ 
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "28px 32px",
                border: "1px solid #e2e8f0",
                transition: "all 0.3s ease",
                position: "relative",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
                "&:hover": {
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)",
                }
              }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
                  <span style={{ color: "#64748b", fontSize: "28px" }}></span>
                  <Typography variant="h6" sx={{ color: "#1e40af", fontWeight: "600", fontSize: "1.1rem" }}>
                    Filtrar por Rango de Precio
                  </Typography>
                </Box>
                
                <Typography variant="h5" sx={{ 
                  color: "#059669", 
                  fontWeight: "bold", 
                  mb: 5,
                  textAlign: "center",
                  fontSize: "1.3rem"
                }}>
                  {formatPriceLabel(searchData.priceRange[0])} - {formatPriceLabel(searchData.priceRange[1])}
                </Typography>
                
                {/* Contenedor del slider con espacio para tooltips */}
                <Box sx={{ 
                  px: 3, 
                  pt: 4, 
                  pb: 3,
                  position: "relative",
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "50px",
                    pointerEvents: "none"
                  }
                }}>
                  <Slider
                    value={searchData.priceRange}
                    onChange={handlePriceRangeChange}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => {
                      const formatted = formatPriceLabel(value);
                      return formatted.replace('$', '').replace(' COP', '').replace(',', '.').slice(0, -3) + 'K';
                    }}
                    min={MIN_PRICE}
                    max={MAX_PRICE}
                    step={50000}
                    disableSwap
                    sx={{
                      color: "#10b981",
                      height: 10,
                      width: "100%",
                      "& .MuiSlider-track": {
                        border: "none",
                        background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                        height: 10,
                      },
                      "& .MuiSlider-rail": {
                        color: "#e2e8f0",
                        opacity: 1,
                        height: 10,
                      },
                      "& .MuiSlider-thumb": {
                        height: 26,
                        width: 26,
                        backgroundColor: "#ffffff",
                        border: "4px solid #10b981",
                        boxShadow: "0 3px 12px rgba(16, 185, 129, 0.3)",
                        "&:focus, &:hover, &.Mui-active": {
                          boxShadow: "0 6px 16px rgba(16, 185, 129, 0.5)",
                        },
                        "&::before": {
                          display: "none",
                        },
                      },
                      "& .MuiSlider-valueLabel": {
                        fontSize: "12px",
                        fontWeight: "600",
                        backgroundColor: "#1e40af",
                        color: "white",
                        padding: "6px 10px",
                        borderRadius: "8px",
                        "&::before": {
                          border: "5px solid transparent",
                          borderTopColor: "#1e40af",
                          content: '""',
                          position: "absolute",
                          left: "50%",
                          bottom: "-10px",
                          transform: "translateX(-50%)",
                        },
                      },
                    }}
                  />
                </Box>
                
                <Box sx={{ display: "flex", justifyContent: "space-between", mt: 2, px: 3 }}>
                  <Typography variant="body2" sx={{ color: "#94a3b8", fontWeight: "500" }}>
                    Mínimo: {formatPriceLabel(MIN_PRICE)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#94a3b8", fontWeight: "500" }}>
                    Máximo: {formatPriceLabel(MAX_PRICE)}
                  </Typography>
                </Box>
              </Box>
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
                            disabled={!!addingToCart}
                            startIcon={
                              addingToCart === outboundFlight.id ? 
                                <CircularProgress size={16} sx={{ color: "white" }} /> : 
                                <Icon name="ShoppingCart" />
                            }
                          >
                            {addingToCart === outboundFlight.id ? "Agregando..." : "Agregar al Carrito"}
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
                                  disabled={!!addingToCart}
                                  startIcon={
                                    addingToCart === `${outboundFlight.id}-${returnFlight.id}` ? 
                                      <CircularProgress size={14} sx={{ color: "white" }} /> : 
                                      <Icon name="ShoppingCart" />
                                  }
                                >
                                  {addingToCart === `${outboundFlight.id}-${returnFlight.id}` ? "Agregando..." : "Agregar al Carrito"}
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

      {/* Modal de autenticación */}
      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLogin={handleAuthModalLogin}
        onContinueBrowsing={handleAuthModalContinue}
      />

      {/* Animación del carrito */}
      <CartAnimation
        show={showCartAnimation}
        onComplete={handleCartAnimationComplete}
        flightInfo={cartAnimationData || undefined}
      />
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