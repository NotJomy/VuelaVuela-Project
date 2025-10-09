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
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import InputAdornment from "@mui/material/InputAdornment";
import Autocomplete from "@mui/material/Autocomplete";
import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import { styled } from "@mui/material/styles";
import IconButton from "@mui/material/IconButton";
import { VuelaVuelaLogoHeader, VuelaVuelaLogoFooter, VuelaVuelaLogoSmall, Icon } from "../src/components";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { useAuth } from "../src/contexts/AuthContext";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import CircularProgress from "@mui/material/CircularProgress";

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
  backgroundColor: "#f8fafc",
  padding: "40px 20px",
  marginTop: "0px",
  borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
});

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: "16px",
  overflow: "hidden",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "translateY(-8px)",
    boxShadow: "0 12px 40px rgba(0, 0, 0, 0.15)",
  },
}));

const StyledTextField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    "& fieldset": {
      borderColor: "rgba(0, 0, 0, 0.23)",
      borderWidth: "1px",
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
    "& .MuiInputBase-input": {
      color: "#1f2937",
      fontSize: "0.95rem",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#374151",
    fontSize: "0.9rem",
    fontWeight: "500",
    "&.Mui-focused": {
      color: "#058ED0",
    },
    "&.MuiInputLabel-shrink": {
      color: "#374151",
    },
  },
  "& .MuiAutocomplete-inputRoot": {
    color: "#1f2937",
  },
});

const SearchButton = styled(Button)({
  borderRadius: "12px",
  padding: "14px 28px",
  background: "#fbbf24",
  color: "#1e40af",
  fontWeight: "bold",
  fontSize: "1rem",
  textTransform: "none",
  boxShadow: "0 4px 15px rgba(251, 191, 36, 0.3)",
  "&:hover": {
    background: "#f59e0b",
    transform: "translateY(-2px)",
    boxShadow: "0 8px 25px rgba(251, 191, 36, 0.5)",
  },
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
    departureDate: "",
    returnDate: "",
    passengers: "1",
    priceRange: "" // Nuevo filtro de precio
  });

  const [searchErrors, setSearchErrors] = useState<SearchErrors>({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "error" as "error" | "success" | "info" | "warning"
  });

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [profileMenuAnchor, setProfileMenuAnchor] = useState<null | HTMLElement>(null);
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
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const departureDate = new Date(searchData.departureDate);
      
      if (departureDate < today) {
        errors.departureDate = "La fecha de ida no puede ser anterior a hoy";
        isValid = false;
      }
    }

    // Validar fecha de regreso
    if (!searchData.returnDate) {
      errors.returnDate = "La fecha de regreso es requerida";
      isValid = false;
    } else if (searchData.departureDate) {
      const departureDate = new Date(searchData.departureDate);
      const returnDate = new Date(searchData.returnDate);
      
      if (returnDate < departureDate) {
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
      departureDate: searchData.departureDate,
      returnDate: searchData.returnDate,
      passengers: searchData.passengers
    });

    // Agregar filtro de precio si está seleccionado
    if (searchData.priceRange) {
      searchParams.set('priceRange', searchData.priceRange);
    }

    // Navegar a la página de resultados
    router.push(`/flights/search?${searchParams.toString()}`);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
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
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <GradientAppBar position="static">
        <Toolbar sx={{ py: 1, px: { xs: 2, sm: 3 } }}>
          {/* Logo Section */}
          <Box sx={{ display: "flex", alignItems: "center", flexGrow: 1 }}>
            {/* Logo responsivo - pequeño en móvil, normal en desktop */}
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              <VuelaVuelaLogoSmall />
            </Box>
            <Box sx={{ display: { xs: "none", md: "block" } }}>
              <VuelaVuelaLogoHeader />
            </Box>
          </Box>

          {/* Desktop Menu */}
          <Box sx={{ 
            display: { xs: "none", md: "flex" }, 
            gap: 2, 
            alignItems: "center" 
          }}>
            <Button
              color="inherit"
              sx={{
                color: "white",
                fontSize: "0.9rem",
                fontWeight: "500",
                textTransform: "none",
                px: 2,
                py: 1,
                borderRadius: "6px",
                "&:hover": { 
                  backgroundColor: "rgba(255, 255, 255, 0.15)",
                  transform: "translateY(-1px)"
                }
              }}
            >
              CHECK IN
            </Button>
            <Button
              color="inherit"
              sx={{
                color: "white",
                fontSize: "0.9rem",
                fontWeight: "500",
                textTransform: "none",
                px: 2,
                py: 1,
                borderRadius: "6px",
                "&:hover": { 
                  backgroundColor: "rgba(255, 255, 255, 0.15)",
                  transform: "translateY(-1px)"
                }
              }}
            >
              NOTICIAS
            </Button>
            <Button
              color="inherit"
              sx={{
                color: "white",
                fontSize: "0.9rem",
                fontWeight: "500",
                textTransform: "none",
                px: 2,
                py: 1,
                borderRadius: "6px",
                "&:hover": { 
                  backgroundColor: "rgba(255, 255, 255, 0.15)",
                  transform: "translateY(-1px)"
                }
              }}
            >
              RESERVAR
            </Button>
            
            {/* Perfil del usuario o botón de login */}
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
                    "& .MuiChip-label": {
                      color: "white",
                      fontWeight: "500",
                    },
                    "&:hover": {
                      backgroundColor: "rgba(255, 255, 255, 0.2)",
                    }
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
                  boxShadow: "0 2px 8px rgba(30, 64, 175, 0.3)",
                  "&:hover": { 
                    backgroundColor: "#1e3a8a",
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 12px rgba(30, 58, 138, 0.4)"
                  }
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
                "&:hover": { 
                  backgroundColor: "rgba(255, 255, 255, 0.15)",
                  transform: "translateY(-1px)"
                }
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
                  "& .MuiChip-label": {
                    color: "white",
                    fontWeight: "500",
                    fontSize: "0.75rem",
                  },
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.2)",
                  }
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
                  boxShadow: "0 2px 8px rgba(30, 64, 175, 0.3)",
                  "&:hover": { 
                    backgroundColor: "#1e3a8a",
                  }
                }}
              >
                LOGIN
              </Button>
            )}
            <IconButton
              edge="end"
              color="inherit"
              aria-label="menu"
              onClick={handleMenuOpen}
              sx={{
                color: "white",
                "&:hover": {
                  backgroundColor: "rgba(255, 255, 255, 0.15)",
                }
              }}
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
            "& .MuiPaper-root": {
              backgroundColor: "#1e40af",
              color: "white",
              minWidth: 200,
            }
          }}
        >
          <MenuItem 
            onClick={handleMenuClose}
            sx={{
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.15)",
              }
            }}
          >
            <Icon name="CheckCircle" sx={{ mr: 1 }} /> CHECK IN
          </MenuItem>
          <MenuItem 
            onClick={handleMenuClose}
            sx={{
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.15)",
              }
            }}
          >
            <Icon name="Info" sx={{ mr: 1 }} /> NOTICIAS
          </MenuItem>
          <MenuItem 
            onClick={handleMenuClose}
            sx={{
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.15)",
              }
            }}
          >
            <Icon name="FlightTakeoff" sx={{ mr: 1 }} /> RESERVAR
          </MenuItem>
          <MenuItem 
            onClick={() => {
              handleMenuClose();
              router.push('/cart');
            }}
            sx={{
              "&:hover": {
                backgroundColor: "rgba(255, 255, 255, 0.15)",
              }
            }}
          >
            <Icon name="ShoppingCart" sx={{ mr: 1 }} /> CARRITO
          </MenuItem>
        </Menu>

        {/* Profile Menu Dropdown */}
        <Menu
          anchorEl={profileMenuAnchor}
          open={Boolean(profileMenuAnchor)}
          onClose={handleProfileMenuClose}
          sx={{
            "& .MuiPaper-root": {
              backgroundColor: "white",
              color: "#1f2937",
              minWidth: 280,
              borderRadius: "12px",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.15)",
              border: "1px solid rgba(0, 0, 0, 0.08)",
            }
          }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          {isAuthenticated && user ? (
            (() => {
              // Determinar el tipo de usuario basado en la presencia de campos
              const isCliente = user.nombre && user.apellido && user.correo;
              const isAdmin = user.usuario && !isCliente && user.correo; // Admin tiene correo pero no nombre/apellido
              const isRoot = user.usuario && !user.nombre && !user.correo; // Root solo tiene usuario

              return [
                /* User Info Header */
                <Box key="user-header" sx={{ p: 2, borderBottom: "1px solid rgba(0, 0, 0, 0.08)" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar 
                      src={user.imagen ? `data:image/jpeg;base64,${user.imagen}` : undefined}
                      sx={{ 
                        bgcolor: isRoot ? "#dc2626" : isAdmin ? "#7c3aed" : "#058ED0", 
                        width: 48, 
                        height: 48,
                        fontSize: "1.2rem",
                        fontWeight: "bold"
                      }}
                    >
                      {isCliente && user.nombre && user.apellido 
                        ? `${user.nombre.charAt(0)}${user.apellido.charAt(0)}`.toUpperCase()
                        : user.usuario 
                          ? user.usuario.charAt(0).toUpperCase()
                          : "U"
                      }
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                        <Typography variant="h6" sx={{ fontWeight: "bold", fontSize: "1rem" }}>
                          {isCliente && user.nombre && user.apellido 
                            ? `${user.nombre} ${user.apellido}`
                            : user.usuario || "Usuario"
                          }
                        </Typography>
                        {isRoot && (
                          <Chip 
                            label="ROOT" 
                            size="small" 
                            sx={{ 
                              bgcolor: "#dc2626", 
                              color: "white", 
                              fontSize: "0.7rem",
                              height: "20px",
                              fontWeight: "bold"
                            }} 
                          />
                        )}
                        {isAdmin && (
                          <Chip 
                            label="ADMIN" 
                            size="small" 
                            sx={{ 
                              bgcolor: "#7c3aed", 
                              color: "white", 
                              fontSize: "0.7rem",
                              height: "20px",
                              fontWeight: "bold"
                            }} 
                          />
                        )}
                      </Box>
                      <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.85rem" }}>
                        @{user.usuario || "usuario"}
                      </Typography>
                    </Box>
                  </Box>
                  
                  {/* User Details - Solo para clientes y admins con información disponible */}
                  {(isCliente || (isAdmin && user.correo)) && (
                    <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 0.5 }}>
                      {user.correo && (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Icon name="Email" sx={{ fontSize: 16, color: "#64748b" }} />
                          <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.8rem" }}>
                            {user.correo}
                          </Typography>
                        </Box>
                      )}
                      {user.pais && (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Icon name="LocationOn" sx={{ fontSize: 16, color: "#64748b" }} />
                          <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.8rem" }}>
                            {user.pais}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  )}
                </Box>,

                /* Menu Items */
                <MenuItem 
                  key="profile-item"
                  onClick={handleProfileClick}
                  sx={{
                    py: 1.5,
                    "&:hover": {
                      backgroundColor: "rgba(5, 142, 208, 0.05)",
                    }
                  }}
                >
                  <Icon name="AccountCircle" sx={{ mr: 2, color: "#058ED0" }} /> 
                  Mi Perfil
                </MenuItem>,
                
                <Divider key="divider" />,
                
                <MenuItem 
                  key="logout-item"
                  onClick={handleLogout}
                  sx={{
                    py: 1.5,
                    color: "#dc2626",
                    "&:hover": {
                      backgroundColor: "rgba(220, 38, 38, 0.05)",
                    }
                  }}
                >
                  <Icon name="Logout" sx={{ mr: 2, color: "#dc2626" }} /> 
                  Cerrar Sesión
                </MenuItem>
              ];
            })()
          ) : null}
        </Menu>
      </GradientAppBar>

      {/* Search Section */}
      <SearchSection>
        <Container maxWidth="lg">
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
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
                  <StyledTextField
                    {...params}
                    label="Origen"
                    color="primary"
                    placeholder="Seleccionar ciudad"
                    required
                    error={!!searchErrors.origin}
                    helperText={searchErrors.origin}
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

            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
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
                  <StyledTextField
                    {...params}
                    label="Destino"
                    placeholder="Seleccionar ciudad"
                    required
                    error={!!searchErrors.destination}
                    helperText={searchErrors.destination}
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

            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <StyledTextField
                fullWidth
                label="Fecha Ida"
                type="date"
                value={searchData.departureDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setSearchData({...searchData, departureDate: e.target.value});
                  if (searchErrors.departureDate) {
                    setSearchErrors({...searchErrors, departureDate: undefined});
                  }
                }}
                required
                error={!!searchErrors.departureDate}
                helperText={searchErrors.departureDate}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="CalendarToday" sx={{ color: searchErrors.departureDate ? "#dc2626" : "#64748b" }} />
                    </InputAdornment>
                  ),
                  inputProps: {
                    min: new Date().toISOString().split('T')[0]
                  }
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
              <StyledTextField
                fullWidth
                label="Fecha Regreso"
                type="date"
                value={searchData.returnDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setSearchData({...searchData, returnDate: e.target.value});
                  if (searchErrors.returnDate) {
                    setSearchErrors({...searchErrors, returnDate: undefined});
                  }
                }}
                required
                error={!!searchErrors.returnDate}
                helperText={searchErrors.returnDate}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Icon name="CalendarToday" sx={{ color: searchErrors.returnDate ? "#dc2626" : "#64748b" }} />
                    </InputAdornment>
                  ),
                  inputProps: {
                    min: searchData.departureDate || new Date().toISOString().split('T')[0]
                  }
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 1.5 }}>
              <Autocomplete
                options={[
                  { value: "1", label: "1 pasajero" },
                  { value: "2", label: "2 pasajeros" },
                  { value: "3", label: "3 pasajeros" },
                  { value: "4", label: "4 pasajeros" },
                  { value: "5", label: "5 pasajeros" }
                ]}
                value={
                  [
                    { value: "1", label: "1 pasajero" },
                    { value: "2", label: "2 pasajeros" },
                    { value: "3", label: "3 pasajeros" },
                    { value: "4", label: "4 pasajeros" },
                    { value: "5", label: "5 pasajeros" }
                  ].find(option => option.value === searchData.passengers) || null
                }
                onChange={(_, value) => setSearchData({...searchData, passengers: value?.value || "1"})}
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
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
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
            </Grid>

            <Grid size={{ xs: 12, md: 1 }}>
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
            </Grid>
          </Grid>
        </Container>
      </SearchSection>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, py: 6, backgroundColor: "#f8fafc" }}>
        <Container maxWidth="lg">
          {/* Sección de bienvenida para usuarios autenticados */}
          {isAuthenticated && user && (
            <Card 
              sx={{ 
                mb: 6, 
                background: "linear-gradient(135deg, #058ED0 0%, #0369a1 50%, #1e40af 100%)",
                color: "white",
                borderRadius: "16px",
                overflow: "hidden"
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 3 }}>
                  {/* User Info */}
                  <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
                    <Avatar 
                      src={user.imagen ? `data:image/jpeg;base64,${user.imagen}` : undefined}
                      sx={{ 
                        bgcolor: "#fbbf24", 
                        color: "#1e3a8a",
                        width: 80, 
                        height: 80,
                        fontSize: "2rem",
                        fontWeight: "bold",
                        boxShadow: "0 8px 24px rgba(251, 191, 36, 0.3)"
                      }}
                    >
                      {user.nombre && user.apellido 
                        ? `${user.nombre.charAt(0)}${user.apellido.charAt(0)}`.toUpperCase()
                        : user.usuario 
                          ? user.usuario.charAt(0).toUpperCase()
                          : "U"
                      }
                    </Avatar>
                    <Box>
                      <Typography variant="h4" sx={{ fontWeight: "bold", mb: 1 }}>
                        ¡Bienvenido, {user.nombre || user.usuario || "Usuario"}!
                      </Typography>
                      <Typography variant="h6" sx={{ opacity: 0.9, mb: 1 }}>
                        @{user.usuario}
                      </Typography>
                      {user.pais && (
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Icon name="LocationOn" sx={{ fontSize: 18 }} />
                          <Typography variant="body1" sx={{ opacity: 0.8 }}>
                            {user.pais}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>

                  {/* Quick Actions */}
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 2, alignItems: { xs: "center", md: "flex-end" } }}>
                    <Typography variant="h6" sx={{ fontWeight: "500", textAlign: { xs: "center", md: "right" } }}>
                      ¿Listo para tu próxima aventura?
                    </Typography>
                    <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", justifyContent: { xs: "center", md: "flex-end" } }}>
                      <Button
                        variant="contained"
                        startIcon={<Icon name="FlightTakeoff" />}
                        sx={{
                          backgroundColor: "#fbbf24",
                          color: "#1e3a8a",
                          fontWeight: "bold",
                          "&:hover": {
                            backgroundColor: "#f59e0b",
                            transform: "translateY(-2px)"
                          }
                        }}
                      >
                        Buscar Vuelos
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<Icon name="AccountCircle" />}
                        onClick={handleProfileClick}
                        sx={{
                          borderColor: "white",
                          color: "white",
                          "&:hover": {
                            borderColor: "white",
                            backgroundColor: "rgba(255, 255, 255, 0.1)"
                          }
                        }}
                      >
                        Mi Perfil
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Destinos Populares */}
          <Typography
            variant="h4"
            sx={{
              textAlign: "center",
              mb: 4,
              fontWeight: "bold",
              color: "#1f2937",
            }}
          >
            Destinos Populares
          </Typography>

          <Grid container spacing={3} sx={{ mb: 6 }}>
            {popularDestinations.map((destination, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                <StyledCard>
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
                </StyledCard>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          background: "linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)",
          color: "white",
          py: 4,
          mt: "auto",
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, sm: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <VuelaVuelaLogoFooter />
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.8, lineHeight: 1.6 }}>
                Tu aerolínea de confianza para volar a cualquier destino. 
                Conectamos personas y culturas alrededor del mundo con 
                seguridad y comodidad.
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, md: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
                EMPRESA
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Acerca de nosotros
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Nuestra flota
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Carreras
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Noticias
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
                SERVICIOS
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Reservar vuelos
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Check-in online
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Estado del vuelo
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Equipaje
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
                DESTINOS
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Nacionales
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Internacionales
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Ofertas especiales
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Paquetes turísticos
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
                SOPORTE
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Centro de ayuda
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Contacto
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Política de privacidad
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: "pointer", "&:hover": { opacity: 1 } }}>
                  Términos de uso
                </Typography>
              </Box>
            </Grid>
          </Grid>

          <Box
            sx={{
              borderTop: "1px solid rgba(255, 255, 255, 0.2)",
              mt: 4,
              pt: 3,
              textAlign: "center",
            }}
          >
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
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
