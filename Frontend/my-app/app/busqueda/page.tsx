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
import { VuelaVuelaLogoHeader, VuelaVuelaLogoSmall, Icon, Header, FlightSearchForm } from "../../src/components";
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
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { getCalculatedArrivalTime, getLocalArrivalString, getTimezoneForCity } from "../../src/services/timezoneService";

// Configurar plugins de dayjs
dayjs.extend(utc);
dayjs.extend(timezone);

// Las funciones de cálculo de hora local ahora se importan desde timezoneService

// Datos para los formularios - Listas separadas para lógica de restricción
const CIUDADES_COLOMBIANAS = [
  "Bogotá", "Medellín", "Cali", "Cartagena",
  "Pereira", 
];

const CIUDADES_EXTRANJERAS = [
  "Madrid", "Londres", "Nueva York", 
  "Miami", "Buenos Aires", 
];

// Lista completa de ciudades
const cities = [...CIUDADES_COLOMBIANAS, ...CIUDADES_EXTRANJERAS];

const passengers = ["1", "2", "3", "4", "5"];

// Constantes para el slider de precios - Rango más amplio para incluir todos los vuelos
const MIN_PRICE = 50000;    // Reducido de 100,000 a 50,000 COP
const MAX_PRICE = 10000000; // Aumentado de 5,000,000 a 10,000,000 COP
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
  clase: string;
  tipo: string;
  availableSeats: number;
}

interface SearchData {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  passengers: string;
  priceRange: number[];
  isRoundTrip: boolean;
}

interface SearchErrors {
  origin?: string;
  destination?: string;
  departureDate?: string;
  returnDate?: string;
}

// Funciones de utilidad para restricciones de ciudades
const getCiudadesDestinoDisponibles = (origen: string): string[] => {
  if (!origen) {
    return cities;
  }
  
  const esOrigenColombiano = CIUDADES_COLOMBIANAS.includes(origen);
  
  if (esOrigenColombiano) {
    // Si el origen es colombiano, puede ir a ciudades colombianas (nacionales) o extranjeras (internacionales)
    // Excluir solo la misma ciudad de origen
    return cities.filter(ciudad => ciudad !== origen);
  } else {
    // Si el origen es extranjero, el destino debe ser colombiano (solo vuelos internacionales)
    return CIUDADES_COLOMBIANAS;
  }
};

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
    isRoundTrip: true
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
      isRoundTrip: searchParams.get("tripType") !== "oneway" // true si no es "oneway", false si es "oneway"
    };

    setSearchData(params);

    // Si vienen parámetros válidos, realizar búsqueda automáticamente
    const hasRequiredParams = params.origin || params.destination || params.departureDate;
    console.log('🔍 Parámetros de URL detectados:', { params, hasRequiredParams });
    
    if (hasRequiredParams) {
      console.log('✅ Ejecutando búsqueda automática con parámetros de URL');
      // Usar setTimeout para asegurar que el estado se actualice primero
      setTimeout(() => {
        searchFlights(params);
      }, 100);
    }
  }, []);

  const validateSearch = (): boolean => {
    const errors: SearchErrors = {};
    let isValid = true;

    // Verificar que al menos un campo esté lleno
    const hasOrigin = searchData.origin && searchData.origin.trim();
    const hasDestination = searchData.destination && searchData.destination.trim();
    const hasDepartureDate = searchData.departureDate && searchData.departureDate.trim();
    const hasReturnDate = searchData.returnDate && searchData.returnDate.trim();
    
    const hasAnyField = hasOrigin || hasDestination || hasDepartureDate || hasReturnDate;
    
    console.log('🔍 DEBUG: Validando búsqueda:', {
      hasOrigin: !!hasOrigin,
      hasDestination: !!hasDestination,
      hasDepartureDate: !!hasDepartureDate,
      hasReturnDate: !!hasReturnDate,
      hasAnyField,
      searchData: {
        origin: searchData.origin,
        destination: searchData.destination,
        departureDate: searchData.departureDate,
        returnDate: searchData.returnDate,
        isRoundTrip: searchData.isRoundTrip
      }
    });
    
    // SIMPLIFICADO: Solo verificar que haya al menos un campo
    if (!hasAnyField) {
      errors.origin = "Por favor completa al menos un campo de búsqueda";
      console.log('❌ Validación falló: no hay ningún campo completado');
      isValid = false;
      setSearchErrors(errors);
      return isValid;
    }

    // Validar restricciones SOLO si ambos campos de ciudad están llenos
    if (hasOrigin && hasDestination) {
      if (searchData.origin === searchData.destination) {
        errors.destination = "El destino debe ser diferente al origen";
        console.log('❌ Validación falló: origen y destino iguales');
        isValid = false;
      }
    }

    // Validar fechas solo si están presentes - más flexible
    if (hasDepartureDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const departureDate = new Date(searchData.departureDate);
      
      if (departureDate < today) {
        errors.departureDate = "La fecha de salida no puede ser anterior a hoy";
        console.log('❌ Validación falló: fecha de salida en el pasado');
        isValid = false;
      }
    }

    // Solo validar fecha de regreso si es ida y vuelta Y ambas fechas están presentes
    if (searchData.isRoundTrip && hasDepartureDate && hasReturnDate) {
      const departureDate = new Date(searchData.departureDate);
      const returnDate = new Date(searchData.returnDate);
      
      if (departureDate >= returnDate) {
        errors.returnDate = "La fecha de regreso debe ser posterior a la fecha de salida";
        console.log('❌ Validación falló: fecha de regreso anterior o igual a salida');
        isValid = false;
      }
    }

    console.log('🔍 DEBUG: Resultado de validación final:', {
      isValid,
      errorsCount: Object.keys(errors).length,
      errors
    });
    
    setSearchErrors(errors);
    return isValid;
  };

  const searchFlights = async (params: SearchData) => {
    console.log('🚀 INICIANDO BÚSQUEDA DE VUELOS');
    console.log('📋 Parámetros recibidos:', params);
    
    setLoading(true);
    setError(null);
    setHasSearched(true);
    setFlights([]);
    setReturnFlights([]);

    try {
      console.log('🔍 DEBUG: Buscando vuelos con parámetros:', params);
      console.log('🔍 DEBUG: Price range especialmente:', params.priceRange);
      
      // Crear objeto de búsqueda con solo los campos que tienen valores válidos
      const searchRequest: any = {
        passengers: params.passengers || "1",
        isOneWay: !params.isRoundTrip
      };

      // Solo agregar campos si tienen valores válidos y no están vacíos
      if (params.origin && params.origin.trim()) {
        searchRequest.origin = params.origin.trim();
        console.log('✅ Agregando origen:', searchRequest.origin);
      }

      if (params.destination && params.destination.trim()) {
        searchRequest.destination = params.destination.trim();
        console.log('✅ Agregando destino:', searchRequest.destination);
      }

      if (params.departureDate && params.departureDate.trim()) {
        searchRequest.departureDate = params.departureDate.trim();
        console.log('✅ Agregando fecha de salida:', searchRequest.departureDate);
      }

      // Solo agregar returnDate si es ida y vuelta Y tiene valor válido
      if (!searchRequest.isOneWay && params.returnDate && params.returnDate.trim()) {
        searchRequest.returnDate = params.returnDate.trim();
        console.log('✅ Agregando fecha de regreso:', searchRequest.returnDate);
      }

      console.log('� Request final que se enviará al backend:', searchRequest);
      
      const response = await apiService.searchFlights(searchRequest);

      console.log('📥 Respuesta COMPLETA del backend:', response);

      // Verificar que la respuesta tenga la estructura esperada
      if (!response || typeof response !== 'object') {
        console.error('❌ Respuesta inválida del servidor:', response);
        throw new Error('Respuesta inválida del servidor');
      }

      // Extraer vuelos con valores por defecto seguros
      let filteredOutbound = response.outboundFlights || [];
      let filteredReturn = !params.isRoundTrip ? [] : (response.returnFlights || []);

      // 🧪 DEBUGGING: Verificar qué vuelos están llegando del backend
      console.log('🧪 DEBUGGING - Vuelos de ida desde backend:', filteredOutbound.map(f => ({ 
        codigoVuelo: f.flightNumber, 
        origen: f.origin, 
        destino: f.destination,
        fecha: f.departureDate 
      })));
      
      // 🧪 DEBUGGING: Verificar parámetros de búsqueda
      console.log('🧪 DEBUGGING - Parámetros de búsqueda usados:', {
        origin: params.origin,
        destination: params.destination,
        departureDate: params.departureDate,
        searchRequest
      });

      console.log('📊 Vuelos extraídos del response:', {
        outbound: filteredOutbound.length,
        return: filteredReturn.length,
        outboundSample: filteredOutbound.slice(0, 2),
        returnSample: filteredReturn.slice(0, 2)
      });
      
      // NOTA: El filtro de tiempo ya se aplica en el backend, no necesitamos duplicarlo aquí
      console.log('ℹ️ Backend ya aplicó filtro de tiempo (vuelos deben salir en +1 hora)');
      
      // Verificar si hay vuelos después del filtro del backend
      if (filteredOutbound.length === 0 && filteredReturn.length === 0) {
        console.log('⚠️ No hay vuelos después del filtro de tiempo del backend');
      }
      
      // Debug: Mostrar algunos vuelos de ejemplo si los hay
      if (filteredOutbound.length > 0) {
        console.log('✅ Ejemplo de vuelos outbound recibidos:', filteredOutbound.slice(0, 3).map(f => ({
          id: f.id,
          flightNumber: f.flightNumber || (f as any).codigovuelo,
          origin: f.origin,
          destination: f.destination,
          departureDate: f.departureDate,
          departureTime: f.departureTime,
          price: f.price,
          costo: (f as any).costo
        })));
      }
      
      // Solo aplicar filtro de precio si el usuario ha modificado el rango
      // No aplicar filtro si es el rango por defecto completo
      const isDefaultPriceRange = params.priceRange && 
        params.priceRange[0] === MIN_PRICE && 
        params.priceRange[1] === MAX_PRICE;
      
      if (params.priceRange && params.priceRange.length === 2 && !isDefaultPriceRange) {
        const [minPrice, maxPrice] = params.priceRange;
        console.log('💰 DEBUG: Aplicando filtro de precio personalizado:', { minPrice, maxPrice });
        
        const filterByPrice = (flights: any[]) => {
          return flights.filter(flight => {
            // El backend envía tanto 'price' como 'costo' - usar 'price' que es el normalizado
            const price = flight.price || flight.costo || 0;
            console.log('💰 DEBUG: Flight price check:', { 
              flightId: flight.id, 
              flightNumber: flight.flightNumber || flight.codigovuelo,
              price: flight.price, 
              costo: flight.costo, 
              finalPrice: price,
              inRange: price >= minPrice && price <= maxPrice 
            });
            return price >= minPrice && price <= maxPrice;
          });
        };

        const beforeFilter = filteredOutbound.length;
        filteredOutbound = filterByPrice(filteredOutbound);
        console.log('🔍 DEBUG: Outbound flights before/after price filter:', beforeFilter, '→', filteredOutbound.length);
        
        if (params.isRoundTrip) {
          const beforeReturnFilter = filteredReturn.length;
          filteredReturn = filterByPrice(filteredReturn);
          console.log('🔍 DEBUG: Return flights before/after price filter:', beforeReturnFilter, '→', filteredReturn.length);
        }
      } else {
        console.log('💰 DEBUG: Saltando filtro de precio (rango por defecto o no especificado)');
      }

      console.log('� RESULTADOS FINALES DESPUÉS DE TODOS LOS FILTROS:', {
        outboundCount: filteredOutbound.length,
        returnCount: filteredReturn.length,
        hasOutbound: filteredOutbound.length > 0,
        hasReturn: filteredReturn.length > 0,
        searchType: params.isRoundTrip ? 'Ida y vuelta' : 'Solo ida'
      });

      // Configurar mensajes de error específicos solo si no hay vuelos
      if (filteredOutbound.length === 0) {
        if (params.isRoundTrip) {
          if (filteredReturn.length === 0) {
            setError('No se encontraron vuelos que coincidan con tus criterios de búsqueda.');
          } else {
            setError('Se encontraron vuelos de regreso pero no vuelos de ida.');
          }
        } else {
          setError('No se encontraron vuelos que coincidan con tus criterios de búsqueda.');
        }
      } else if (params.isRoundTrip && filteredReturn.length === 0) {
        setError('Se encontraron vuelos de ida, pero no hay vuelos de regreso disponibles.');
      }

      // Establecer los resultados finales
      setFlights(filteredOutbound);
      setReturnFlights(filteredReturn);
      
      // Hacer scroll automático a los resultados después de cargar los vuelos
      setTimeout(() => {
        const resultsSection = document.getElementById('results-section');
        if (resultsSection && (filteredOutbound.length > 0 || filteredReturn.length > 0)) {
          const headerHeight = window.innerWidth < 768 ? 70 : 76;
          const elementPosition = resultsSection.getBoundingClientRect().top + window.pageYOffset;
          const offsetPosition = elementPosition - headerHeight - 20;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }, 300); // Pequeño delay para asegurar que el DOM esté actualizado

      console.log('✅ BÚSQUEDA COMPLETADA EXITOSAMENTE');
      console.log(`📊 Mostrando ${filteredOutbound.length} vuelos de ida y ${filteredReturn.length} vuelos de regreso`);

    } catch (err: any) {
      console.error("❌ ERROR CRÍTICO EN BÚSQUEDA:", err);
      
      // Log detallado del error para debugging
      console.log('🔍 Análisis detallado del error:', {
        errorType: typeof err,
        errorName: err?.name,
        errorMessage: err?.message,
        hasApiResponse: !!err?.apiResponse,
        apiResponse: err?.apiResponse,
        errorStack: err?.stack?.slice(0, 300)
      });
      
      let errorMessage = "Error al buscar vuelos. Por favor intenta nuevamente.";
      
      if (err.apiResponse) {
        errorMessage = err.apiResponse.error || err.apiResponse.message || errorMessage;
        console.log('❌ Error específico de la API:', err.apiResponse);
      } else if (err.message) {
        if (err.message.includes('Failed to fetch')) {
          errorMessage = "Error de conexión. Verifica que el servidor esté funcionando.";
        } else {
          errorMessage = err.message;
        }
        console.log('❌ Error con mensaje:', err.message);
      }
      
      setError(errorMessage);
      setFlights([]);
      setReturnFlights([]);
    } finally {
      setLoading(false);
      setSearchLoading(false);
      console.log('🏁 Proceso de búsqueda finalizado');
    }
  };

  // Función para manejar la búsqueda desde el componente FlightSearchForm
  const handleSearchFromForm = (formData: any) => {
    const searchParams = {
      origin: formData.origin,
      destination: formData.destination,
      departureDate: formData.departureDate ? formData.departureDate.format("YYYY-MM-DD") : "",
      returnDate: formData.returnDate ? formData.returnDate.format("YYYY-MM-DD") : "",
      passengers: formData.passengers || "1", // Usar los pasajeros del formulario
      priceRange: searchData.priceRange, // Mantener el rango de precios actual
      isRoundTrip: formData.isRoundTrip !== undefined ? formData.isRoundTrip : true
    };

    setSearchData(searchParams);
    searchFlights(searchParams);
  };

  // Función para convertir datos de URL a formato dayjs para el componente
  const getInitialFormData = () => {
    return {
      origin: searchData.origin || "",
      destination: searchData.destination || "",
      departureDate: searchData.departureDate ? dayjs(searchData.departureDate) : null,
      returnDate: searchData.returnDate ? dayjs(searchData.returnDate) : null,
      isRoundTrip: searchData.isRoundTrip,
      passengers: searchData.passengers || "1"
    };
  };

  // Función para manejar el botón "Editar" - scroll al formulario
  const handleEditSearchClick = () => {
    const searchSection = document.querySelector('[data-search-form]');
    if (searchSection) {
      const isMobile = window.innerWidth < 768;
      const headerHeight = isMobile ? 70 : 76;
      const elementPosition = searchSection.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - headerHeight - 20;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handleSearch = () => {
    console.log('🔍 Iniciando búsqueda con datos:', searchData);
    
    if (!validateSearch()) {
      console.log('❌ Búsqueda cancelada por errores de validación');
      setSnackbar({
        open: true,
        message: "Por favor completa al menos un campo de búsqueda",
        severity: "error"
      });
      return;
    }

    console.log('✅ Validación pasada, procediendo con búsqueda');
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
    // Verificar que el usuario esté autenticado y sea cliente con idcliente
    if (!isAuthenticated || !user || user.rol !== 'cliente' || !user.idcliente) {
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
        clase: outboundFlight.clase || outboundFlight.flightClass || 'estandar',
        image: cartService.getDestinationImage(outboundFlight.destino)
      };

      await cartService.addToCart(user.idcliente, outboundCartItem);

      // Agregar vuelo de regreso si existe
      if (returnFlight && searchData.isRoundTrip) {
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
          clase: returnFlight.clase || returnFlight.flightClass || 'estandar',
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
    if (!dateString) {
      return 'Fecha no disponible';
    }
    
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    
    try {
      let date: Date;
      
      // Si el dateString incluye 'T' es probable que sea formato ISO
      if (dateString.includes('T')) {
        date = new Date(dateString);
      } else if (dateString.includes('-')) {
        // Formato YYYY-MM-DD o DD-MM-YYYY
        const parts = dateString.split('-');
        if (parts.length === 3) {
          const [first, second, third] = parts.map(Number);
          // Si el primer número es mayor que 31, probablemente es año
          if (first > 31) {
            date = new Date(first, second - 1, third); // YYYY-MM-DD
          } else {
            date = new Date(third, second - 1, first); // DD-MM-YYYY
          }
        } else {
          throw new Error('Formato de fecha inválido');
        }
      } else {
        // Intentar parseado directo
        date = new Date(dateString);
      }
      
      // Verificar si la fecha es válida
      if (isNaN(date.getTime())) {
        throw new Error('Fecha inválida después del parseo');
      }
      
      return date.toLocaleDateString('es-ES', options);
    } catch (error) {
      console.error('❌ Error formateando fecha:', dateString, error);
      return `Error: ${dateString}`;
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDuration = (duration: string | number) => {
    if (!duration) return 'N/A';
    
    // Si es string, intentar convertir a número
    let minutes: number;
    if (typeof duration === 'string') {
      // Si ya viene formateado como "1h 50m", devolverlo tal como está
      if (duration.includes('h') || duration.includes('m')) {
        return duration;
      }
      minutes = parseInt(duration);
    } else {
      minutes = duration;
    }
    
    // Si no se pudo parsear o es inválido
    if (isNaN(minutes) || minutes < 0) {
      return duration.toString();
    }
    
    // Formatear según la duración
    if (minutes < 60) {
      return `${minutes}m`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      if (remainingMinutes === 0) {
        return `${hours}h`;
      } else {
        return `${hours}h ${remainingMinutes}m`;
      }
    }
  };

  // Función auxiliar para obtener la hora de llegada local garantizada
  const getArrivalTimeLocal = (flight: any) => {
    // Debug: Mostrar TODOS los campos del vuelo para identificar los nombres correctos
    console.log('🔍 DEBUG: ESTRUCTURA COMPLETA DEL VUELO:', flight);
    console.log('🔍 DEBUG: Campos disponibles:', Object.keys(flight));
    
    // Obtener los datos del vuelo de manera consistente - intentar múltiples campos posibles
    // Priorizar campos en inglés que están en la interfaz Flight, luego español de la BD
    const origen = flight.origin || flight.origen || flight.departureCity || flight.ciudadOrigen;
    const destino = flight.destination || flight.destino || flight.arrivalCity || flight.ciudadDestino;
    const fechaLlegadaUTC = flight.arrivalDate || flight.fechallegada || flight.fechaLlegada;
    const horaLlegadaUTC = flight.arrivalTime || flight.horallegada || flight.horaLlegada;
    
    console.log('🔍 DEBUG: Valores extraídos DETALLADO:', { 
      origen, 
      destino, 
      fechaLlegadaUTC, 
      horaLlegadaUTC,
      'flight.arrivalTime': flight.arrivalTime,
      'flight.horallegada': flight.horallegada, 
      'flight.horaLlegada': flight.horaLlegada,
      'flight.arrivalDate': flight.arrivalDate,
      'flight.fechallegada': flight.fechallegada,
      'flight.fechaLlegada': flight.fechaLlegada
    });
    
    // Validar que tengamos los campos críticos
    if (!origen || !destino || !fechaLlegadaUTC || !horaLlegadaUTC) {
      console.error('❌ ERROR: Faltan campos críticos para conversión de zona horaria:', {
        origen: origen || 'FALTA',
        destino: destino || 'FALTA',
        fechaLlegadaUTC: fechaLlegadaUTC || 'FALTA',
        horaLlegadaUTC: horaLlegadaUTC || 'FALTA'
      });
      // Usar hora de fallback directamente si no tenemos los datos necesarios
      const fallbackTime = flight.arrivalTime || flight.horallegada || 'N/A';
      console.warn('⚠️ Usando hora de fallback por datos faltantes:', fallbackTime);
      return fallbackTime;
    }

    try {
      const destTz = getTimezoneForCity(destino);
      if (!destTz) return horaLlegadaUTC;

      const horaUTCLimpia = horaLlegadaUTC.split(':').slice(0, 2).join(':');
      const fechaLimpia = fechaLlegadaUTC.includes('T') ? fechaLlegadaUTC.split('T')[0] : fechaLlegadaUTC;
      
      const momentoUTC = dayjs.utc(`${fechaLimpia} ${horaUTCLimpia}`, "YYYY-MM-DD HH:mm");
      if (!momentoUTC.isValid()) return horaLlegadaUTC;
      
      const momentoLocal = momentoUTC.tz(destTz);
      const convertedTime = momentoLocal.format("HH:mm");
      
      console.log('🕐 Hora convertida de UTC a destino:', convertedTime);
      console.log('✅ Usando hora convertida exitosamente:', convertedTime);
      return convertedTime;
      
    } catch (error) {
      console.error('❌ Error convirtiendo hora de llegada UTC a local:', error);
      const fallbackTime = flight.arrivalTime || flight.horallegada || 'N/A';
      console.warn('⚠️ Usando hora de fallback (UTC sin convertir):', fallbackTime);
      return fallbackTime;
    }
  };

  // Nueva función para obtener hora de salida local
  const getDepartureTimeLocal = (flight: any) => {
    const origen = flight.origin || flight.origen || flight.departureCity || flight.ciudadOrigen;
    const fechaSalidaUTC = flight.departureDate || flight.fechasalida || flight.fechaSalida;
    const horaSalidaUTC = flight.departureTime || flight.horasalida || flight.horaSalida;
    
    console.log('🔍 DEBUG: Obteniendo hora de salida local:', { origen, fechaSalidaUTC, horaSalidaUTC });
    
    if (!origen || !fechaSalidaUTC || !horaSalidaUTC) {
      console.warn('⚠️ Faltan datos para hora de salida, usando UTC:', horaSalidaUTC);
      return horaSalidaUTC || 'N/A';
    }

    try {
      const originTz = getTimezoneForCity(origen);
      if (!originTz) return horaSalidaUTC;

      const horaUTCLimpia = horaSalidaUTC.split(':').slice(0, 2).join(':');
      const fechaLimpia = fechaSalidaUTC.includes('T') ? fechaSalidaUTC.split('T')[0] : fechaSalidaUTC;
      
      const momentoUTC = dayjs.utc(`${fechaLimpia} ${horaUTCLimpia}`, "YYYY-MM-DD HH:mm");
      if (!momentoUTC.isValid()) return horaSalidaUTC;
      
      const momentoLocal = momentoUTC.tz(originTz);
      return momentoLocal.format("HH:mm");
    } catch (error) {
      console.error('❌ Error convirtiendo hora de salida UTC a local:', error);
      return horaSalidaUTC || 'N/A';
    }
  };

  // Nueva función para obtener fecha de salida local
  const getDepartureDateLocal = (flight: any) => {
    const origen = flight.origin || flight.origen || flight.departureCity || flight.ciudadOrigen;
    const fechaSalidaUTC = flight.departureDate || flight.fechasalida || flight.fechaSalida;
    const horaSalidaUTC = flight.departureTime || flight.horasalida || flight.horaSalida;
    
    if (!origen || !fechaSalidaUTC || !horaSalidaUTC) {
      return fechaSalidaUTC || 'N/A';
    }

    try {
      const originTz = getTimezoneForCity(origen);
      if (!originTz) return fechaSalidaUTC;

      const horaUTCLimpia = horaSalidaUTC.split(':').slice(0, 2).join(':');
      const fechaLimpia = fechaSalidaUTC.includes('T') ? fechaSalidaUTC.split('T')[0] : fechaSalidaUTC;
      
      const momentoUTC = dayjs.utc(`${fechaLimpia} ${horaUTCLimpia}`, "YYYY-MM-DD HH:mm");
      if (!momentoUTC.isValid()) return fechaSalidaUTC;
      
      const momentoLocal = momentoUTC.tz(originTz);
      return momentoLocal.format("YYYY-MM-DD");
    } catch (error) {
      return fechaSalidaUTC || 'N/A';
    }
  };

  // Nueva función para obtener fecha de llegada local
  const getArrivalDateLocal = (flight: any) => {
    const destino = flight.destination || flight.destino || flight.arrivalCity || flight.ciudadDestino;
    const fechaLlegadaUTC = flight.arrivalDate || flight.fechallegada || flight.fechaLlegada;
    const horaLlegadaUTC = flight.arrivalTime || flight.horallegada || flight.horaLlegada;
    
    if (!destino || !fechaLlegadaUTC || !horaLlegadaUTC) {
      return fechaLlegadaUTC || 'N/A';
    }

    try {
      const destTz = getTimezoneForCity(destino);
      if (!destTz) return fechaLlegadaUTC;

      const horaUTCLimpia = horaLlegadaUTC.split(':').slice(0, 2).join(':');
      const fechaLimpia = fechaLlegadaUTC.includes('T') ? fechaLlegadaUTC.split('T')[0] : fechaLlegadaUTC;
      
      const momentoUTC = dayjs.utc(`${fechaLimpia} ${horaUTCLimpia}`, "YYYY-MM-DD HH:mm");
      if (!momentoUTC.isValid()) return fechaLlegadaUTC;
      
      const momentoLocal = momentoUTC.tz(destTz);
      return momentoLocal.format("YYYY-MM-DD");
    } catch (error) {
      return fechaLlegadaUTC || 'N/A';
    }
  };

  return (
    <>
      {/* Header */}
      <Header showCartButton={true} />

      {/* Espaciado para compensar el header fijo */}
      <Box sx={{ 
        height: { xs: "70px", md: "76px" },
        flexShrink: 0 
      }} />

      {/* Formulario de Búsqueda */}
      <Box data-search-form sx={{ scrollMarginTop: "100px" }}>
        <FlightSearchForm 
          key={`${searchData.origin}-${searchData.destination}-${searchData.departureDate}-${searchData.returnDate}-${searchData.isRoundTrip}-${searchData.passengers}`}
          onSearch={handleSearchFromForm} 
          initialData={getInitialFormData()}
        />
      </Box>

      {/* Formulario adicional para filtros */}
      <SearchSection>
        <Container maxWidth="xl">
          <Box sx={{ textAlign: "center", mb: 3 }}>
            <Typography 
              variant="h5" 
              component="h2" 
              gutterBottom 
              sx={{ 
                fontWeight: "bold", 
                color: "#1e40af", 
                textAlign: "center",
                mb: 2
              }}
            >
              Filtrar por Precio
            </Typography>
            
            <Box 
              sx={{ 
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                mb: 3,
                backgroundColor: "rgba(5, 142, 208, 0.05)",
                borderRadius: "12px",
                padding: "12px 20px",
                border: "1px solid rgba(5, 142, 208, 0.2)"
              }}
            >
              <Icon 
                name="Info" 
                sx={{ 
                  color: "#0369a1", 
                  fontSize: "20px"
                }} 
              />
              <Typography 
                variant="body2" 
                sx={{ 
                  color: "#374151",
                  fontWeight: "500",
                  fontSize: "0.9rem",
                  textAlign: "center"
                }}
              >
                <strong>Búsqueda inteligente:</strong> Completa cualquier campo (origen, destino o fecha) para descubrir vuelos disponibles
              </Typography>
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
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column',
              justifyContent: 'center', 
              alignItems: 'center', 
              py: 10,
              px: 4,
              background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
              borderRadius: 4,
              border: '2px solid #7dd3fc'
            }}>
              <CircularProgress size={70} thickness={4} sx={{ color: '#0ea5e9', mb: 3 }} />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <Icon name="Search" sx={{ fontSize: '1.8rem', color: "#0369a1" }} />
                <Typography variant="h5" sx={{ fontWeight: 700, color: "#0369a1" }}>
                  Buscando vuelos disponibles...
                </Typography>
              </Box>
              <Typography variant="body1" sx={{ color: "#64748b" }}>
                Estamos revisando las mejores opciones para ti
              </Typography>
            </Box>
          )}

          {error && (
            <Alert 
              severity="info"
              icon={<Icon name="Info" sx={{ fontSize: '2rem' }} />}
              sx={{ 
                mb: 4, 
                borderRadius: 3,
                border: '2px solid #60a5fa',
                background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                p: 3,
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)',
                "& .MuiAlert-message": {
                  fontSize: "1.1rem",
                  fontWeight: 600,
                  color: '#1e40af'
                }
              }}
            >
              {error}
            </Alert>
          )}

          {hasSearched && !loading && !error && flights.length > 0 && (!searchData.isRoundTrip || returnFlights.length > 0) && (
            <Box id="results-section">
              {/* Header de resultados modernizado */}
              <Box sx={{ 
                mb: 5,
                p: 4,
                background: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)',
                borderRadius: 4,
                boxShadow: '0 8px 32px rgba(14, 165, 233, 0.3)'
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Icon name="Flight" sx={{ fontSize: '2.5rem', color: 'white' }} />
                  <Typography 
                    variant="h4" 
                    component="h2" 
                    sx={{ 
                      fontWeight: "800", 
                      color: "white",
                      textShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}
                  >
                    Resultados de Búsqueda
                  </Typography>
                </Box>
                
                <Typography variant="h6" sx={{ color: "rgba(255,255,255,0.95)", fontWeight: 500 }}>
                  {!searchData.isRoundTrip 
                    ? `Encontramos ${flights.length} vuelo${flights.length !== 1 ? 's' : ''} de ida disponible${flights.length !== 1 ? 's' : ''}. Selecciona el que más te convenga.`
                    : `Encontramos ${flights.length} vuelo${flights.length !== 1 ? 's' : ''} de ida y ${returnFlights.length} de regreso. Selecciona tu combinación ideal.`
                  }
                </Typography>
              </Box>

              {/* Lista de vuelos modernizada */}
              <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {flights.map((outboundFlight) => (
                  <FlightCard key={outboundFlight.id} sx={{
                    background: 'white',
                    border: '2px solid transparent',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      border: '2px solid #0ea5e9',
                      boxShadow: '0 20px 60px rgba(14, 165, 233, 0.25)'
                    }
                  }}>
                    <CardContent sx={{ p: 4 }}>
                      {/* Ruta principal con diseño premium */}
                      <Box sx={{ 
                        display: "flex", 
                        alignItems: "center", 
                        justifyContent: "center",
                        mb: 4,
                        p: 3,
                        background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
                        borderRadius: 3,
                        border: "2px solid #0ea5e9",
                        boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)'
                      }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                          <Box sx={{ textAlign: "center", minWidth: '140px' }}>
                            <Typography variant="h4" sx={{ fontWeight: "800", color: "#0ea5e9", letterSpacing: '0.5px' }}>
                              {outboundFlight.origen || outboundFlight.origin}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mt: 0.5 }}>
                              <Icon name="FlightTakeoff" sx={{ fontSize: '1rem', color: "#64748b" }} />
                              <Typography variant="body2" sx={{ color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>
                                Origen
                              </Typography>
                            </Box>
                          </Box>
                          
                          <Box sx={{ 
                            p: 2, 
                            borderRadius: 2, 
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                          }}>
                            <Icon 
                              name="East" 
                              sx={{ 
                                color: "white", 
                                fontSize: "2.5rem"
                              }} 
                            />
                          </Box>
                          
                          <Box sx={{ textAlign: "center", minWidth: '140px' }}>
                            <Typography variant="h4" sx={{ fontWeight: "800", color: "#0ea5e9", letterSpacing: '0.5px' }}>
                              {outboundFlight.destino || outboundFlight.destination}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mt: 0.5 }}>
                              <Icon name="FlightLand" sx={{ fontSize: '1rem', color: "#64748b" }} />
                              <Typography variant="body2" sx={{ color: "#64748b", textTransform: "uppercase", fontWeight: 600 }}>
                                Destino
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      </Box>

                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 2, 
                        mb: 3,
                        pb: 2,
                        borderBottom: '2px solid #e2e8f0'
                      }}>
                        <Box sx={{ 
                          p: 1.5, 
                          borderRadius: 2, 
                          background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Icon name="FlightTakeoff" sx={{ color: 'white', fontSize: '1.5rem' }} />
                        </Box>
                        <Typography variant="h5" component="h3" sx={{ fontWeight: "800", color: "#1e40af" }}>
                          Vuelo de Ida: {outboundFlight.flightNumber || outboundFlight.codigovuelo}
                        </Typography>
                      </Box>
                      
                      {/* Barra compacta del vuelo con diseño premium */}
                      <Box 
                        sx={{ 
                          display: "flex", 
                          alignItems: "center", 
                          justifyContent: "space-between", 
                          flexWrap: "wrap", 
                          gap: 3, 
                          mb: 3,
                          p: 3,
                          background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
                          borderRadius: 3,
                          cursor: "pointer",
                          transition: "all 0.3s ease",
                          border: '2px solid #e2e8f0',
                          "&:hover": {
                            background: "linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%)",
                            transform: "translateY(-2px)",
                            boxShadow: '0 8px 24px rgba(14, 165, 233, 0.15)',
                            border: '2px solid #0ea5e9'
                          }
                        }}
                        onClick={() => setExpandedFlight(expandedFlight === `outbound-${outboundFlight.id}` ? null : `outbound-${outboundFlight.id}`)}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                          <Chip 
                            icon={<Icon name="FlightTakeoff" />}
                            label={`${outboundFlight.flightNumber || outboundFlight.codigovuelo}`}
                            sx={{
                              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                              color: 'white',
                              fontWeight: 700,
                              fontSize: '0.9rem',
                              px: 1,
                              py: 2.5,
                              '& .MuiChip-icon': {
                                color: 'white'
                              }
                            }}
                          />
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: "700", color: "#1e293b" }}>
                              {getDepartureTimeLocal(outboundFlight)} - {getArrivalTimeLocal(outboundFlight)}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5, flexWrap: 'wrap' }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Icon name="Clock" sx={{ fontSize: '1rem', color: '#64748b' }} />
                                <Typography variant="body2" sx={{ color: '#64748b', fontWeight: 500 }}>
                                  Duración: {formatDuration(outboundFlight.duration || outboundFlight.duracion)}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Icon name="CalendarToday" sx={{ fontSize: '1rem', color: '#3b82f6' }} />
                                <Typography variant="body2" sx={{ color: '#3b82f6', fontWeight: 600 }}>
                                  {formatDate(getDepartureDateLocal(outboundFlight))}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                          <Box sx={{
                            background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                            color: '#1e3a8a',
                            padding: '12px 24px',
                            borderRadius: 3,
                            fontWeight: 800,
                            fontSize: '1.4rem',
                            boxShadow: '0 6px 20px rgba(251, 191, 36, 0.4)',
                            border: '2px solid #fcd34d',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              transform: 'scale(1.05)',
                              boxShadow: '0 8px 28px rgba(251, 191, 36, 0.5)'
                            }
                          }}>
                            {formatPrice(outboundFlight.price || outboundFlight.costo)}
                          </Box>
                          <IconButton 
                            size="medium"
                            sx={{
                              background: '#e2e8f0',
                              '&:hover': { background: '#cbd5e1' }
                            }}
                          >
                            <Icon name={expandedFlight === `outbound-${outboundFlight.id}` ? "ExpandLess" : "ExpandMore"} />
                          </IconButton>
                        </Box>
                      </Box>

                      {/* Información detallada expandible con diseño mejorado */}
                      <Collapse in={expandedFlight === `outbound-${outboundFlight.id}`}>
                        <Box sx={{ 
                          mb: 3, 
                          p: 3, 
                          background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)", 
                          borderRadius: 3, 
                          border: "2px solid #7dd3fc",
                          boxShadow: '0 4px 12px rgba(14, 165, 233, 0.1)'
                        }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                            <Box sx={{ 
                              p: 1, 
                              borderRadius: 2, 
                              background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)'
                            }}>
                              <Icon name="Info" sx={{ color: 'white', fontSize: '1.2rem' }} />
                            </Box>
                            <Typography variant="h6" sx={{ fontWeight: "800", color: "#0369a1" }}>
                              📋 Detalles del Vuelo
                            </Typography>
                          </Box>
                          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 2.5 }}>
                            <Box sx={{ 
                              p: 2, 
                              background: 'white', 
                              borderRadius: 2,
                              border: '1px solid #bae6fd',
                              transition: 'all 0.2s ease',
                              '&:hover': {
                                boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)',
                                transform: 'translateY(-2px)'
                              }
                            }}>
                              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>Código de Vuelo</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Icon name="Flight" sx={{ color: '#0369a1', fontSize: '1.2rem' }} />
                                <Typography variant="body1" sx={{ fontWeight: "700", color: '#0369a1' }}>
                                  {outboundFlight.flightNumber || outboundFlight.codigovuelo}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ p: 2, background: 'white', borderRadius: 2, border: '1px solid #bae6fd', transition: 'all 0.2s ease', '&:hover': { boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)', transform: 'translateY(-2px)' } }}>
                              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>Tipo</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Icon name={outboundFlight.tipo === 'nacional' ? 'Home' : 'Public'} sx={{ color: '#0369a1', fontSize: '1.2rem' }} />
                                <Typography variant="body1" sx={{ fontWeight: "700", color: '#0369a1' }}>
                                  {outboundFlight.tipo === 'nacional' ? 'Nacional' : 'Internacional'}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ p: 2, background: 'white', borderRadius: 2, border: '1px solid #bae6fd', transition: 'all 0.2s ease', '&:hover': { boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)', transform: 'translateY(-2px)' } }}>
                              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>Fecha de Salida</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Icon name="CalendarToday" sx={{ color: '#0369a1', fontSize: '1.2rem' }} />
                                <Typography variant="body1" sx={{ fontWeight: "700", color: '#0369a1' }}>
                                  {getDepartureDateLocal(outboundFlight)}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ p: 2, background: 'white', borderRadius: 2, border: '1px solid #bae6fd', transition: 'all 0.2s ease', '&:hover': { boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)', transform: 'translateY(-2px)' } }}>
                              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>Fecha de Llegada</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Icon name="CalendarToday" sx={{ color: '#0369a1', fontSize: '1.2rem' }} />
                                <Typography variant="body1" sx={{ fontWeight: "700", color: '#0369a1' }}>
                                  {getArrivalDateLocal(outboundFlight)}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ p: 2, background: 'white', borderRadius: 2, border: '1px solid #bae6fd', transition: 'all 0.2s ease', '&:hover': { boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)', transform: 'translateY(-2px)' } }}>
                              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>Hora de Salida</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Icon name="Clock" sx={{ color: "#10b981", fontSize: '1.2rem' }} />
                                <Typography variant="body1" sx={{ fontWeight: "700", color: "#10b981" }}>
                                  {getDepartureTimeLocal(outboundFlight)}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ p: 2, background: 'white', borderRadius: 2, border: '1px solid #bae6fd', transition: 'all 0.2s ease', '&:hover': { boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)', transform: 'translateY(-2px)' } }}>
                              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>Hora de Llegada</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Icon name="Clock" sx={{ color: "#10b981", fontSize: '1.2rem' }} />
                                <Typography variant="body1" sx={{ fontWeight: "700", color: "#10b981" }}>
                                  {getArrivalTimeLocal(outboundFlight)}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ p: 2, background: 'white', borderRadius: 2, border: '1px solid #bae6fd', transition: 'all 0.2s ease', '&:hover': { boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)', transform: 'translateY(-2px)' } }}>
                              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>Duración</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Icon name="Clock" sx={{ color: '#0369a1', fontSize: '1.2rem' }} />
                                <Typography variant="body1" sx={{ fontWeight: "700", color: '#0369a1' }}>
                                  {formatDuration(outboundFlight.duration || outboundFlight.duracion)}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ p: 2, background: 'white', borderRadius: 2, border: '1px solid #bae6fd', transition: 'all 0.2s ease', '&:hover': { boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)', transform: 'translateY(-2px)' } }}>
                              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>Asientos Disponibles</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Icon name="People" sx={{ color: '#10b981', fontSize: '1.2rem' }} />
                                <Typography variant="body1" sx={{ fontWeight: "700", color: '#10b981' }}>
                                  {outboundFlight.availableSeats || outboundFlight.asientosdisponibles}
                                </Typography>
                              </Box>
                            </Box>
                            <Box sx={{ p: 2, background: 'white', borderRadius: 2, border: '1px solid #bae6fd', transition: 'all 0.2s ease', '&:hover': { boxShadow: '0 4px 12px rgba(14, 165, 233, 0.15)', transform: 'translateY(-2px)' } }}>
                              <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>Precio</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Icon name="AttachMoney" sx={{ color: "#f59e0b", fontSize: '1.2rem' }} />
                                <Typography variant="body1" sx={{ fontWeight: "700", color: "#f59e0b" }}>
                                  {formatPrice(outboundFlight.price || outboundFlight.costo)}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                      </Collapse>

                      {searchData.isRoundTrip && (
                        <>
                          <Divider sx={{ my: 4, borderColor: '#cbd5e1', borderWidth: 2 }} />

                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 2, 
                            mb: 3,
                            p: 2,
                            background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
                            borderRadius: 2,
                            border: '2px solid #86efac'
                          }}>
                            <Box sx={{ 
                              p: 1.5, 
                              borderRadius: 2, 
                              background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}>
                              <Icon name="FlightLand" sx={{ color: 'white', fontSize: '1.5rem' }} />
                            </Box>
                            <Typography variant="h5" component="h4" sx={{ fontWeight: "800", color: "#15803d", display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Icon name="CompareArrows" sx={{ fontSize: '1.8rem' }} />
                              Selecciona tu vuelo de regreso: {outboundFlight.destino} → {outboundFlight.origen}
                            </Typography>
                          </Box>
                        </>
                      )}

                      {/* Para vuelos únicos, mostrar botón mejorado */}
                      {!searchData.isRoundTrip && (
                        <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
                          <Button
                            variant="contained" 
                            size="large"
                            onClick={() => handleSelectFlight(outboundFlight, null)}
                            disabled={!!addingToCart}
                            startIcon={
                              addingToCart === outboundFlight.id ? 
                                <CircularProgress size={20} sx={{ color: "white" }} /> : 
                                <Icon name="ShoppingCart" />
                            }
                            sx={{
                              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                              color: 'white',
                              fontWeight: 700,
                              fontSize: '1.1rem',
                              px: 4,
                              py: 2,
                              borderRadius: 3,
                              boxShadow: '0 6px 20px rgba(16, 185, 129, 0.4)',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                                transform: 'translateY(-2px)',
                                boxShadow: '0 8px 28px rgba(16, 185, 129, 0.5)'
                              },
                              '&:disabled': {
                                background: '#cbd5e1',
                                color: '#64748b'
                              }
                            }}
                          >
                            {addingToCart === outboundFlight.id ? "Agregando..." : "Agregar al Carrito"}
                          </Button>
                        </Box>
                      )}

                      {searchData.isRoundTrip && (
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
                              {/* Ruta del vuelo de regreso */}
                              <Box sx={{ 
                                display: "flex", 
                                alignItems: "center", 
                                justifyContent: "center",
                                mb: 2,
                                p: 1.5,
                                backgroundColor: "#f0fdf4",
                                borderRadius: 1.5,
                                border: "1px solid #22c55e"
                              }}>
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                  <Box sx={{ textAlign: "center" }}>
                                    <Typography variant="h6" sx={{ fontWeight: "bold", color: "#22c55e" }}>
                                      {returnFlight.origen || returnFlight.origin}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.7rem" }}>
                                      ORIGEN
                                    </Typography>
                                  </Box>
                                  
                                  <Icon 
                                    name="East" 
                                    sx={{ 
                                      color: "#f59e0b", 
                                      fontSize: "1.5rem"
                                    }} 
                                  />
                                  
                                  <Box sx={{ textAlign: "center" }}>
                                    <Typography variant="h6" sx={{ fontWeight: "bold", color: "#22c55e" }}>
                                      {returnFlight.destino || returnFlight.destination}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.7rem" }}>
                                      DESTINO
                                    </Typography>
                                  </Box>
                                </Box>
                              </Box>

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
                                    label={`${returnFlight.flightNumber || returnFlight.codigovuelo}`}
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
                                {getDepartureDateLocal(returnFlight)} • {getDepartureTimeLocal(returnFlight)} - {getArrivalTimeLocal(returnFlight)}
                              </Typography>
                              
                              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                                Duración: {formatDuration(returnFlight.duration || returnFlight.duracion)}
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
                                      <Typography variant="caption" color="textSecondary">Asientos</Typography>
                                      <Typography variant="body2" sx={{ fontWeight: "600", fontSize: "0.8rem" }}>
                                        {returnFlight.availableSeats || returnFlight.asientosdisponibles}
                                      </Typography>
                                    </Box>
                                    <Box>
                                      <Typography variant="caption" color="textSecondary">Tipo</Typography>
                                      <Typography variant="body2" sx={{ fontWeight: "600", fontSize: "0.8rem" }}>
                                        {returnFlight.tipo === 'nacional' ? 'Nacional' : 'Internacional'}
                                      </Typography>
                                    </Box>
                                    <Box>
                                      <Typography variant="caption" color="textSecondary">Duración</Typography>
                                      <Typography variant="body2" sx={{ fontWeight: "600", fontSize: "0.8rem" }}>
                                        {formatDuration(returnFlight.duration || returnFlight.duracion)}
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

          {hasSearched && !loading && !error && (flights.length === 0 || (searchData.isRoundTrip && returnFlights.length === 0)) && (
            <Box sx={{ 
              textAlign: "center", 
              py: 8,
              px: 4,
              background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
              borderRadius: 4,
              border: '2px solid #e2e8f0'
            }}>
              <Box sx={{
                p: 3,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
                display: 'inline-flex',
                mb: 3
              }}>
                <Icon name="Search" sx={{ fontSize: 80, color: "#0ea5e9" }} />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}>
                <Icon name="Search" sx={{ fontSize: '2.5rem', color: "#1e293b" }} />
                <Typography variant="h4" component="h2" sx={{ color: "#1e293b", fontWeight: 700 }}>
                  No se encontraron vuelos
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ color: "#64748b", mb: 4, maxWidth: 600, mx: 'auto' }}>
                Intenta modificar tus criterios de búsqueda para encontrar más opciones disponibles.
              </Typography>
              <Button
                variant="contained"
                size="large"
                onClick={handleEditSearchClick}
                startIcon={<Icon name="Settings" />}
                sx={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  color: 'white',
                  fontWeight: 700,
                  px: 4,
                  py: 1.5,
                  borderRadius: 3,
                  '&:hover': {
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)'
                  }
                }}
              >
                Modificar Búsqueda
              </Button>
            </Box>
          )}

          {!hasSearched && (
            <Box sx={{ 
              textAlign: "center", 
              py: 10,
              px: 4
            }}>
              <Box sx={{
                p: 4,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                display: 'inline-flex',
                mb: 4,
                boxShadow: '0 8px 32px rgba(59, 130, 246, 0.2)'
              }}>
                <Icon name="Flight" sx={{ fontSize: 100, color: "#2563eb" }} />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
                <Icon name="Flight" sx={{ fontSize: '3rem', color: "#2563eb" }} />
                <Typography variant="h3" component="h2" sx={{ color: "#1e293b", fontWeight: 800 }}>
                  Encuentra tu vuelo perfecto
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ color: "#64748b", maxWidth: 700, mx: 'auto', mb: 4 }}>
                Completa el formulario de búsqueda arriba para descubrir los mejores vuelos disponibles y comenzar tu próxima aventura.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Chip icon={<Icon name="CheckCircle" />} label="Precios competitivos" sx={{ fontWeight: 600, py: 2.5, px: 1 }} />
                <Chip icon={<Icon name="CheckCircle" />} label="Múltiples destinos" sx={{ fontWeight: 600, py: 2.5, px: 1 }} />
                <Chip icon={<Icon name="CheckCircle" />} label="Reserva fácil" sx={{ fontWeight: 600, py: 2.5, px: 1 }} />
              </Box>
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