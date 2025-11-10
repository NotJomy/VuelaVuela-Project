"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import InputAdornment from "@mui/material/InputAdornment";
import Autocomplete from "@mui/material/Autocomplete";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import CircularProgress from "@mui/material/CircularProgress";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import { styled, alpha } from "@mui/material/styles";
import { Icon } from "./Icons";
import { TailwindStyles, getButtonStyles } from "../styles/tailwind-components";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";

// Switch personalizado con el color azul del botón de búsqueda
const BlueSwitch = styled(Switch)(({ theme }) => ({
  '& .MuiSwitch-switchBase.Mui-checked': {
    color: '#0ea5e9',
    '&:hover': {
      backgroundColor: alpha('#0ea5e9', theme.palette.action.hoverOpacity),
    },
  },
  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
    backgroundColor: '#0ea5e9',
  },
  '& .MuiSwitch-track': {
    backgroundColor: 'rgba(107, 114, 128, 0.3)',
  },
  '& .MuiSwitch-switchBase': {
    color: 'rgba(107, 114, 128, 0.7)',
  },
}));

// Estilo personalizado para campos de búsqueda con labels arriba y bordes como antes
const customSearchFieldStyles = {
  "& .MuiOutlinedInput-root": {
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    marginTop: "8px", // Espacio para el label arriba
    "& fieldset": {
      borderColor: "rgba(0, 0, 0, 0.23)", // Borde gris original
      borderWidth: "1px",
    },
    "&:hover fieldset": {
      borderColor: "rgba(0, 0, 0, 0.5)", // Borde gris más oscuro en hover
      borderWidth: "1px",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#058ED0", // Azul cuando está enfocado
      borderWidth: "2px",
    },
    "& input": {
      color: "#1f2937",
      fontSize: "0.95rem",
    },
    "& .MuiInputBase-input": {
      color: "#1f2937",
      fontSize: "0.95rem",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#374151", // Label gris oscuro como antes
    fontSize: "0.9rem",
    fontWeight: "600",
    position: "relative",
    transform: "translate(0, 0) scale(1)", // Label arriba
    transformOrigin: "top left",
    marginBottom: "4px",
    "&.Mui-focused": {
      color: "#058ED0", // Azul cuando está enfocado
    },
    "&.MuiInputLabel-shrink": {
      transform: "translate(0, 0) scale(1)", // Mantener arriba
    },
  },
  "& .MuiAutocomplete-inputRoot": {
    color: "#1f2937",
  },
};

// Styled components for DatePicker with proper border radius
const StyledDatePickerField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    transition: "all 0.3s ease",
    marginTop: "8px", // Espacio para el label arriba
    "& fieldset": {
      borderColor: "rgba(0, 0, 0, 0.23)", // Borde gris original
      borderWidth: "1px",
      borderRadius: "12px",
    },
    "&:hover fieldset": {
      borderColor: "rgba(0, 0, 0, 0.5)", // Borde gris más oscuro en hover
      borderWidth: "1px",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#058ED0", // Azul cuando está enfocado
      borderWidth: "2px",
    },
    "& input": {
      color: "#1f2937",
      fontSize: "0.95rem",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#374151", // Label gris oscuro como antes
    fontWeight: "600",
    position: "relative",
    transform: "translate(0, 0) scale(1)", // Label arriba
    transformOrigin: "top left",
    marginBottom: "4px",
    "&.Mui-focused": {
      color: "#058ED0", // Azul cuando está enfocado
    },
    "&.MuiInputLabel-shrink": {
      transform: "translate(0, 0) scale(1)", // Mantener arriba
    },
  },
}));

// Componente personalizado para DatePicker que filtra props problemáticas
const DatePickerTextField = React.forwardRef<HTMLDivElement, any>((props, ref) => {
  const { 
    sectionListRef, 
    areAllSectionsEmpty,
    enableAccessibleFieldDOMStructure,
    timezoneToRender,
    ...filteredProps 
  } = props;
  return <StyledDatePickerField {...filteredProps} ref={ref} />;
});

// Styled components
const SearchSection = styled(Box)({
  background: "none", // Sin fondo de color, solo la imagen
  backgroundColor: "transparent",
  padding: "60px 20px", // Aumentado padding para cubrir más área
  marginTop: "0px",
  marginBottom: "0px", // Asegurar que no haya margen inferior
  position: "relative",
  zIndex: 1,
  width: "100%", // Ancho completo
  minHeight: "500px", // Altura mínima para cubrir el área azul
  display: "flex",
  flexDirection: "column",
  justifyContent: "center", // Centrar contenido verticalmente
  backgroundImage: "url('/avionbusqueda.jpg'), url('/avionbusqueda.png')", // Imagen de fondo
  backgroundSize: "cover", // Cubrir toda la área
  backgroundPosition: "center center", // Centrar completamente
  backgroundRepeat: "no-repeat",
  backgroundAttachment: "scroll", // Para mejor rendimiento en móviles
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
    backgroundImage: "inherit",
    backgroundSize: "cover",
    backgroundPosition: "center center",
    backgroundRepeat: "no-repeat",
    zIndex: -1,
  }
});

// Listas de ciudades separadas por tipo
const CIUDADES_COLOMBIANAS = [
  "Bogotá", "Medellín", "Cali", "Cartagena", "Barranquilla", "Bucaramanga",
  "Pereira", "Santa Marta", "Cúcuta", "Manizales", "Pasto", "Armenia",
  "Ibagué", "Villavicencio", "Neiva", "Valledupar", "Montería", "Sincelejo",
  "Popayán", "Tunja", "Florencia", "Riohacha", "Quibdó", "Leticia",
  "San Andrés", "Providencia"
];

const CIUDADES_EXTRANJERAS = [
  "Madrid", "Barcelona", "París", "Londres", "Nueva York", "Los Ángeles",
  "Miami", "Cancún", "Lima", "Buenos Aires", "São Paulo", "Río de Janeiro"
];

// Lista completa de ciudades para origen
const cities = [...CIUDADES_COLOMBIANAS, ...CIUDADES_EXTRANJERAS];

// Lista de pasajeros
const passengers = ["1", "2", "3", "4", "5"];

interface SearchErrors {
  origin?: string;
  destination?: string;
  departureDate?: string;
  returnDate?: string;
  passengers?: string;
}

interface FlightSearchFormProps {
  className?: string;
  onSearch?: (searchData: any) => void;
  initialData?: {
    origin?: string;
    destination?: string;
    departureDate?: dayjs.Dayjs | null;
    returnDate?: dayjs.Dayjs | null;
    isRoundTrip?: boolean;
    passengers?: string;
  };
}

export default function FlightSearchForm({ className, onSearch, initialData }: FlightSearchFormProps) {
  const router = useRouter();
  const [searchLoading, setSearchLoading] = useState(false);
  const [isRoundTrip, setIsRoundTrip] = useState(initialData?.isRoundTrip ?? true); // true = ida y vuelta, false = solo ida
  const [searchData, setSearchData] = useState({
    origin: initialData?.origin ?? "",
    destination: initialData?.destination ?? "",
    departureDate: initialData?.departureDate ?? null as dayjs.Dayjs | null,
    returnDate: initialData?.returnDate ?? null as dayjs.Dayjs | null,
    passengers: initialData?.passengers ?? "1"
  });

  const [searchErrors, setSearchErrors] = useState<SearchErrors>({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "error" as "error" | "success" | "info" | "warning"
  });

  // Función para obtener ciudades de destino válidas según el origen
  const getCiudadesDestinoDisponibles = (): string[] => {
    if (!searchData.origin) {
      // Si no hay origen seleccionado, mostrar todas las ciudades
      return cities;
    }
    
    const esOrigenColombiano = CIUDADES_COLOMBIANAS.includes(searchData.origin);
    
    if (esOrigenColombiano) {
      // Si el origen es colombiano, puede ir a ciudades colombianas (nacionales) o extranjeras (internacionales)
      // Excluir solo la misma ciudad de origen
      return cities.filter(ciudad => ciudad !== searchData.origin);
    } else {
      // Si el origen es extranjero, el destino debe ser colombiano (solo vuelos internacionales)
      return CIUDADES_COLOMBIANAS;
    }
  };

  // Efecto para limpiar destino cuando cambia origen y ya no es válido
  useEffect(() => {
    if (searchData.origin && searchData.destination) {
      const esOrigenColombiano = CIUDADES_COLOMBIANAS.includes(searchData.origin);
      const esDestinoColombiano = CIUDADES_COLOMBIANAS.includes(searchData.destination);
      
      // Limpiar si son la misma ciudad o si ambos son extranjeros (no permitido)
      if (searchData.origin === searchData.destination || (!esOrigenColombiano && !esDestinoColombiano)) {
        setSearchData(prev => ({ ...prev, destination: "" }));
        // Limpiar error de destino si existe
        if (searchErrors.destination) {
          setSearchErrors(prev => ({ ...prev, destination: undefined }));
        }
      }
    }
  }, [searchData.origin, searchErrors.destination]);

  // Efecto para actualizar los datos cuando cambien los initialData
  useEffect(() => {
    if (initialData) {
      setIsRoundTrip(initialData.isRoundTrip ?? true);
      setSearchData({
        origin: initialData.origin ?? "",
        destination: initialData.destination ?? "",
        departureDate: initialData.departureDate ?? null,
        returnDate: initialData.returnDate ?? null,
        passengers: initialData.passengers ?? "1"
      });
    }
  }, [initialData]);

  const validateSearch = (): boolean => {
    const errors: SearchErrors = {};
    let isValid = true;

    // Verificar que al menos un campo esté lleno
    const hasOrigin = searchData.origin && searchData.origin.trim();
    const hasDestination = searchData.destination && searchData.destination.trim();
    const hasDepartureDate = searchData.departureDate;
    const hasReturnDate = searchData.returnDate;
    
    const hasAnyField = hasOrigin || hasDestination || hasDepartureDate || hasReturnDate;
    
    if (!hasAnyField) {
      errors.origin = "Por favor completa al menos un campo de búsqueda";
      errors.destination = "Puedes buscar por origen, destino, fecha de salida o fecha de llegada";
      isValid = false;
    }

    // Validar restricciones solo si ambos campos están llenos
    if (hasOrigin && hasDestination) {
      if (searchData.origin === searchData.destination) {
        errors.destination = "El destino debe ser diferente al origen";
        isValid = false;
      }

      // Validar restricciones de vuelos solo si ambos están completos
      const esOrigenColombiano = CIUDADES_COLOMBIANAS.includes(searchData.origin);
      const esDestinoColombiano = CIUDADES_COLOMBIANAS.includes(searchData.destination);
      
      // Solo es inválido si ambos son extranjeros (no permitimos vuelos entre países extranjeros)
      if (!esOrigenColombiano && !esDestinoColombiano) {
        errors.destination = "No se permiten vuelos directos entre ciudades extranjeras. Debe incluir al menos una ciudad colombiana.";
        isValid = false;
      }
    }

    // Validar fechas solo si están presentes
    const today = dayjs().startOf('day');
    
    if (hasDepartureDate && dayjs(searchData.departureDate).isBefore(today)) {
      errors.departureDate = "La fecha de salida no puede ser anterior a hoy";
      isValid = false;
    }

    // Solo validar fecha de regreso si es ida y vuelta Y si hay fecha de regreso
    if (isRoundTrip && hasReturnDate) {
      if (hasDepartureDate && dayjs(searchData.departureDate).isAfter(dayjs(searchData.returnDate))) {
        errors.returnDate = "La fecha de regreso no puede ser anterior a la fecha de salida";
        isValid = false;
      }
    }

    setSearchErrors(errors);
    return isValid;
  };

  const handleSearch = () => {
    // Validar los campos
    if (!validateSearch()) {
      setSnackbar({
        open: true,
        message: "Por favor completa al menos un campo de búsqueda",
        severity: "error"
      });
      return;
    }

    // Limpiar errores
    setSearchErrors({});
    setSearchLoading(true);

    // Si se proporciona un callback personalizado, usarlo
    if (onSearch) {
      onSearch({
        ...searchData,
        isRoundTrip: isRoundTrip
      });
      setSearchLoading(false);
      return;
    }

    // Crear query params para la búsqueda (comportamiento por defecto)
    const searchParams = new URLSearchParams();
    
    // Solo agregar parámetros que tienen valores
    if (searchData.origin && searchData.origin.trim()) {
      searchParams.append("origin", searchData.origin.trim());
    }
    
    if (searchData.destination && searchData.destination.trim()) {
      searchParams.append("destination", searchData.destination.trim());
    }
    
    if (searchData.departureDate) {
      searchParams.append("departureDate", searchData.departureDate.format("YYYY-MM-DD"));
    }
    
    if (isRoundTrip && searchData.returnDate) {
      searchParams.append("returnDate", searchData.returnDate.format("YYYY-MM-DD"));
    }
    
    searchParams.append("passengers", searchData.passengers);
    searchParams.append("tripType", isRoundTrip ? "roundtrip" : "oneway");

    // Navegar a la página de búsqueda
    router.push(`/busqueda?${searchParams.toString()}`);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <>
      {/* Search Section */}
      <SearchSection className={className}>
        <Container maxWidth="lg">
          {/* White Box Container for Search Form */}
          <Box
            sx={{
              backgroundColor: "rgba(255, 255, 255, 0.3)", // Solo opacidad, sin imagen
              borderRadius: 4,
              p: { xs: 3, sm: 4, md: 5 },
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.12)",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              backdropFilter: "blur(10px)",
              position: "relative",
              overflow: "hidden",
              "&::before": {
                content: '""',
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: "rgba(255, 255, 255, 0.3)", // Overlay transparente
                zIndex: 0,
              },
              "& > *": {
                position: "relative",
                zIndex: 1,
              }
            }}
          >
            <Box className={TailwindStyles.searchFormContainer}>
              <Typography 
                variant="h4" 
                component="h1" 
                sx={{ 
                  textAlign: "center", 
                  mb: 2, 
                  fontWeight: "bold",
                  color: "#1f2937",
                  textShadow: "2px 2px 6px rgba(255, 255, 255, 0.9), 1px 1px 3px rgba(0, 0, 0, 0.3)", // Sombra más fuerte para mejor contraste
                  position: 'relative',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: -8,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 80,
                    height: 4,
                    background: 'linear-gradient(90deg, #0ea5e9, #3b82f6)',
                    borderRadius: 2
                  }
                }}
              >
                Encuentra tu próximo destino
              </Typography>
              <Typography 
                variant="body1"
                sx={{ 
                  textAlign: "center", 
                  maxWidth: "500px", 
                  mx: "auto", 
                  mb: 2,
                  color: "#374151",
                  fontSize: "1.1rem",
                  textShadow: "1px 1px 4px rgba(255, 255, 255, 0.9), 1px 1px 2px rgba(0, 0, 0, 0.3)", // Sombra más fuerte para mejor contraste
                  fontWeight: "500"
                }}
              >
                Las mejores ofertas de vuelos te esperan. ¿A dónde te llevamos hoy?
              </Typography>
              
              <Box 
                sx={{ 
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 2,
                  mb: 4,
                  backgroundColor: "rgba(255, 255, 255, 0.85)",
                  borderRadius: "16px",
                  padding: "16px 24px",
                  maxWidth: "600px",
                  mx: "auto",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                  border: "1px solid rgba(5, 142, 208, 0.2)"
                }}
              >
                <Box
                  sx={{
                    backgroundColor: "#e0f2fe",
                    borderRadius: "50%",
                    p: 1.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minWidth: "48px",
                    height: "48px"
                  }}
                >
                  <Icon 
                    name="Info" 
                    sx={{ 
                      color: "#0369a1", 
                      fontSize: "24px"
                    }} 
                  />
                </Box>
                <Box sx={{ textAlign: "left" }}>
                  <Typography 
                    variant="body1"
                    sx={{ 
                      color: "#1f2937",
                      fontWeight: "600",
                      fontSize: "1rem",
                      lineHeight: 1.3,
                      mb: 0.5
                    }}
                  >
                    Búsqueda inteligente y flexible
                  </Typography>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: "#6b7280",
                      fontSize: "0.9rem",
                      lineHeight: 1.4
                    }}
                  >
                    Completa cualquier campo para descubrir vuelos disponibles. ¡Incluso con solo el origen o destino!
                  </Typography>
                </Box>
              </Box>
              

            {/* Switch para tipo de vuelo */}
            <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
              <FormControlLabel
                control={
                  <BlueSwitch
                    checked={isRoundTrip}
                    onChange={(e) => {
                      setIsRoundTrip(e.target.checked);
                      // Si cambia a solo ida, limpiar fecha de regreso y su error
                      if (!e.target.checked) {
                        setSearchData({...searchData, returnDate: null});
                        if (searchErrors.returnDate) {
                          setSearchErrors({...searchErrors, returnDate: undefined});
                        }
                      }
                    }}
                    size="medium"
                  />
                }
                label={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Icon 
                      name={isRoundTrip ? "CompareArrows" : "East"} 
                      sx={{ color: "#0ea5e9", filter: "drop-shadow(1px 1px 2px rgba(255, 255, 255, 0.8))" }} 
                    />
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        fontWeight: "600",
                        color: "#1f2937",
                        textShadow: "1px 1px 4px rgba(255, 255, 255, 0.9), 1px 1px 2px rgba(0, 0, 0, 0.3)", // Sombra más fuerte para mejor contraste
                      }}
                    >
                      {isRoundTrip ? "Ida y vuelta" : "Solo ida"}
                    </Typography>
                  </Box>
                }
                sx={{ 
                  m: 0,
                  "& .MuiFormControlLabel-label": {
                    ml: 1
                  }
                }}
              />
            </Box>
          </Box>
          
          <Grid container spacing={3} alignItems="center" justifyContent="center">
            <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
              <Autocomplete
                options={cities}
                value={searchData.origin}
                onChange={(_, value) => {
                  const newOrigin = value || "";
                  setSearchData(prev => ({
                    ...prev, 
                    origin: newOrigin,
                    // Limpiar destino si es igual al nuevo origen
                    destination: prev.destination === newOrigin ? "" : prev.destination
                  }));
                  if (searchErrors.origin) {
                    setSearchErrors({...searchErrors, origin: undefined});
                  }
                }}
                sx={{
                  "& .MuiAutocomplete-popupIndicator": {
                    color: "#64748b",
                  }
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Origen"
                    color="primary"
                    placeholder="¿Desde dónde viajas?"
                    error={!!searchErrors.origin}
                    helperText={searchErrors.origin}
                    sx={customSearchFieldStyles}
                    InputLabelProps={{
                      shrink: true, // Mantener label arriba
                    }}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="FlightTakeoff" sx={{ color: searchErrors.origin ? "#dc2626" : "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
              <Autocomplete
                options={getCiudadesDestinoDisponibles()}
                value={searchData.destination}
                onChange={(_, value) => {
                  setSearchData({...searchData, destination: value || ""});
                  if (searchErrors.destination) {
                    setSearchErrors({...searchErrors, destination: undefined});
                  }
                }}
                sx={{
                  "& .MuiAutocomplete-popupIndicator": {
                    color: "#64748b",
                  },
                  "& .MuiAutocomplete-clearIndicator": {
                    color: "#64748b",
                  },
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Destino"
                    placeholder={searchData.origin ? 
                      (CIUDADES_COLOMBIANAS.includes(searchData.origin) ? 
                        "Destino nacional o internacional" : 
                        "Destino en Colombia"
                      ) : 
                      "¿A dónde vas?"
                    }
                    error={!!searchErrors.destination}
                    helperText={searchErrors.destination}
                    sx={customSearchFieldStyles}
                    InputLabelProps={{
                      shrink: true, // Mantener label arriba
                    }}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="FlightLand" sx={{ color: searchErrors.destination ? "#dc2626" : "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Fecha de Ida"
                  value={searchData.departureDate}
                  onChange={(newValue: dayjs.Dayjs | null) => {
                    setSearchData({...searchData, departureDate: newValue});
                    if (searchErrors.departureDate) {
                      setSearchErrors({...searchErrors, departureDate: undefined});
                    }
                  }}
                  minDate={dayjs()}
                  format="DD/MM/YYYY"
                  enableAccessibleFieldDOMStructure={false}
                  slots={{
                    textField: DatePickerTextField
                  }}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!searchErrors.departureDate,
                      helperText: searchErrors.departureDate,
                      InputLabelProps: {
                        shrink: true, // Mantener label arriba
                      },
                      InputProps: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <Icon name="CalendarToday" sx={{ color: searchErrors.departureDate ? "#dc2626" : "#64748b" }} />
                          </InputAdornment>
                        ),
                      }
                    }
                  }}
                />
              </LocalizationProvider>
            </Grid>

            {/* Campo de fecha de regreso - solo se muestra en modo ida y vuelta */}
            {isRoundTrip && (
              <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    label="Fecha de Regreso"
                    value={searchData.returnDate}
                    onChange={(newValue: dayjs.Dayjs | null) => {
                      setSearchData({...searchData, returnDate: newValue});
                      if (searchErrors.returnDate) {
                        setSearchErrors({...searchErrors, returnDate: undefined});
                      }
                    }}
                    minDate={searchData.departureDate || dayjs()}
                    format="DD/MM/YYYY"
                    enableAccessibleFieldDOMStructure={false}
                    slots={{
                      textField: DatePickerTextField
                    }}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        error: !!searchErrors.returnDate,
                        helperText: searchErrors.returnDate,
                        InputLabelProps: {
                          shrink: true, // Mantener label arriba
                        },
                        InputProps: {
                          startAdornment: (
                            <InputAdornment position="start">
                              <Icon name="CalendarToday" sx={{ color: searchErrors.returnDate ? "#dc2626" : "#64748b" }} />
                            </InputAdornment>
                          ),
                        }
                      }
                    }}
                  />
                </LocalizationProvider>
              </Grid>
            )}

            {/* Campo de pasajeros */}
            <Grid size={{ xs: 12, sm: 6, md: isRoundTrip ? 2 : 2.5 }}>
              <Autocomplete
                options={passengers}
                value={searchData.passengers}
                onChange={(_, value) => {
                  setSearchData({...searchData, passengers: value || "1"});
                  if (searchErrors.passengers) {
                    setSearchErrors({...searchErrors, passengers: undefined});
                  }
                }}
                sx={{
                  "& .MuiAutocomplete-popupIndicator": {
                    color: "#64748b",
                  },
                  "& .MuiAutocomplete-clearIndicator": {
                    color: "#64748b",
                  },
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Pasajeros"
                    placeholder="Número de pasajeros"
                    error={!!searchErrors.passengers}
                    helperText={searchErrors.passengers}
                    sx={customSearchFieldStyles}
                    InputLabelProps={{
                      shrink: true, // Mantener label arriba
                    }}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <InputAdornment position="start">
                          <Icon name="Person" sx={{ color: searchErrors.passengers ? "#dc2626" : "#64748b" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Grid>

            <Grid size={{ xs: 12 }} sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
              <Button
                variant="contained"
                startIcon={searchLoading ? <CircularProgress size={20} sx={{ color: "white" }} /> : <Icon name="Search" />}
                onClick={handleSearch}
                disabled={searchLoading}
                sx={{
                  ...getButtonStyles('primary'),
                  height: "56px", 
                  minWidth: "200px",
                  px: 4,
                  fontSize: "1rem",
                  fontWeight: "bold"
                }}
              >
                {searchLoading ? "BUSCANDO..." : "BUSCAR VUELOS"}
              </Button>
            </Grid>
          </Grid>
          </Box>
        </Container>
      </SearchSection>

      {/* Snackbar para mensajes */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}