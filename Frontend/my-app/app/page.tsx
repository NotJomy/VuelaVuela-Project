"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import InputAdornment from "@mui/material/InputAdornment";
import Autocomplete from "@mui/material/Autocomplete";
import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import { styled } from "@mui/material/styles";
import { VuelaVuelaLogoFooter, VuelaVuelaLogoHeader, Icon, Header, UserWelcomeSection } from "../src/components";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { useAuth } from "../src/contexts/AuthContext";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import CircularProgress from "@mui/material/CircularProgress";
import { TailwindStyles, getButtonStyles } from "../src/styles/tailwind-components";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import dayjs from "dayjs";

// Styled components for DatePicker with proper border radius
const StyledDatePickerField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    transition: "all 0.3s ease",
    "& fieldset": {
      borderColor: "rgba(0, 0, 0, 0.23)",
      borderWidth: "1px",
      borderRadius: "12px",
    },
    "&:hover fieldset": {
      borderColor: "rgba(0, 0, 0, 0.5)",
      borderWidth: "1px",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#058ED0",
      borderWidth: "2px",
    },
    "& input": {
      color: "#1f2937",
      fontSize: "0.95rem",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#64748b",
    "&.Mui-focused": {
      color: "#058ED0",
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

// Componente de animación de carga
const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [stage, setStage] = useState<'plane' | 'logo' | 'text'>('plane');
  const [isClient, setIsClient] = useState(false);
  const [cloudPositions, setCloudPositions] = useState<Array<{
    width: number;
    height: number;
    top: string;
    left: string;
    duration: number;
    delay: number;
  }>>([]);

  useEffect(() => {
    setIsClient(true);
    // Generar posiciones fijas para las nubes en el cliente
    const positions = [...Array(6)].map(() => ({
      width: 80 + Math.random() * 100,
      height: 25 + Math.random() * 35,
      top: `${10 + Math.random() * 80}%`,
      left: `${Math.random() * 100}%`,
      duration: 6 + Math.random() * 4,
      delay: Math.random() * 2,
    }));
    setCloudPositions(positions);

    const timer1 = setTimeout(() => setStage('logo'), 2000);
    const timer2 = setTimeout(() => setStage('text'), 3000);
    const timer3 = setTimeout(() => onComplete(), 4500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onComplete]);

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Clouds Background */}
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          '&::before, &::after': {
            content: '""',
            position: 'absolute',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50px',
            animation: 'floatClouds 8s ease-in-out infinite',
          },
          '&::before': {
            width: '200px',
            height: '60px',
            top: '20%',
            left: '10%',
            animationDelay: '0s',
          },
          '&::after': {
            width: '150px',
            height: '45px',
            top: '70%',
            right: '15%',
            animationDelay: '4s',
          },
          '@keyframes floatClouds': {
            '0%, 100%': {
              transform: 'translateX(0) translateY(0)',
              opacity: 0.3,
            },
            '50%': {
              transform: 'translateX(20px) translateY(-10px)',
              opacity: 0.6,
            },
          },
        }}
      />

      {/* Additional floating clouds - Solo renderizar en el cliente */}
      {isClient && cloudPositions.map((cloud, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            width: `${cloud.width}px`,
            height: `${cloud.height}px`,
            background: 'rgba(255, 255, 255, 0.08)',
            borderRadius: '25px',
            top: cloud.top,
            left: cloud.left,
            animation: `cloudFloat${i} ${cloud.duration}s ease-in-out infinite`,
            animationDelay: `${cloud.delay}s`,
            '@keyframes cloudFloat0': {
              '0%, 100%': { transform: 'translateX(0) translateY(0)', opacity: 0.2 },
              '50%': { transform: 'translateX(15px) translateY(-8px)', opacity: 0.4 },
            },
            '@keyframes cloudFloat1': {
              '0%, 100%': { transform: 'translateX(0) translateY(0)', opacity: 0.3 },
              '50%': { transform: 'translateX(-12px) translateY(5px)', opacity: 0.5 },
            },
            '@keyframes cloudFloat2': {
              '0%, 100%': { transform: 'translateX(0) translateY(0)', opacity: 0.25 },
              '50%': { transform: 'translateX(18px) translateY(-12px)', opacity: 0.45 },
            },
            '@keyframes cloudFloat3': {
              '0%, 100%': { transform: 'translateX(0) translateY(0)', opacity: 0.2 },
              '50%': { transform: 'translateX(-8px) translateY(10px)', opacity: 0.4 },
            },
            '@keyframes cloudFloat4': {
              '0%, 100%': { transform: 'translateX(0) translateY(0)', opacity: 0.3 },
              '50%': { transform: 'translateX(22px) translateY(-6px)', opacity: 0.5 },
            },
            '@keyframes cloudFloat5': {
              '0%, 100%': { transform: 'translateX(0) translateY(0)', opacity: 0.25 },
              '50%': { transform: 'translateX(-15px) translateY(8px)', opacity: 0.45 },
            },
          }}
        />
      ))}

      {/* Airplane Animation */}
      <Box
        sx={{
          position: 'relative',
          width: '80px',
          height: '80px',
          transform: stage === 'plane' ? 'translateX(-50vw) rotate(-15deg)' : 'translateX(0) rotate(0deg)',
          animation: stage === 'plane' ? 'flyIn 2s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards' : 'none',
          transition: 'all 0.8s ease-out',
          '@keyframes flyIn': {
            '0%': {
              transform: 'translateX(-50vw) translateY(20px) rotate(-15deg) scale(0.8)',
              opacity: 0,
            },
            '70%': {
              transform: 'translateX(10px) translateY(-5px) rotate(-5deg) scale(1.1)',
              opacity: 1,
            },
            '100%': {
              transform: 'translateX(0) translateY(0) rotate(0deg) scale(1)',
              opacity: 1,
            },
          },
        }}
      >
        <Box
          sx={{
            width: '100%',
            height: '100%',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '48px',
            filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))',
            animation: stage === 'plane' ? 'none' : 'bounce 1s ease-in-out infinite alternate',
            '@keyframes bounce': {
              '0%': { transform: 'translateY(0)' },
              '100%': { transform: 'translateY(-8px)' },
            },
          }}
        >
          ✈️
        </Box>
      </Box>

      {/* Logo Fade In */}
      <Box
        sx={{
          opacity: stage === 'logo' || stage === 'text' ? 1 : 0,
          transform: stage === 'logo' || stage === 'text' ? 'scale(1) translateY(0)' : 'scale(0.8) translateY(20px)',
          transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
          mt: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <VuelaVuelaLogoHeader />
      </Box>

      {/* Welcome Text */}
      <Box
        sx={{
          opacity: stage === 'text' ? 1 : 0,
          transform: stage === 'text' ? 'translateY(0)' : 'translateY(30px)',
          transition: 'all 0.6s ease-out 0.2s',
          textAlign: 'center',
          mt: 3,
        }}
      >
        <Typography
          variant="h5"
          sx={{
            color: 'white',
            fontWeight: '600',
            mb: 1,
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
          }}
        >
          ¡Bienvenido a bordo!
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'rgba(255, 255, 255, 0.9)',
            fontWeight: '400',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)',
          }}
        >
          Preparando tu experiencia de vuelo...
        </Typography>
      </Box>

      {/* Loading Animation */}
      <Box
        sx={{
          position: 'absolute',
          bottom: '15%',
          display: 'flex',
          gap: 1,
          opacity: stage === 'text' ? 1 : 0,
          transition: 'opacity 0.4s ease-in',
        }}
      >
        {[0, 1, 2].map((i) => (
          <Box
            key={i}
            sx={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              animation: `pulse ${1.5}s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
              '@keyframes pulse': {
                '0%, 100%': {
                  opacity: 0.3,
                  transform: 'scale(1)',
                },
                '50%': {
                  opacity: 1,
                  transform: 'scale(1.2)',
                },
              },
            }}
          />
        ))}
      </Box>
    </Box>
  );
};

// Lista de ciudades
const cities = [
  "Bogotá", "Medellín", "Cali", "Barranquilla", "Cartagena", "Bucaramanga",
  "Pereira", "Santa Marta", "Manizales", "Pasto", "Cúcuta", "Ibagué",
  "Madrid", "Barcelona", "París", "Londres", "Nueva York", "Los Ángeles",
  "Miami", "Cancún", "Lima", "Buenos Aires", "São Paulo", "Río de Janeiro"
];

// Los rangos de precio se movieron a la página de búsqueda

// Styled components
const SearchSection = styled(Box)({
  backgroundColor: "#f8fafc",
  padding: "40px 20px",
  marginTop: "0px",
  borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
});

// Datos de destinos populares
const popularDestinations = [
  {
    city: "Medellín",
    price: "$200",
    image: "/api/placeholder/300/200",
    description: "Ciudad de la eterna primavera",
    gradient: "linear-gradient(45deg, #ff6b6b, #4ecdc4)"
  },
  {
    city: "París",
    price: "$800",
    image: "/api/placeholder/300/200", 
    description: "La ciudad del amor",
    gradient: "linear-gradient(45deg, #a8e6cf, #dcedc1)"
  },
  {
    city: "Londres",
    price: "$650",
    image: "/api/placeholder/300/200",
    description: "Historia y modernidad",
    gradient: "linear-gradient(45deg, #ffd93d, #6bcf7f)"
  },
  {
    city: "Colombia",
    price: "$400",
    image: "/api/placeholder/300/200",
    description: "Tierra de diversidad",
    gradient: "linear-gradient(45deg, #74b9ff, #0984e3)"
  }
];

interface SearchErrors {
  origin?: string;
  destination?: string;
  departureDate?: string;
  returnDate?: string;
}

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchData, setSearchData] = useState({
    origin: "",
    destination: "",
    departureDate: null as dayjs.Dayjs | null,
    returnDate: null as dayjs.Dayjs | null
  });

  const [searchErrors, setSearchErrors] = useState<SearchErrors>({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "error" as "error" | "success" | "info" | "warning"
  });

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { user, isAuthenticated, logout, loading } = useAuth();

  // Control de la animación de splash (solo primera carga)
  useEffect(() => {
    const hasSeenSplash = sessionStorage.getItem('hasSeenSplash');
    if (hasSeenSplash) {
      setIsLoading(false);
    }
  }, []);

  const handleSplashComplete = () => {
    sessionStorage.setItem('hasSeenSplash', 'true');
    setIsLoading(false);
  };

  // Redirección automática según el rol del usuario
  useEffect(() => {
    // No hacer nada mientras está cargando la autenticación
    if (loading) {
      console.log('⏳ Main page: Esperando carga de autenticación...');
      return;
    }

    // Si hay usuario autenticado, verificar permisos de acceso
    if (isAuthenticated && user) {
      console.log('🔍 Main page: Verificando permisos para', user.rol);
      
      if (user.rol === 'root') {
        console.log('🔄 Root detectado, redirigiendo a panel-root');
        router.replace('/panel-root');
        return;
      }
      
      if (user.rol === 'admin') {
        console.log('🔄 Admin detectado, redirigiendo a panel-admin');
        router.replace('/panel-admin');
        return;
      }
      
      // Solo los clientes pueden acceder a la página principal
      if (user.rol === 'cliente') {
        console.log('✅ Cliente autorizado para main page');
      }
    } else {
      console.log('👤 Usuario no autenticado, permitiendo acceso a main page');
    }
  }, [isAuthenticated, user, router, loading]);

  const validateSearch = (): boolean => {
    const errors: SearchErrors = {};
    let isValid = true;

    // Validar origen
    if (!searchData.origin || searchData.origin.trim() === "") {
      errors.origin = "El origen es requerido";
      isValid = false;
    }

    // Validar destino
    if (!searchData.destination || searchData.destination.trim() === "") {
      errors.destination = "El destino es requerido";
      isValid = false;
    }

    // Validar que origen y destino sean diferentes
    if (searchData.origin && searchData.destination && searchData.origin === searchData.destination) {
      errors.destination = "El destino debe ser diferente al origen";
      isValid = false;
    }

    // Validar fecha de ida
    if (!searchData.departureDate) {
      errors.departureDate = "La fecha de ida es requerida";
      isValid = false;
    } else {
      const today = dayjs().startOf('day');
      const departureDate = dayjs(searchData.departureDate);
      
      if (departureDate.isBefore(today)) {
        errors.departureDate = "La fecha de ida no puede ser anterior a hoy";
        isValid = false;
      }
    }

    // Validar fecha de regreso
    if (!searchData.returnDate) {
      errors.returnDate = "La fecha de regreso es requerida";
      isValid = false;
    } else if (searchData.departureDate) {
      const departureDate = dayjs(searchData.departureDate);
      const returnDate = dayjs(searchData.returnDate);
      
      if (returnDate.isBefore(departureDate)) {
        errors.returnDate = "La fecha de regreso debe ser posterior a la fecha de ida";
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
        message: "Por favor completa todos los campos correctamente",
        severity: "error"
      });
      return;
    }

    // Limpiar errores
    setSearchErrors({});
    setSearchLoading(true);

    // Crear query params para la búsqueda
    const searchParams = new URLSearchParams({
      origin: searchData.origin,
      destination: searchData.destination,
      departureDate: searchData.departureDate ? searchData.departureDate.format("YYYY-MM-DD") : "",
      returnDate: searchData.returnDate ? searchData.returnDate.format("YYYY-MM-DD") : ""
    });

    // El filtro de precio se manejará en la página de búsqueda

    // Navegar a la página de búsqueda
    router.push(`/busqueda?${searchParams.toString()}`);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleProfileClick = () => {
    router.push('/profile');
  };

  // Mostrar splash screen si está cargando
  if (isLoading) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  // Mostrar pantalla de carga mientras se verifica autenticación
  if (loading) {
    return (
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 3,
          }}
        >
          <VuelaVuelaLogoHeader />
        </Box>
        
        <CircularProgress 
          size={60} 
          sx={{ 
            color: 'white',
            mb: 3
          }} 
        />
        
        <Typography
          variant="h6"
          sx={{
            color: 'white',
            fontWeight: '600',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
            textAlign: 'center'
          }}
        >
          Verificando permisos de acceso...
        </Typography>
        
        <Typography
          variant="body2"
          sx={{
            color: 'rgba(255, 255, 255, 0.8)',
            mt: 1,
            textAlign: 'center'
          }}
        >
          Redirigiendo a la página apropiada
        </Typography>
      </Box>
    );
  }

  // Evitar mostrar contenido si es admin o root (mientras se redirige)
  if (isAuthenticated && user && (user.rol === 'admin' || user.rol === 'root')) {
    return null;
  }

  return (
    <Box className={TailwindStyles.mainPageContainer}>
      {/* Header */}
      <Header showCartButton={true} showReserveButton={false} />

      {/* Search Section */}
      <SearchSection>
        <Container maxWidth="lg">
          <Box className={TailwindStyles.searchFormContainer}>
            <Typography 
              variant="h4" 
              component="h1" 
              className={TailwindStyles.searchTitle}
              sx={{ textAlign: "center", mb: 2, fontWeight: "bold" }}
            >
              ¿A dónde quieres volar?
            </Typography>
            <Typography 
              variant="body1"
              className={TailwindStyles.searchSubtitle}
              sx={{ textAlign: "center", maxWidth: "500px", mx: "auto", mb: 4 }}
            >
              Encuentra los mejores vuelos para tu próximo destino. 
              Completa la información básica y te llevaremos a opciones personalizadas.
            </Typography>
          </Box>
          
          <Grid container spacing={3} alignItems="center" justifyContent="center">
            <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
              <Autocomplete
                options={cities}
                value={searchData.origin}
                onChange={(_, value) => {
                  setSearchData({...searchData, origin: value || ""});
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
                    sx={TailwindStyles.searchTextField}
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
                options={cities}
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
                    placeholder="¿A dónde vas?"
                    error={!!searchErrors.destination}
                    helperText={searchErrors.destination}
                    sx={TailwindStyles.searchTextField}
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
        </Container>
      </SearchSection>

      {/* Main Content */}
      <Box className={TailwindStyles.mainContent}>
        <Container maxWidth="lg">
          {/* Sección de bienvenida para usuarios autenticados */}
          <UserWelcomeSection 
            user={user} 
            isAuthenticated={isAuthenticated} 
            onProfileClick={handleProfileClick}
          />

          {/* Destinos Populares */}
          <Typography 
            variant="h4"
            className={TailwindStyles.popularDestinationsTitle}
            sx={{ textAlign: "center", mb: 4, fontWeight: "bold", color: "#1f2937" }}
          >
            Destinos Populares
          </Typography>

          <Grid container spacing={3} sx={{ mb: 6 }}>
            {popularDestinations.map((destination, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                <Card className={TailwindStyles.destinationCard}>
                  <Box
                    sx={{
                      height: 200,
                      background: destination.gradient,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                    }}
                  >
                    <Icon name="Place" sx={{ fontSize: 60, color: "white", opacity: 0.8 }} />
                  </Box>
                  <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1 }}>
                      {destination.city}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {destination.description}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <Typography variant="h6" sx={{ color: "#058ED0", fontWeight: "bold" }}>
                        {destination.price}
                      </Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        sx={{
                          borderColor: "#058ED0",
                          color: "#058ED0",
                          fontSize: "0.8rem",
                          fontWeight: "600",
                          textTransform: "none",
                          borderRadius: "8px",
                          px: 2,
                          py: 0.5,
                          transition: "all 0.3s ease",
                          "&:hover": {
                            backgroundColor: "#058ED0",
                            color: "white",
                            transform: "translateY(-1px)",
                            boxShadow: "0 4px 12px rgba(5, 142, 208, 0.3)",
                          }
                        }}
                      >
                        Ver Más
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box component="footer" className={TailwindStyles.mainFooter}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Box className={TailwindStyles.footerLogoContainer}>
                <VuelaVuelaLogoFooter />
              </Box>
              <Typography className={TailwindStyles.footerDescription}>
                Tu aerolínea de confianza para volar a cualquier destino. 
                Conectamos personas y culturas alrededor del mundo con 
                seguridad y comodidad.
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, md: 2 }}>
              <Typography className={TailwindStyles.footerSectionTitle}>
                EMPRESA
              </Typography>
              <Box className={TailwindStyles.footerLinkList}>
                <Typography className={TailwindStyles.footerLink}>
                  Acerca de nosotros
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Nuestra flota
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Carreras
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Noticias
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 2 }}>
              <Typography className={TailwindStyles.footerSectionTitle}>
                SERVICIOS
              </Typography>
              <Box className={TailwindStyles.footerLinkList}>
                <Typography className={TailwindStyles.footerLink}>
                  Reservar vuelos
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Check-in online
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Estado del vuelo
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Equipaje
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 2 }}>
              <Typography className={TailwindStyles.footerSectionTitle}>
                DESTINOS
              </Typography>
              <Box className={TailwindStyles.footerLinkList}>
                <Typography className={TailwindStyles.footerLink}>
                  Nacionales
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Internacionales
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Ofertas especiales
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Paquetes turísticos
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 2 }}>
              <Typography className={TailwindStyles.footerSectionTitle}>
                SOPORTE
              </Typography>
              <Box className={TailwindStyles.footerLinkList}>
                <Typography className={TailwindStyles.footerLink}>
                  Centro de ayuda
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Contacto
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Política de privacidad
                </Typography>
                <Typography className={TailwindStyles.footerLink}>
                  Términos de uso
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Box className={TailwindStyles.footerBottom}>
            <Typography className={TailwindStyles.footerCopyright}>
              © 2025 VuelaVuela. Todos los derechos reservados.
            </Typography>
          </Box>
        </Container>
      </Box>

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
    </Box>
  );
}
