"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import { styled } from "@mui/material/styles";
import { VuelaVuelaLogoFooter, VuelaVuelaLogoHeader, Icon, Header, UserWelcomeSection, FlightSearchForm } from "../src/components";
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

// Componente de Sección de Noticias
const NewsSection = () => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Datos de noticias de ejemplo
  const newsData = [
    {
      id: 1,
      type: "Actualización",
      date: "22 de octubre",
      title: "Cambio de Puerta - Vuelo VV-2847",
      description: "Tu vuelo a Barcelona ha cambiado de puerta. Nueva puerta: B12",
      location: "Barcelona, España",
      flightCode: "VV-2847",
      color: "#1976d2",
      bgColor: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
      imageStyle: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
      icon: "✈️"
    },
    {
      id: 2,
      type: "Aviso",
      date: "22 de octubre", 
      title: "Check-in Disponible",
      description: "Ya puedes hacer check-in para tu vuelo a Roma del 28 de octubre",
      location: "Roma, Italia",
      flightCode: "VV-1523",
      color: "#f57c00",
      bgColor: "linear-gradient(135deg, #f57c00 0%, #ef6c00 100%)",
      imageStyle: "linear-gradient(135deg, #f57c00 0%, #ef6c00 100%)",
      icon: "🎫"
    },
    {
      id: 3,
      type: "Oferta",
      date: "26 de octubre",
      title: "Nueva York en Temporada Baja",
      description: "Vuela a la Gran Manzana con precios irresistibles",
      location: "Nueva York, USA",
      flightCode: "$599",
      color: "#16a34a",
      bgColor: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
      imageStyle: "linear-gradient(135deg, #0f5a3c 0%, #16a34a 100%), url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><rect width=\"100\" height=\"100\" fill=\"%2316a34a\"/><circle cx=\"20\" cy=\"20\" r=\"2\" fill=\"%2322c55e\" opacity=\"0.3\"/><circle cx=\"80\" cy=\"30\" r=\"3\" fill=\"%2322c55e\" opacity=\"0.2\"/><circle cx=\"60\" cy=\"70\" r=\"2\" fill=\"%2322c55e\" opacity=\"0.4\"/><rect x=\"10\" y=\"40\" width=\"15\" height=\"30\" fill=\"%2322c55e\" opacity=\"0.2\"/><rect x=\"30\" y=\"30\" width=\"8\" height=\"40\" fill=\"%2322c55e\" opacity=\"0.3\"/><rect x=\"45\" y=\"35\" width=\"12\" height=\"35\" fill=\"%2322c55e\" opacity=\"0.2\"/><rect x=\"70\" y=\"25\" width=\"10\" height=\"45\" fill=\"%2322c55e\" opacity=\"0.3\"/></svg>')",
      icon: "�️",
      discount: "35% OFF",
      priceButton: "Ver Oferta"
    },
    {
      id: 4,
      type: "Información",
      date: "23 de octubre",
      title: "Nuevas Rutas Disponibles",
      description: "Ahora volamos a 5 nuevos destinos en Europa. Descubre nuevas aventuras.",
      location: "Europa",
      flightCode: "Múltiples destinos",
      color: "#7c3aed",
      bgColor: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
      imageStyle: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
      icon: "🌍"
    }
  ];

  const handleUnlockNews = () => {
    setShowSubscriptionModal(true);
  };

  const handleSubscribe = () => {
    setIsUnlocked(true);
    setShowSubscriptionModal(false);
    // Aquí podrías agregar lógica para guardar la preferencia del usuario
    localStorage.setItem('newsUnlocked', 'true');
  };

  const handleCloseModal = () => {
    setShowSubscriptionModal(false);
  };

  // Verificar si las noticias ya están desbloqueadas
  useEffect(() => {
    const newsUnlocked = localStorage.getItem('newsUnlocked');
    if (newsUnlocked === 'true') {
      setIsUnlocked(true);
    }
  }, []);

  // Auto-play del carrusel
  useEffect(() => {
    if (!isUnlocked) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % newsData.length);
    }, 4000); // Cambia cada 4 segundos

    return () => clearInterval(interval);
  }, [isUnlocked, newsData.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % newsData.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + newsData.length) % newsData.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 6, position: 'relative', zIndex: 1 }}>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 3 }}>
          <Box
            sx={{
              backgroundColor: '#0ea5e9',
              borderRadius: '50%',
              width: 50,
              height: 50,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mr: 3,
              boxShadow: '0 8px 24px rgba(14, 165, 233, 0.3)'
            }}
          >
            <Typography sx={{ color: 'white', fontSize: '24px' }}>🔔</Typography>
          </Box>
          <Typography variant="h4" sx={{ 
            fontWeight: 'bold', 
            color: '#1f2937',
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: -8,
              left: 0,
              width: '100%',
              height: 3,
              background: 'linear-gradient(90deg, #0ea5e9, #3b82f6)',
              borderRadius: 2
            }
          }}>
            Noticias y Ofertas
          </Typography>
        </Box>
        <Typography variant="subtitle1" sx={{ 
          color: '#6b7280',
          fontSize: '1.1rem',
          maxWidth: '600px',
          mx: 'auto'
        }}>
          Mantente Informado sobre las últimas novedades, promociones exclusivas y actualizaciones importantes
        </Typography>
      </Box>

      {!isUnlocked ? (
        // Sección Bloqueada
        <Card
          sx={{
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            border: '2px dashed #cbd5e1',
            textAlign: 'center',
            py: 6,
            px: 4,
            borderRadius: 3,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: -50,
              left: -50,
              width: 100,
              height: 100,
              background: 'rgba(14, 165, 233, 0.1)',
              borderRadius: '50%',
              zIndex: 0
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: -30,
              right: -30,
              width: 80,
              height: 80,
              background: 'rgba(14, 165, 233, 0.08)',
              borderRadius: '50%',
              zIndex: 0
            }}
          />
          
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Box
              sx={{
                backgroundColor: '#0ea5e9',
                borderRadius: '50%',
                width: 80,
                height: 80,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
                boxShadow: '0 8px 24px rgba(14, 165, 233, 0.3)'
              }}
            >
              <Typography sx={{ color: 'white', fontSize: '36px' }}>🔔</Typography>
            </Box>
            
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1e293b', mb: 2 }}>
              Sección de Noticias Bloqueada
            </Typography>
            
            <Typography variant="body1" sx={{ color: '#64748b', mb: 4, maxWidth: 400, mx: 'auto' }}>
              Suscríbete a nuestras notificaciones para acceder a ofertas exclusivas, 
              actualizaciones de vuelos y mucho más.
            </Typography>
            
            <Button
              variant="contained"
              size="large"
              onClick={handleUnlockNews}
              sx={{
                backgroundColor: '#0ea5e9',
                color: 'white',
                fontWeight: 'bold',
                py: 1.5,
                px: 4,
                borderRadius: 2,
                fontSize: '16px',
                textTransform: 'none',
                boxShadow: '0 4px 14px rgba(14, 165, 233, 0.4)',
                '&:hover': {
                  backgroundColor: '#0284c7',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 6px 20px rgba(14, 165, 233, 0.5)',
                },
                transition: 'all 0.3s ease'
              }}
              startIcon={<Typography>🔓</Typography>}
            >
              Desbloquear Noticias
            </Button>
          </Box>
        </Card>
      ) : (
        // Carrusel de Noticias Desbloqueado
        <Box sx={{ position: 'relative', maxWidth: 800, mx: 'auto' }}>
          {/* Botón Anterior */}
          <Button
            onClick={prevSlide}
            sx={{
              position: 'absolute',
              left: -20,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 2,
              minWidth: 40,
              height: 40,
              borderRadius: '50%',
              backgroundColor: 'white',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
              color: '#64748b',
              '&:hover': {
                backgroundColor: '#f8fafc',
                color: '#0ea5e9',
              }
            }}
          >
            &#8249;
          </Button>

          {/* Contenedor del Carrusel */}
          <Box
            sx={{
              overflow: 'hidden',
              borderRadius: 3,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                transform: `translateX(-${currentSlide * 100}%)`,
                transition: 'transform 0.5s ease-in-out',
              }}
            >
              {newsData.map((news) => (
                <Box
                  key={news.id}
                  sx={{
                    minWidth: '100%',
                    display: 'flex',
                    backgroundColor: 'white',
                    height: 280,
                  }}
                >
                  {/* Lado Izquierdo - Imagen/Color */}
                  <Box
                    sx={{
                      width: '45%',
                      background: news.imageStyle,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    {/* Elementos decorativos */}
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -30,
                        right: -30,
                        width: 100,
                        height: 100,
                        background: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '50%'
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: -20,
                        left: -20,
                        width: 60,
                        height: 60,
                        background: 'rgba(255, 255, 255, 0.08)',
                        borderRadius: '50%'
                      }}
                    />
                    
                    {/* Descuento badge para ofertas */}
                    {news.discount && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 20,
                          left: 20,
                          backgroundColor: 'white',
                          color: news.color,
                          px: 2,
                          py: 0.5,
                          borderRadius: 2,
                          fontWeight: 'bold',
                          fontSize: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5
                        }}
                      >
                        <Typography component="span" sx={{ fontSize: '12px' }}>%</Typography>
                        {news.discount}
                      </Box>
                    )}
                    
                    {/* Ícono central */}
                    <Typography 
                      sx={{ 
                        fontSize: '64px', 
                        position: 'relative', 
                        zIndex: 1,
                        filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))'
                      }}
                    >
                      {news.icon}
                    </Typography>
                  </Box>

                  {/* Lado Derecho - Información */}
                  <Box
                    sx={{
                      width: '55%',
                      p: 3,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      position: 'relative'
                    }}
                  >
                    {/* Botón de cerrar */}
                    <Button
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        minWidth: 24,
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        color: '#9ca3af',
                        fontSize: '16px'
                      }}
                    >
                      ✕
                    </Button>

                    {/* Header con tipo y fecha */}
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Chip
                          label={news.type}
                          size="small"
                          sx={{
                            backgroundColor: news.color,
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '12px'
                          }}
                        />
                        <Typography variant="caption" sx={{ color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          📅 {news.date}
                        </Typography>
                      </Box>

                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1f2937', mb: 1, lineHeight: 1.3 }}>
                        {news.title}
                      </Typography>

                      <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, lineHeight: 1.4 }}>
                        {news.description}
                      </Typography>
                    </Box>

                    {/* Footer con ubicación y precio/vuelo */}
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                        <Typography variant="body2" sx={{ color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          ✈️ {news.location}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                        <Typography variant="body2" sx={{ color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          🎫 Vuelo: {news.flightCode}
                        </Typography>
                      </Box>

                      {/* Precio destacado para ofertas */}
                      {news.type === "Oferta" && (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Typography variant="h4" sx={{ color: '#0ea5e9', fontWeight: 'bold' }}>
                            {news.flightCode}
                          </Typography>
                          <Button
                            variant="contained"
                            size="small"
                            sx={{
                              backgroundColor: '#0ea5e9',
                              color: 'white',
                              fontWeight: 'bold',
                              textTransform: 'none',
                              borderRadius: 2,
                              px: 2,
                              '&:hover': {
                                backgroundColor: '#0284c7',
                              }
                            }}
                          >
                            {news.priceButton || "Ver Detalles"}
                          </Button>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Botón Siguiente */}
          <Button
            onClick={nextSlide}
            sx={{
              position: 'absolute',
              right: -20,
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 2,
              minWidth: 40,
              height: 40,
              borderRadius: '50%',
              backgroundColor: 'white',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
              color: '#64748b',
              '&:hover': {
                backgroundColor: '#f8fafc',
                color: '#0ea5e9',
              }
            }}
          >
            &#8250;
          </Button>

          {/* Indicadores de puntos */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: 1,
              mt: 3
            }}
          >
            {newsData.map((_, index) => (
              <Button
                key={index}
                onClick={() => goToSlide(index)}
                sx={{
                  minWidth: 12,
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: currentSlide === index ? '#0ea5e9' : '#cbd5e1',
                  '&:hover': {
                    backgroundColor: currentSlide === index ? '#0284c7' : '#94a3b8',
                  },
                  transition: 'all 0.3s ease'
                }}
              />
            ))}
          </Box>
        </Box>
      )}

      {/* Modal de Suscripción */}
      <Dialog
        open={showSubscriptionModal}
        onClose={handleCloseModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
            color: 'white'
          }
        }}
      >
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          <Box
            sx={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '50%',
              width: 80,
              height: 80,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3
            }}
          >
            <Typography sx={{ fontSize: '36px' }}>✈️</Typography>
          </Box>
          
          <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
            Suscríbirse a las Noticias
          </Typography>
          
          <Typography variant="h6" sx={{ color: '#a5b4fc', mb: 3 }}>
            RECIBE NOTIFICACIONES DIRECTAMENTE DE
          </Typography>
          
          <Typography variant="h4" sx={{ color: '#60a5fa', fontWeight: 'bold', mb: 3 }}>
            VUELA VUELA
          </Typography>
          
          <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)', mb: 4, maxWidth: 350, mx: 'auto' }}>
            Gana acceso al carrusel de noticias para ver las mejores ofertas de vuelos y las últimas publicaciones directamente en la página principal. No te pierdas las promociones exclusivas y encuentra tu próximo destino antes que nadie.
          </Typography>

          <Box
            sx={{
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 2,
              p: 2,
              mb: 3,
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}
          >
            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Box component="span" sx={{ mr: 1 }}>✉️</Box>
              Si deseas puedes recibir notificaciones también en tu correo
            </Typography>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleSubscribe}
            sx={{
              backgroundColor: '#f59e0b',
              color: 'white',
              fontWeight: 'bold',
              py: 1.5,
              borderRadius: 2,
              fontSize: '16px',
              textTransform: 'none',
              '&:hover': {
                backgroundColor: '#d97706',
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.3s ease'
            }}
          >
            Aceptar y Suscribirse
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

// Lista de ciudades se movió al componente FlightSearchForm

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

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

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

      {/* Search Section with distinct background */}
      <Box sx={{ 
        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 50%, #0369a1 100%)',
        py: 8,
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 1000 100\' fill=\'%23ffffff\' opacity=\'0.1\'%3E%3Cpath d=\'M0,20 Q250,0 500,20 T1000,20 L1000,100 L0,100 Z\'/%3E%3C/svg%3E") repeat-x',
          backgroundSize: '1000px 100px',
          pointerEvents: 'none',
        }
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
              Destinos Populares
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
              Descubre los lugares más visitados y encuentra tu próxima aventura
            </Typography>

            <Grid container spacing={3}>
              {popularDestinations.map((destination, index) => (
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
                      <Typography variant="body2" sx={{ color: '#6b7280', mb: 2 }}>
                        {destination.description}
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#0ea5e9', fontWeight: 'bold' }}>
                        Desde {destination.price}
                      </Typography>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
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
