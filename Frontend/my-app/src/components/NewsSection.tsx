"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  Chip,
  Dialog,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
} from "@mui/material";
import { useAuth } from "../contexts/AuthContext";

interface NewsItem {
  id: number;
  type: string;
  date: string;
  title: string;
  description: string;
  location: string;
  flightCode: string;
  color: string;
  bgColor: string;
  imageStyle: string;
  icon: string;
  discount?: string;
  priceButton?: string;
  priority?: number;
  flightDate?: string;
  flightTime?: string;
}

// Noticias de demostración para usuarios no suscritos
const demoNews: NewsItem[] = [
  {
    id: 1,
    type: "Oferta Especial",
    date: "15 de Noviembre, 2025",
    title: "¡Oferta Exclusiva a París!",
    description: "Descubre la ciudad del amor con un 30% de descuento. Vuelos directos desde Bogotá.",
    location: "Bogotá → París",
    flightCode: "$1,200,000",
    color: "#7c3aed",
    bgColor: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
    imageStyle: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
    icon: "💰",
    discount: "30% OFF",
    priceButton: "¡Reservar Ahora!"
  },
  {
    id: 2,
    type: "Destino Popular",
    date: "15 de Noviembre, 2025",
    title: "Medellín te espera",
    description: "Ciudad de la eterna primavera. Tarifas especiales disponibles para este fin de semana.",
    location: "Bogotá → Medellín",
    flightCode: "VV-2547",
    color: "#16a34a",
    bgColor: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
    imageStyle: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
    icon: "🌸",
  },
  {
    id: 3,
    type: "Promoción",
    date: "15 de Noviembre, 2025",
    title: "Cartagena Mágica",
    description: "Disfruta de las playas del Caribe colombiano. Promoción válida por tiempo limitado.",
    location: "Bogotá → Cartagena",
    flightCode: "VV-1832",
    color: "#f59e0b",
    bgColor: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    imageStyle: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    icon: "🏖️",
  },
  {
    id: 4,
    type: "Nuevo Destino",
    date: "15 de Noviembre, 2025",
    title: "Londres te llama",
    description: "Explora la historia y cultura británica. Conexiones cómodas desde Colombia.",
    location: "Bogotá → Londres",
    flightCode: "VV-8945",
    color: "#0ea5e9",
    bgColor: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
    imageStyle: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
    icon: "🎭",
  }
];

export const NewsSection = () => {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [newsData, setNewsData] = useState<NewsItem[]>([]);
  const [isLoadingNews, setIsLoadingNews] = useState(false);
  const [newsError, setNewsError] = useState<string | null>(null);

  // Tipos de noticias con sus colores - expandido para nuevos tipos
  const newsTypeColors = {
    'Check-in': { color: '#f59e0b', bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', icon: '🎫' },
    'Recordatorio': { color: '#dc2626', bg: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', icon: '⚠️' },
    'Confirmación': { color: '#16a34a', bg: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)', icon: '✅' },
    'Oferta': { color: '#7c3aed', bg: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)', icon: '💰' },
    'Información': { color: '#0ea5e9', bg: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)', icon: 'ℹ️' },
    'Urgente': { color: '#dc2626', bg: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', icon: '🚨' },
    'Reserva': { color: '#f97316', bg: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', icon: '📝' },
    // Backwards compatibility
    'Oferta Especial': { color: '#7c3aed', bg: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)', icon: '💰' },
    'Promoción': { color: '#0ea5e9', bg: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)', icon: '🎉' },
    'Destino Popular': { color: '#16a34a', bg: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)', icon: '🌸' },
    'Nuevo Destino': { color: '#0ea5e9', bg: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)', icon: '🎭' }
  };

  // Función para seleccionar 4 noticias aleatorias
  const selectRandomNews = (allNews: any[], maxItems = 4): NewsItem[] => {
    if (allNews.length <= maxItems) {
      return allNews.map(mapNewsItem);
    }
    
    // Crear una copia del array para no modificar el original
    const shuffled = [...allNews];
    
    // Algoritmo Fisher-Yates para mezclar el array
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    return shuffled.slice(0, maxItems).map(mapNewsItem);
  };

  // Función para mapear noticias del backend al formato del componente
  const mapNewsItem = (backendNews: any): NewsItem => {
    const typeInfo = newsTypeColors[backendNews.type as keyof typeof newsTypeColors] || 
                    newsTypeColors['Información'];
    
    return {
      id: backendNews.id,
      type: backendNews.type,
      date: backendNews.date,
      title: backendNews.title,
      description: backendNews.description,
      location: backendNews.location,
      flightCode: backendNews.flightCode,
      color: typeInfo.color,
      bgColor: typeInfo.bg,
      imageStyle: typeInfo.bg,
      icon: backendNews.icon || typeInfo.icon,
      discount: backendNews.discount,
      priceButton: backendNews.priceButton,
      priority: backendNews.priority || 2,
      flightDate: backendNews.flightDate,
      flightTime: backendNews.flightTime
    };
  };

  // Función para obtener noticias del backend
  const fetchMainPageNews = async () => {
    if (!isAuthenticated || !user?.idcliente) {
      console.log('🔔 NewsSection: Usuario no autenticado, mostrando noticias de demostración');
      
      // Mostrar noticias de demostración para usuarios no autenticados
      setNewsData(demoNews);
      setIsUnlocked(true);
      localStorage.setItem('newsUnlocked', 'demo');
      return;
    }

    try {
      setIsLoadingNews(true);
      setNewsError(null);
      
      console.log('🔔 NewsSection: Verificando suscripción para usuario:', user.idcliente);
      
      // Usar endpoint público para verificar suscripción
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' && window.location.hostname !== 'localhost' ? 'https://vuelavuela-project.onrender.com/api' : 'http://localhost:4000/api')}/notifications/subscription-status/${user.idcliente}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      console.log('🔔 NewsSection: Response status:', response.status);
      
      const data = await response.json();
      console.log('🔔 NewsSection: Response data:', data);
      
      if (!response.ok) {
        // Si hay error del backend, mostrar noticias de demostración
        console.log('🔔 NewsSection: Error del backend, mostrando noticias de demostración');
        setNewsData(demoNews);
        setIsUnlocked(true);
        localStorage.setItem('newsUnlocked', 'demo');
        return;
      }

      if (data.success && data.subscribed) {
        console.log('🔔 NewsSection: Usuario suscrito, cargando noticias reales:', data.data?.length || 0);
        
        if (data.data && data.data.length > 0) {
          // Seleccionar 4 noticias aleatorias de las noticias reales del usuario
          const randomNews = selectRandomNews(data.data, 4);
          console.log(`🔔 NewsSection: Seleccionadas ${randomNews.length} noticias aleatorias para el carrusel`);
          setNewsData(randomNews);
        } else {
          // Si no hay noticias reales, mostrar demo limitado
          console.log('🔔 NewsSection: No hay noticias reales, mostrando demo');
          setNewsData(demoNews);
        }
        setIsUnlocked(true);
        localStorage.setItem('newsUnlocked', 'true');
      } else {
        // Usuario no está suscrito
        console.log('🔔 NewsSection: Usuario no suscrito a notificaciones');
        setIsUnlocked(false);
        setNewsData([]);
        localStorage.setItem('newsUnlocked', 'false');
      }
    } catch (error) {
      console.error('❌ NewsSection: Error cargando noticias:', error);
      
      // En caso de error, mostrar noticias de demostración
      console.log('🔔 NewsSection: Fallback a noticias de demostración por error');
      setNewsData(demoNews);
      setIsUnlocked(true);
      localStorage.setItem('newsUnlocked', 'demo');
    } finally {
      setIsLoadingNews(false);
    }
  };

  const handleUnlockNews = () => {
    setShowSubscriptionModal(true);
  };

  const handleSubscribe = async () => {
    if (!isAuthenticated || !user?.idcliente) {
      console.log('🔔 NewsSection: Usuario no autenticado, mostrando noticias de demostración');
      setIsUnlocked(true);
      setShowSubscriptionModal(false);
      setNewsData(demoNews);
      localStorage.setItem('newsUnlocked', 'demo');
      return;
    }

    try {
      console.log('🔔 NewsSection: Suscribiendo usuario:', user.idcliente);
      
      // Usar endpoint público para suscripción
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' && window.location.hostname !== 'localhost' ? 'https://vuelavuela-project.onrender.com/api' : 'http://localhost:4000/api')}/notifications/subscribe-public/${user.idcliente}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      console.log('🔔 NewsSection: Subscription response status:', response.status);
      
      const data = await response.json();
      console.log('🔔 NewsSection: Subscription response data:', data);
      
      if (!response.ok) {
        // Si hay error, permitir ver las noticias de demo
        console.log('🔔 NewsSection: Error en suscripción, permitiendo acceso a demo');
        setIsUnlocked(true);
        setShowSubscriptionModal(false);
        setNewsData(demoNews);
        localStorage.setItem('newsUnlocked', 'demo');
        return;
      }

      if (data.success) {
        console.log('✅ NewsSection: Suscripción exitosa');
        setIsUnlocked(true);
        setShowSubscriptionModal(false);
        localStorage.setItem('newsUnlocked', 'true');
        // Cargar noticias después de suscribirse
        await fetchMainPageNews();
      }
    } catch (error) {
      console.error('❌ NewsSection: Error suscribiéndose:', error);
      
      // En caso de error, permitir acceso a las noticias de demostración
      console.log('🔔 NewsSection: Fallback a noticias de demostración');
      setIsUnlocked(true);
      setShowSubscriptionModal(false);
      setNewsData(demoNews);
      localStorage.setItem('newsUnlocked', 'demo');
    }
  };

  const handleCloseModal = () => {
    setShowSubscriptionModal(false);
  };

  // Verificar suscripción y cargar noticias
  useEffect(() => {
    console.log('🔔 NewsSection: Inicializando componente de noticias...');
    fetchMainPageNews();
  }, [isAuthenticated, user]);

  // Auto-play del carrusel
  useEffect(() => {
    if (!isUnlocked || newsData.length === 0) return;
    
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
              boxShadow: '0 8px 24px rgba(14, 165, 233, 0.3)',
              cursor: isUnlocked ? 'pointer' : 'default',
              transition: 'all 0.3s ease',
              '&:hover': isUnlocked ? {
                transform: 'scale(1.05)',
                boxShadow: '0 12px 32px rgba(14, 165, 233, 0.4)',
              } : {}
            }}
            onClick={isUnlocked ? () => router.push('/news') : undefined}
          >
            <Typography sx={{ color: 'white', fontSize: '24px' }}>🔔</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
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
            {isUnlocked && (
              <Button
                variant="text"
                size="small"
                onClick={() => router.push('/news')}
                sx={{
                  mt: 1,
                  color: '#0ea5e9',
                  fontSize: '0.875rem',
                  textTransform: 'none',
                  p: 0,
                  minWidth: 'auto',
                  '&:hover': {
                    backgroundColor: 'transparent',
                    color: '#0284c7',
                    textDecoration: 'underline'
                  }
                }}
              >
                Ver todas las noticias →
              </Button>
            )}
          </Box>
        </Box>
        <Typography variant="subtitle1" sx={{ 
          color: '#6b7280',
          fontSize: '1.1rem',
          maxWidth: '600px',
          mx: 'auto'
        }}>
          Mantente informado sobre las últimas novedades, promociones exclusivas y actualizaciones importantes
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
          {isLoadingNews && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={40} />
            </Box>
          )}
          
          {newsError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              Error cargando noticias: {newsError}
            </Alert>
          )}
          
          {!isLoadingNews && !newsError && newsData.length === 0 && (
            <Card sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" sx={{ color: '#6b7280', mb: 2 }}>
                No hay noticias disponibles
              </Typography>
              <Typography variant="body2" sx={{ color: '#9ca3af' }}>
                Las noticias aparecerán cuando tengas vuelos programados o haya ofertas disponibles
              </Typography>
            </Card>
          )}
          
          {!isLoadingNews && !newsError && newsData.length > 0 && (
            <>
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

                          {/* Información adicional para noticias reales */}
                          {news.flightDate && news.flightTime && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                              <Typography variant="body2" sx={{ color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                📅 {new Date(news.flightDate).toLocaleDateString('es-CO', {
                                  weekday: 'short',
                                  month: 'short', 
                                  day: 'numeric'
                                })} a las {news.flightTime}
                              </Typography>
                            </Box>
                          )}

                          {/* Información específica por tipo de notificación */}
                          {news.type === 'Check-in' && (news as any).horasRestantes && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                              <Typography variant="caption" sx={{ 
                                color: '#f59e0b', 
                                fontWeight: 'bold',
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 0.5,
                                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                                px: 1,
                                py: 0.5,
                                borderRadius: 1
                              }}>
                                ⏰ Faltan {(news as any).horasRestantes}h para el vuelo
                              </Typography>
                            </Box>
                          )}

                          {news.type === 'Confirmación' && (news as any).diasDesdeCompra !== undefined && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                              <Typography variant="caption" sx={{ 
                                color: '#16a34a', 
                                fontWeight: 'bold',
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 0.5,
                                backgroundColor: 'rgba(22, 163, 74, 0.1)',
                                px: 1,
                                py: 0.5,
                                borderRadius: 1
                              }}>
                                🕒 Comprado {(news as any).diasDesdeCompra === 0 ? 'hoy' : `hace ${(news as any).diasDesdeCompra} días`}
                              </Typography>
                            </Box>
                          )}

                          {(news.type === 'Recordatorio' || news.type === 'Urgente') && (news as any).horasRestantes && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                              <Typography variant="caption" sx={{ 
                                color: '#dc2626', 
                                fontWeight: 'bold',
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 0.5,
                                backgroundColor: 'rgba(220, 38, 38, 0.1)',
                                px: 1,
                                py: 0.5,
                                borderRadius: 1
                              }}>
                                🚨 ¡Faltan {(news as any).horasRestantes}h!
                              </Typography>
                            </Box>
                          )}

                          {news.type === 'Reserva' && (news as any).horasHastaVencimiento && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                              <Typography variant="caption" sx={{ 
                                color: '#f97316', 
                                fontWeight: 'bold',
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 0.5,
                                backgroundColor: 'rgba(249, 115, 22, 0.1)',
                                px: 1,
                                py: 0.5,
                                borderRadius: 1
                              }}>
                                ⏰ Vence en {(news as any).horasHastaVencimiento}h
                              </Typography>
                            </Box>
                          )}

                          {/* Precio destacado para ofertas */}
                          {(news.type === "Oferta" || news.type === "Oferta Especial") && (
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

                          {/* Botones de acción para otros tipos de noticias */}
                          {news.type === 'Check-in' && (
                            <Box sx={{ mt: 2 }}>
                              <Button
                                variant="contained"
                                size="small"
                                onClick={() => console.log('Redirigir a check-in')}
                                sx={{
                                  backgroundColor: '#f59e0b',
                                  color: 'white',
                                  fontWeight: 'bold',
                                  textTransform: 'none',
                                  fontSize: '12px',
                                  py: 0.5,
                                  px: 2,
                                  '&:hover': {
                                    backgroundColor: '#d97706',
                                  }
                                }}
                              >
                                Hacer Check-in
                              </Button>
                            </Box>
                          )}

                          {news.type === 'Confirmación' && (
                            <Box sx={{ mt: 2 }}>
                              <Button
                                variant="outlined"
                                size="small"
                                onClick={() => console.log('Ver detalles del vuelo')}
                                sx={{
                                  borderColor: '#16a34a',
                                  color: '#16a34a',
                                  fontWeight: 'bold',
                                  textTransform: 'none',
                                  fontSize: '12px',
                                  py: 0.5,
                                  px: 2,
                                  '&:hover': {
                                    backgroundColor: 'rgba(22, 163, 74, 0.04)',
                                    borderColor: '#15803d'
                                  }
                                }}
                              >
                                Ver Detalles
                              </Button>
                            </Box>
                          )}

                          {(news.type === 'Recordatorio' || news.type === 'Urgente') && (
                            <Box sx={{ mt: 2 }}>
                              <Button
                                variant="contained"
                                size="small"
                                onClick={() => console.log('Ver información de vuelo')}
                                sx={{
                                  backgroundColor: '#dc2626',
                                  color: 'white',
                                  fontWeight: 'bold',
                                  textTransform: 'none',
                                  fontSize: '12px',
                                  py: 0.5,
                                  px: 2,
                                  '&:hover': {
                                    backgroundColor: '#b91c1c',
                                  }
                                }}
                              >
                                Ver Info
                              </Button>
                            </Box>
                          )}

                          {news.type === 'Reserva' && (
                            <Box sx={{ mt: 2 }}>
                              <Button
                                variant="contained"
                                size="small"
                                onClick={() => console.log('Completar pago de reserva')}
                                sx={{
                                  backgroundColor: '#f97316',
                                  color: 'white',
                                  fontWeight: 'bold',
                                  textTransform: 'none',
                                  fontSize: '12px',
                                  py: 0.5,
                                  px: 2,
                                  '&:hover': {
                                    backgroundColor: '#ea580c',
                                  }
                                }}
                              >
                                Completar Pago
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
            </>
          )}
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

      {/* Botón de noticias siempre visible */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        mt: 4,
        mb: 2
      }}>
        <Button
          variant="contained"
          size="large"
          onClick={() => router.push('/news')}
          sx={{
            backgroundColor: '#0ea5e9',
            color: 'white',
            fontWeight: 'bold',
            py: 2,
            px: 6,
            borderRadius: 3,
            fontSize: '16px',
            textTransform: 'none',
            boxShadow: '0 8px 24px rgba(14, 165, 233, 0.3)',
            '&:hover': {
              backgroundColor: '#0284c7',
              transform: 'translateY(-2px)',
              boxShadow: '0 12px 32px rgba(14, 165, 233, 0.4)',
            },
            transition: 'all 0.3s ease'
          }}
          startIcon={<Typography sx={{ fontSize: '20px' }}>📰</Typography>}
        >
          Ver Todas las Noticias
        </Button>
      </Box>
    </Container>
  );
};