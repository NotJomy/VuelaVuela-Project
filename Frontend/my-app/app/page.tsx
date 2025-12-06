"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import { VuelaVuelaLogoFooter, VuelaVuelaLogoHeader, Header, UserWelcomeSection, FlightSearchForm, NewsSection } from "../src/components";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { useAuth } from "../src/contexts/AuthContext";
import CircularProgress from "@mui/material/CircularProgress";
import { TailwindStyles } from "../src/styles/tailwind-components";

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

// Gradientes predefinidos para las tarjetas
const gradients = [
  "linear-gradient(45deg, #ff6b6b, #4ecdc4)",
  "linear-gradient(45deg, #a8e6cf, #dcedc1)",
  "linear-gradient(45deg, #ffd93d, #6bcf7f)",
  "linear-gradient(45deg, #74b9ff, #0984e3)",
  "linear-gradient(45deg, #a29bfe, #6c5ce7)",
  "linear-gradient(45deg, #fd79a8, #e84393)"
];

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [recentFlights, setRecentFlights] = useState<any[]>([]);
  const [loadingFlights, setLoadingFlights] = useState(true);
  const [recomendaciones, setRecomendaciones] = useState<any[]>([]);
  const [loadingRecomendaciones, setLoadingRecomendaciones] = useState(false);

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

  // Cargar vuelos recientes
  useEffect(() => {
    const fetchRecentFlights = async () => {
      try {
        setLoadingFlights(true);
        console.log('✈️ Cargando vuelos recientes para carrusel...');
        
        const apiUrl = 'https://vuelavuela-project.onrender.com/api';
        console.log('🌐 Main page carousel API URL:', apiUrl);
        const response = await fetch(`${apiUrl}/vuelos/recent?limit=6`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setRecentFlights(data.data);
            console.log(`✅ ${data.data.length} vuelos recientes cargados`);
          }
        }
      } catch (error) {
        console.error('❌ Error cargando vuelos recientes:', error);
      } finally {
        setLoadingFlights(false);
      }
    };

    fetchRecentFlights();
  }, []);

  // Cargar recomendaciones personalizadas si el usuario está autenticado
  useEffect(() => {
    const fetchRecomendaciones = async () => {
      if (!isAuthenticated || !user || user.rol !== 'cliente' || !user.idcliente) {
        console.log('⚠️ No se cargarán recomendaciones:', { isAuthenticated, rol: user?.rol, idcliente: user?.idcliente });
        return;
      }

      try {
        setLoadingRecomendaciones(true);
        console.log('🎯 Cargando recomendaciones personalizadas para cliente:', user.idcliente);
        
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
        const response = await fetch(`${apiUrl}/vuelos/recomendaciones/${user.idcliente}`);
        
        console.log('📡 Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('📦 Datos recibidos:', data);
          if (data.success && data.data) {
            setRecomendaciones(data.data);
            console.log(`✅ ${data.data.length} recomendaciones cargadas:`, data.data);
          }
        } else {
          console.error('❌ Error en respuesta:', response.status);
        }
      } catch (error) {
        console.error('❌ Error cargando recomendaciones:', error);
      } finally {
        setLoadingRecomendaciones(false);
      }
    };

    if (!loading) {
      fetchRecomendaciones();
    }
  }, [isAuthenticated, user, loading]);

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
      <Header showCartButton={true} />

      {/* Search Section without background - image comes from FlightSearchForm */}
      <Box sx={{ 
        py: 8,
        position: 'relative',
      }}>
        <FlightSearchForm />
      </Box>

      {/* Main Content with light background */}
      <Box sx={{ 
        background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)',
        py: 8,
        minHeight: '80vh'
      }}>
        <Container maxWidth="lg">
          {/* Sección de bienvenida para usuarios autenticados */}
          <UserWelcomeSection 
            user={user} 
            isAuthenticated={isAuthenticated} 
            onProfileClick={handleProfileClick}
          />

          {/* Nuevos Vuelos Disponibles Section */}
          {recentFlights.length > 0 && (
            <Box sx={{
              backgroundColor: 'white',
              borderRadius: 4,
              p: 6,
              mb: 6,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
              border: '1px solid rgba(0, 0, 0, 0.05)',
              background: 'linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)'
            }}>
              <Typography 
                variant="h4"
                sx={{ 
                  textAlign: "center", 
                  mb: 2, 
                  fontWeight: "bold", 
                  color: "#1f2937",
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: -16,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 80,
                    height: 4,
                    background: 'linear-gradient(90deg, #0ea5e9, #3b82f6)',
                    borderRadius: 2
                  }
                }}
              >
                <span style={{ fontSize: '2rem' }}>✈️</span>
                Vuelos Recién Agregados
              </Typography>
              <Typography 
                variant="subtitle1" 
                sx={{ 
                  textAlign: "center", 
                  mb: 4, 
                  color: "#6b7280",
                  fontSize: '1.1rem'
                }}
              >
                ¡Nuevos destinos disponibles! Busca vuelos y asegura tu lugar
              </Typography>

              {loadingFlights ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <Grid container spacing={3}>
                  {recentFlights.map((flight, index) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={flight.id}>
                      <Card sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                        transition: 'all 0.3s ease',
                        cursor: 'pointer',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        '&:hover': {
                          transform: 'translateY(-8px)',
                          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
                        }
                      }}>
                        <Box sx={{
                          height: 180,
                          background: flight.bgColor,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative',
                          overflow: 'hidden',
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: -50,
                            right: -50,
                            width: 150,
                            height: 150,
                            background: 'rgba(255, 255, 255, 0.1)',
                            borderRadius: '50%',
                          }
                        }}>
                          <Typography variant="h2" sx={{ color: 'white', opacity: 0.9, mb: 1 }}>
                            {flight.icon}
                          </Typography>
                          <Typography variant="subtitle2" sx={{ 
                            color: 'white', 
                            opacity: 0.8,
                            backgroundColor: 'rgba(0,0,0,0.2)',
                            px: 2,
                            py: 0.5,
                            borderRadius: 2,
                            fontWeight: 'bold'
                          }}>
                            {flight.type}
                          </Typography>
                        </Box>
                        <Box sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="caption" sx={{ color: '#9ca3af', mb: 1 }}>
                            {flight.date}
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: '#1f2937' }}>
                            {flight.location}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, flexGrow: 1 }}>
                            {flight.description}
                          </Typography>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="caption" sx={{ color: '#6b7280' }}>
                              🎫 {flight.flightCode}
                            </Typography>
                            <Typography variant="caption" sx={{ 
                              color: '#0ea5e9',
                              backgroundColor: '#e0f2fe',
                              px: 1.5,
                              py: 0.5,
                              borderRadius: 1,
                              fontWeight: 'bold'
                            }}>
                              {flight.flightDate && flight.flightTime ? 
                                `${new Date(flight.flightDate).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' })} ${flight.flightTime}` 
                                : 'Consultar horario'}
                            </Typography>
                          </Box>
                          <Button
                            variant="contained"
                            fullWidth
                            onClick={() => {
                              // Construir URL con los parámetros del vuelo
                              const params = new URLSearchParams({
                                origin: flight.location.split(' → ')[0],
                                destination: flight.location.split(' → ')[1],
                                departureDate: flight.flightDate || '',
                                passengers: '1',
                                tripType: 'oneway'
                              });
                              router.push(`/busqueda?${params.toString()}`);
                            }}
                            sx={{
                              backgroundColor: '#0ea5e9',
                              color: 'white',
                              fontWeight: 'bold',
                              borderRadius: 2,
                              py: 1.5,
                              '&:hover': {
                                backgroundColor: '#0284c7',
                              }
                            }}
                          >
                            Buscar Vuelo
                          </Button>
                        </Box>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}

          {/* Destinos Populares Section with white background */}
          <Box sx={{
            backgroundColor: 'white',
            borderRadius: 4,
            p: 6,
            mb: 6,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
            border: '1px solid rgba(0, 0, 0, 0.05)'
          }}>
            <Typography 
              variant="h4"
              sx={{ 
                textAlign: "center", 
                mb: 6, 
                fontWeight: "bold", 
                color: "#1f2937",
                position: 'relative',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -16,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 80,
                  height: 4,
                  background: 'linear-gradient(90deg, #0ea5e9, #3b82f6)',
                  borderRadius: 2
                }
              }}
            >
              {isAuthenticated && user?.rol === 'cliente' && recomendaciones.length > 0
                ? 'Recomendaciones para Ti'
                : 'Destinos Populares'}
            </Typography>
            <Typography 
              variant="subtitle1" 
              sx={{ 
                textAlign: "center", 
                mb: 4, 
                color: "#6b7280",
                fontSize: '1.1rem'
              }}
            >
              {isAuthenticated && user?.rol === 'cliente' && recomendaciones.length > 0
                ? 'Basado en tu historial de vuelos'
                : 'Descubre los lugares más visitados y encuentra tu próxima aventura'}
            </Typography>

            {loadingRecomendaciones ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Grid container spacing={3}>
                {(isAuthenticated && user?.rol === 'cliente' && recomendaciones.length > 0
                  ? recomendaciones.map((rec, index) => ({
                      city: rec.destino,
                      price: `$${rec.precio.toFixed(0)}`,
                      gradient: gradients[index % gradients.length],
                      tipo: rec.tipo,
                      razon: rec.razon
                    }))
                  : popularDestinations
                ).map((destination, index) => (
                  <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                    <Card sx={{
                      borderRadius: 3,
                      overflow: 'hidden',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.15)',
                      }
                    }}>
                      <Box sx={{
                        height: 200,
                        background: destination.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: -50,
                          right: -50,
                          width: 100,
                          height: 100,
                          background: 'rgba(255, 255, 255, 0.1)',
                          borderRadius: '50%',
                        }
                      }}>
                        <Typography variant="h3" sx={{ color: 'white', opacity: 0.8 }}>
                          ✈️
                        </Typography>
                      </Box>
                      <Box sx={{ p: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                          {destination.city}
                        </Typography>
                        <Typography variant="h6" sx={{ color: '#0ea5e9', fontWeight: 'bold' }}>
                          Desde {destination.price}
                        </Typography>
                      </Box>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>
        </Container>
      </Box>

      {/* Sección de Noticias with distinct background */}
      <Box sx={{
        background: 'linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 50%, #81d4fa 100%)',
        py: 8,
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\' fill=\'%23ffffff\' opacity=\'0.1\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'2\'/%3E%3Ccircle cx=\'80\' cy=\'30\' r=\'3\'/%3E%3Ccircle cx=\'60\' cy=\'70\' r=\'2\'/%3E%3Ccircle cx=\'30\' cy=\'80\' r=\'1.5\'/%3E%3C/svg%3E") repeat',
          backgroundSize: '100px 100px',
          pointerEvents: 'none',
        }
      }}>
        <NewsSection />
      </Box>

      {/* Enhanced Footer */}
      <Box component="footer" sx={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #1d4ed8 100%)',
        color: 'white',
        py: 8,
        mt: 'auto',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background: 'linear-gradient(90deg, transparent, #60a5fa, transparent)',
        }
      }}>
        <Container maxWidth="lg">
          <Grid container spacing={6}>
            {/* Logo and Description Section - Better proportions */}
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                mb: 3,
                justifyContent: { xs: 'center', md: 'flex-start' }
              }}>
                <VuelaVuelaLogoFooter />
              </Box>
              <Typography sx={{ 
                fontSize: '0.95rem', 
                lineHeight: 1.6, 
                opacity: 0.9,
                maxWidth: 400,
                textAlign: { xs: 'center', md: 'left' }
              }}>
                Tu aerolínea de confianza para volar a cualquier destino. 
                Conectamos personas y culturas alrededor del mundo con 
                seguridad, comodidad y las mejores tarifas del mercado.
              </Typography>
              
              {/* Contact Info */}
              <Box sx={{ mt: 4 }}>
                <Typography sx={{ 
                  fontSize: '1rem', 
                  fontWeight: 600, 
                  mb: 2,
                  textAlign: { xs: 'center', md: 'left' }
                }}>
                  CONTACTO
                </Typography>
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: 1,
                  alignItems: { xs: 'center', md: 'flex-start' }
                }}>
                  <Typography sx={{ fontSize: '0.9rem', opacity: 0.8 }}>
                    📞 +57 300 123 4567
                  </Typography>
                  <Typography sx={{ fontSize: '0.9rem', opacity: 0.8 }}>
                    ✉️ info@vuelavuela.com
                  </Typography>
                  <Typography sx={{ fontSize: '0.9rem', opacity: 0.8 }}>
                    📍 Bogotá, Colombia
                  </Typography>
                </Box>
              </Box>
            </Grid>

            {/* Company Section */}
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <Typography sx={{ 
                fontSize: '1rem', 
                fontWeight: 700, 
                mb: 3,
                textAlign: { xs: 'center', md: 'left' }
              }}>
                EMPRESA
              </Typography>
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: 1.5,
                alignItems: { xs: 'center', md: 'flex-start' }
              }}>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Acerca de nosotros
                </Typography>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Nuestra flota
                </Typography>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Carreras
                </Typography>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Sostenibilidad
                </Typography>
              </Box>
            </Grid>

            {/* Services Section */}
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <Typography sx={{ 
                fontSize: '1rem', 
                fontWeight: 700, 
                mb: 3,
                textAlign: { xs: 'center', md: 'left' }
              }}>
                SERVICIOS
              </Typography>
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: 1.5,
                alignItems: { xs: 'center', md: 'flex-start' }
              }}>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Reservar vuelos
                </Typography>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Check-in online
                </Typography>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Estado del vuelo
                </Typography>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Equipaje
                </Typography>
              </Box>
            </Grid>

            {/* Destinations Section */}
            <Grid size={{ xs: 12, sm: 6, md: 2 }}>
              <Typography sx={{ 
                fontSize: '1rem', 
                fontWeight: 700, 
                mb: 3,
                textAlign: { xs: 'center', md: 'left' }
              }}>
                DESTINOS
              </Typography>
              <Box sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: 1.5,
                alignItems: { xs: 'center', md: 'flex-start' }
              }}>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Nacionales
                </Typography>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Internacionales
                </Typography>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Ofertas especiales
                </Typography>
                <Typography sx={{ 
                  fontSize: '0.9rem', 
                  opacity: 0.8, 
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  '&:hover': { 
                    opacity: 1, 
                    transform: 'translateX(4px)',
                    color: '#60a5fa'
                  }
                }}>
                  Paquetes turísticos
                </Typography>
              </Box>
            </Grid>
          </Grid>

          {/* Footer Bottom */}
          <Box sx={{
            borderTop: '1px solid rgba(255, 255, 255, 0.2)',
            mt: 6,
            pt: 4,
            textAlign: 'center'
          }}>
            <Typography sx={{
              fontSize: '0.9rem',
              opacity: 0.7,
              mb: 2
            }}>
              © 2025 VuelaVuela. Todos los derechos reservados.
            </Typography>
            <Box sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: 4,
              flexWrap: 'wrap'
            }}>
              <Typography sx={{ 
                fontSize: '0.8rem', 
                opacity: 0.6, 
                cursor: 'pointer',
                '&:hover': { opacity: 1, color: '#60a5fa' }
              }}>
                Términos de Servicio
              </Typography>
              <Typography sx={{ 
                fontSize: '0.8rem', 
                opacity: 0.6, 
                cursor: 'pointer',
                '&:hover': { opacity: 1, color: '#60a5fa' }
              }}>
                Política de Privacidad
              </Typography>
              <Typography sx={{ 
                fontSize: '0.8rem', 
                opacity: 0.6, 
                cursor: 'pointer',
                '&:hover': { opacity: 1, color: '#60a5fa' }
              }}>
                Política de Cookies
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}