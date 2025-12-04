"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../src/contexts/AuthContext';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  Alert,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  Pagination,
  Grid,
  IconButton,
  Tooltip,
} from '@mui/material';
import { ArrowBack, Sort, FilterList } from '@mui/icons-material';
import { Header } from '../../src/components';

// Tipos de noticias con sus colores - expandido para nuevos tipos
const newsTypeColors = {
  'Check-in': { color: '#f59e0b', bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' },
  'Recordatorio': { color: '#dc2626', bg: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' },
  'Confirmación': { color: '#16a34a', bg: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)' },
  'Oferta': { color: '#7c3aed', bg: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)' },
  'Información': { color: '#0ea5e9', bg: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)' },
  'Urgente': { color: '#dc2626', bg: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' },
  'Reserva': { color: '#f97316', bg: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' },
  // Backwards compatibility
  'Oferta Especial': { color: '#7c3aed', bg: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)' },
  'Promoción': { color: '#0ea5e9', bg: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)' }
};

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
  priority: number;
  flightDate?: string;
  flightTime?: string;
}

export default function NewsPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAuth();
  
  const [news, setNews] = useState<NewsItem[]>([]);
  const [filteredNews, setFilteredNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Noticias de demostración expandidas
  const demoNewsExpanded: NewsItem[] = [
    {
      id: 1,
      type: "Oferta Especial",
      date: "15 de Noviembre, 2025",
      title: "¡Oferta Exclusiva a París!",
      priority: 1,
      description: "Descubre la ciudad del amor con un 30% de descuento. Vuelos directos desde Bogotá con conexiones cómodas.",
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
      type: "Check-in",
      date: "14 de Noviembre, 2025",
      title: "Check-in Disponible",
      priority: 2,
      description: "Tu vuelo a Medellín está listo para check-in. Hazlo ahora y evita las colas en el aeropuerto.",
      location: "Bogotá → Medellín",
      flightCode: "VV-2547",
      color: "#f59e0b",
      bgColor: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
      imageStyle: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
      icon: "🎫"
    },
    {
      id: 3,
      type: "Confirmación",
      date: "13 de Noviembre, 2025",
      title: "Vuelo Confirmado a Cartagena",
      priority: 1,
      description: "Tu reserva ha sido confirmada exitosamente. Revisa todos los detalles de tu viaje.",
      location: "Bogotá → Cartagena",
      flightCode: "VV-1832",
      color: "#16a34a",
      bgColor: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
      imageStyle: "linear-gradient(135deg, #16a34a 0%, #15803d 100%)",
      icon: "✅"
    },
    {
      id: 4,
      type: "Promoción",
      date: "12 de Noviembre, 2025",
      title: "Promoción Londres",
      priority: 2,
      description: "Descubre Londres con tarifas especiales. Incluye equipaje gratuito y selección de asiento.",
      location: "Bogotá → Londres",
      flightCode: "VV-8945",
      color: "#0ea5e9",
      bgColor: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
      imageStyle: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
      icon: "🎭"
    },
    {
      id: 5,
      type: "Recordatorio",
      date: "11 de Noviembre, 2025",
      title: "Recordatorio de Vuelo",
      priority: 1,
      description: "No olvides tu vuelo mañana a las 8:00 AM. Te recomendamos llegar 2 horas antes.",
      location: "Medellín → Bogotá",
      flightCode: "VV-3421",
      color: "#dc2626",
      bgColor: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
      imageStyle: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
      icon: "⚠️"
    },
    {
      id: 6,
      type: "Oferta Especial",
      date: "10 de Noviembre, 2025",
      title: "Miami te espera",
      priority: 2,
      description: "Vuelos directos a Miami con 25% de descuento. Válido para viajes hasta diciembre.",
      location: "Bogotá → Miami",
      flightCode: "$850,000",
      color: "#7c3aed",
      bgColor: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
      imageStyle: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
      icon: "🌴",
      discount: "25% OFF"
    }
  ];
  const [isSubscribed, setIsSubscribed] = useState(false);
  
  // Filtros y ordenamiento
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [filterType, setFilterType] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  
  // Redirección si no está autenticado
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  // Cargar noticias
  useEffect(() => {
    console.log('📰 NewsPage: Inicializando página de noticias...');
    fetchAllNews();
  }, [isAuthenticated, user, sortBy, sortOrder]);

  // Aplicar filtros
  useEffect(() => {
    let filtered = [...news];
    
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.type === filterType);
    }
    
    setFilteredNews(filtered);
    setCurrentPage(1); // Reset página al cambiar filtros
  }, [news, filterType]);

  const fetchAllNews = async () => {
    if (!isAuthenticated || !user?.idcliente) {
      console.log('📰 NewsPage: Usuario no autenticado, mostrando noticias de demostración');
      setNews(demoNewsExpanded);
      setIsSubscribed(true);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      console.log(`📰 NewsPage: Cargando noticias reales para cliente ${user.idcliente}...`);
      
      // Primero, obtener noticias de vuelos recientes (públicas para todos)
      let vuelosRecientes: NewsItem[] = [];
      try {
        const apiUrl = 'https://vuelavuela-project.onrender.com/api';
        console.log('🌐 News page vuelos recientes API URL:', apiUrl);
        const vuelosResponse = await fetch(`${apiUrl}/vuelos/recent?limit=3`);
        if (vuelosResponse.ok) {
          const vuelosData = await vuelosResponse.json();
          if (vuelosData.success && vuelosData.data) {
            vuelosRecientes = vuelosData.data.map((vuelo: any) => ({
              id: vuelo.id,
              type: vuelo.type,
              date: vuelo.date,
              title: vuelo.title,
              description: vuelo.description,
              location: vuelo.location,
              flightCode: vuelo.flightCode,
              color: vuelo.color,
              bgColor: vuelo.bgColor,
              imageStyle: vuelo.imageStyle,
              icon: vuelo.icon,
              priority: vuelo.priority,
              flightDate: vuelo.flightDate,
              flightTime: vuelo.flightTime,
              priceButton: vuelo.priceButton
            }));
            console.log(`✈️ NewsPage: ${vuelosRecientes.length} vuelos recientes obtenidos`);
          }
        }
      } catch (vuelosError) {
        console.error('⚠️ Error obteniendo vuelos recientes:', vuelosError);
      }
      
      // Intentar usar endpoint público para noticias personalizadas del usuario
      const apiUrl = 'https://vuelavuela-project.onrender.com/api';
      const response = await fetch(
        `${apiUrl}/notifications/subscription-status/${user.idcliente}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      const data = await response.json();
      console.log('📰 NewsPage: Respuesta del servidor:', data);
      
      if (!response.ok) {
        throw new Error(`Error del servidor: ${response.status}`);
      }

      if (data.success && data.subscribed) {
        // Usuario está suscrito, combinar noticias de vuelos con noticias personalizadas
        const realNews = data.data || [];
        console.log(`📰 NewsPage: Recibidas ${realNews.length} noticias reales del servidor`);
        
        // Combinar vuelos recientes con noticias personales
        const allNews = [...vuelosRecientes, ...realNews];
        
        if (allNews.length > 0) {
          setNews(allNews);
          setIsSubscribed(true);
          console.log(`✅ NewsPage: Mostrando ${allNews.length} noticias (${vuelosRecientes.length} vuelos + ${realNews.length} personales)`);
        } else {
          // No hay noticias reales, mostrar mensaje personalizado
          console.log('📰 NewsPage: No hay noticias reales disponibles');
          setNews(vuelosRecientes.length > 0 ? vuelosRecientes : []);
          setIsSubscribed(true);
        }
      } else {
        // Usuario no está suscrito, pero aún mostrar vuelos recientes
        console.log('📰 NewsPage: Usuario no está suscrito a notificaciones');
        setIsSubscribed(false);
        // Mostrar solo vuelos recientes si los hay
        if (vuelosRecientes.length > 0) {
          setNews(vuelosRecientes);
          console.log(`ℹ️ NewsPage: Mostrando ${vuelosRecientes.length} vuelos recientes (sin suscripción)`);
        } else {
          setNews([]);
        }
      }
    } catch (err: any) {
      console.error('❌ NewsPage: Error cargando noticias reales:', err);
      setError('No se pudieron cargar las noticias. Por favor, intenta de nuevo más tarde.');
      
      // Fallback: mostrar noticias de demostración solo si hay un error de red
      const message = err && typeof err === 'object' && 'message' in err ? String((err as any).message) : String(err);
      if (message.toLowerCase().includes('fetch') || message.toLowerCase().includes('network')) {
        console.log('📰 NewsPage: Error de conexión, mostrando noticias de demostración como fallback');
        setNews(demoNewsExpanded);
        setIsSubscribed(true);
      } else {
        setNews([]);
        setIsSubscribed(false);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSortChange = (newSortBy: string) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('desc');
    }
  };

  const handleSubscribe = async () => {
    if (!isAuthenticated || !user?.idcliente) {
      console.log('📰 NewsPage: Usuario no autenticado para suscripción');
      return;
    }

    try {
      setIsLoading(true);
      console.log(`📰 NewsPage: Suscribiendo usuario ${user.idcliente} a notificaciones...`);
      
      const apiUrl = 'https://vuelavuela-project.onrender.com/api';
      const response = await fetch(
        `${apiUrl}/notifications/subscribe-public/${user.idcliente}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      const data = await response.json();
      console.log('📰 NewsPage: Respuesta de suscripción:', data);
      
      if (response.ok && data.success) {
        console.log('✅ NewsPage: Usuario suscrito exitosamente');
        setIsSubscribed(true);
        // Recargar noticias después de suscribirse
        await fetchAllNews();
      } else {
        console.error('❌ NewsPage: Error en la respuesta de suscripción:', data);
        setError('Error al suscribirse a las notificaciones. Por favor, intenta de nuevo.');
      }
    } catch (error) {
      console.error('❌ NewsPage: Error de conexión durante suscripción:', error);
      setError('Error de conexión al suscribirse. Verifica tu conexión a internet.');
    } finally {
      setIsLoading(false);
    }
  };

  const getUniqueTypes = () => {
    const types = new Set(news.map(item => item.type));
    return Array.from(types);
  };

  // Calcular paginación
  const totalPages = Math.ceil(filteredNews.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentNews = filteredNews.slice(startIndex, startIndex + itemsPerPage);

  if (loading || isLoading) {
    return (
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
      }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'
    }}>
      <Header showCartButton={false} />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header con botón de regreso */}
        <Box sx={{ mb: 4 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => router.push('/')}
            sx={{
              mb: 3,
              color: '#6b7280',
              '&:hover': {
                backgroundColor: 'rgba(59, 130, 246, 0.04)',
                color: '#0ea5e9'
              }
            }}
          >
            Volver al inicio
          </Button>
          
          <Typography variant="h3" sx={{ 
            fontWeight: 'bold', 
            color: '#1f2937',
            mb: 2
          }}>
            Centro de Noticias
          </Typography>
          
          <Typography variant="subtitle1" sx={{ 
            color: '#6b7280',
            fontSize: '1.1rem'
          }}>
            Todas tus notificaciones, ofertas y actualizaciones de vuelos en un solo lugar
          </Typography>
          
          <Typography variant="body2" sx={{ 
            color: '#9ca3af',
            fontSize: '0.9rem',
            mt: 1,
            fontStyle: 'italic'
          }}>
            🔔 Las noticias se crean automáticamente cuando compras vuelos, haces reservas y cuando se acerca tu check-in
          </Typography>
        </Box>

        {/* Verificar suscripción */}
        {!isSubscribed ? (
          <Card sx={{ 
            textAlign: 'center',
            p: 6,
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            border: '2px dashed #cbd5e1'
          }}>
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
              ¡Activa las Noticias Automáticas!
            </Typography>
            <Typography variant="body1" sx={{ color: '#64748b', mb: 3, maxWidth: 500, mx: 'auto' }}>
              Suscríbete para recibir noticias automáticas cuando compres vuelos, hagas reservas, y recordatorios de check-in 24 horas antes de tu vuelo.
            </Typography>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              flexWrap: 'wrap', 
              gap: 2, 
              mb: 3,
              maxWidth: 600,
              mx: 'auto'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#059669' }}>
                <span>✈️</span>
                <Typography variant="caption">Confirmación de compras</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#f97316' }}>
                <span>📅</span>
                <Typography variant="caption">Recordatorio de reservas</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#f59e0b' }}>
                <span>🎫</span>
                <Typography variant="caption">Check-in disponible</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#dc2626' }}>
                <span>⚠️</span>
                <Typography variant="caption">Recordatorios urgentes</Typography>
              </Box>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                onClick={handleSubscribe}
                sx={{
                  backgroundColor: '#0ea5e9',
                  fontWeight: 'bold',
                  py: 1.5,
                  px: 4,
                  '&:hover': { 
                    backgroundColor: '#0284c7',
                    transform: 'translateY(-2px)'
                  },
                  transition: 'all 0.3s ease'
                }}
                startIcon={<Typography>🔓</Typography>}
              >
                Suscribirse Ahora
              </Button>
              
              <Button
                variant="outlined"
                onClick={() => router.push('/')}
                sx={{
                  borderColor: '#0ea5e9',
                  color: '#0ea5e9',
                  '&:hover': { 
                    backgroundColor: 'rgba(14, 165, 233, 0.04)',
                    borderColor: '#0284c7'
                  }
                }}
              >
                Ir a página principal
              </Button>
            </Box>
          </Card>
        ) : (
          <>
            {/* Controles de filtro y ordenamiento */}
            <Card sx={{ p: 3, mb: 4 }}>
              <Grid container spacing={3} alignItems="center">
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Filtrar por tipo</InputLabel>
                    <Select
                      value={filterType}
                      label="Filtrar por tipo"
                      onChange={(e) => setFilterType(e.target.value)}
                    >
                      <MenuItem value="all">Todos los tipos</MenuItem>
                      {getUniqueTypes().map((type) => (
                        <MenuItem key={type} value={type}>
                          {type}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title={`Ordenar por fecha ${sortOrder === 'desc' ? 'ascendente' : 'descendente'}`}>
                      <Button
                        variant={sortBy === 'date' ? 'contained' : 'outlined'}
                        size="small"
                        onClick={() => handleSortChange('date')}
                        startIcon={<Sort />}
                      >
                        Fecha {sortBy === 'date' && (sortOrder === 'desc' ? '↓' : '↑')}
                      </Button>
                    </Tooltip>
                    
                    <Tooltip title={`Ordenar por tipo ${sortOrder === 'desc' ? 'ascendente' : 'descendente'}`}>
                      <Button
                        variant={sortBy === 'type' ? 'contained' : 'outlined'}
                        size="small"
                        onClick={() => handleSortChange('type')}
                        startIcon={<FilterList />}
                      >
                        Tipo {sortBy === 'type' && (sortOrder === 'desc' ? '↓' : '↑')}
                      </Button>
                    </Tooltip>
                  </Box>
                </Grid>
                
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="body2" sx={{ color: '#6b7280', textAlign: 'right' }}>
                    Mostrando {currentNews.length} de {filteredNews.length} noticias
                  </Typography>
                </Grid>
              </Grid>
            </Card>

            {/* Lista de noticias */}
            {error ? (
              <Alert severity="error" sx={{ mb: 4 }}>
                {error}
              </Alert>
            ) : currentNews.length === 0 ? (
              <Card sx={{ textAlign: 'center', p: 6 }}>
                <Box
                  sx={{
                    backgroundColor: '#e2e8f0',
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
                  <Typography sx={{ fontSize: '36px' }}>
                    {filterType !== 'all' ? '🔍' : '📰'}
                  </Typography>
                </Box>

                <Typography variant="h6" sx={{ color: '#6b7280', mb: 2 }}>
                  {filterType !== 'all' ? 'No hay noticias del tipo seleccionado' : 'No hay noticias disponibles'}
                </Typography>
                
                <Typography variant="body2" sx={{ color: '#9ca3af', mb: 4 }}>
                  {filterType !== 'all' 
                    ? 'Intenta cambiar el filtro para ver otras noticias'
                    : 'Las noticias se crean automáticamente cuando compras vuelos, haces reservas, o cuando se acerca la fecha de check-in (24 horas antes)'
                  }
                </Typography>

                {filterType === 'all' && (
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Button
                      variant="outlined"
                      onClick={() => router.push('/search')}
                      sx={{
                        borderColor: '#0ea5e9',
                        color: '#0ea5e9',
                        '&:hover': { 
                          backgroundColor: 'rgba(14, 165, 233, 0.04)',
                          borderColor: '#0284c7'
                        }
                      }}
                    >
                      Buscar Vuelos
                    </Button>
                    
                    <Button
                      variant="outlined"
                      onClick={() => router.push('/')}
                      sx={{
                        borderColor: '#6b7280',
                        color: '#6b7280',
                        '&:hover': { 
                          backgroundColor: 'rgba(107, 114, 128, 0.04)'
                        }
                      }}
                    >
                      Ir al Inicio
                    </Button>
                  </Box>
                )}
              </Card>
            ) : (
              <Grid container spacing={3}>
                {currentNews.map((newsItem) => (
                  <Grid size={{ xs: 12, md: 6 }} key={newsItem.id}>
                    <Card sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      borderRadius: 3,
                      overflow: 'hidden',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                      }
                    }}>
                      {/* Header de la tarjeta */}
                      <Box sx={{
                        background: newsTypeColors[newsItem.type as keyof typeof newsTypeColors]?.bg || newsItem.bgColor,
                        p: 2,
                        color: 'white',
                        position: 'relative'
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Chip
                            label={newsItem.type}
                            size="small"
                            sx={{
                              backgroundColor: 'rgba(255, 255, 255, 0.2)',
                              color: 'white',
                              fontWeight: 'bold'
                            }}
                          />
                          <Typography variant="caption" sx={{ opacity: 0.9 }}>
                            {newsItem.date}
                          </Typography>
                        </Box>
                        
                        <Typography variant="h6" sx={{ 
                          fontWeight: 'bold', 
                          mt: 1, 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: 1 
                        }}>
                          <span style={{ fontSize: '24px' }}>{newsItem.icon}</span>
                          {newsItem.title}
                        </Typography>
                      </Box>
                      
                      {/* Contenido de la tarjeta */}
                      <CardContent sx={{ flexGrow: 1, p: 3 }}>
                        <Typography variant="body1" sx={{ 
                          color: '#4b5563', 
                          mb: 2, 
                          lineHeight: 1.6 
                        }}>
                          {newsItem.description}
                        </Typography>
                        
                        <Box sx={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          gap: 1,
                          mt: 2 
                        }}>
                          <Typography variant="body2" sx={{ 
                            color: '#6b7280',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5
                          }}>
                            <span>✈️</span> {newsItem.location}
                          </Typography>
                          
                          <Typography variant="body2" sx={{ 
                            color: '#6b7280',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5
                          }}>
                            <span>🎫</span> Vuelo: {newsItem.flightCode}
                          </Typography>
                          
                          {newsItem.flightDate && newsItem.flightTime && (
                            <Typography variant="body2" sx={{ 
                              color: '#6b7280',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5
                            }}>
                              <span>📅</span> 
                              {new Date(newsItem.flightDate).toLocaleDateString('es-CO', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric'
                              })} a las {newsItem.flightTime}
                            </Typography>
                          )}

                          {/* Mostrar información adicional para diferentes tipos de notificaciones */}
                          {newsItem.type === 'Check-in' && (newsItem as any).horasRestantes && (
                            <Typography variant="body2" sx={{ 
                              color: '#f59e0b',
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5
                            }}>
                              <span>⏰</span> Faltan {(newsItem as any).horasRestantes} horas para el vuelo
                            </Typography>
                          )}

                          {newsItem.type === 'Confirmación' && (newsItem as any).diasDesdeCompra !== undefined && (
                            <Typography variant="body2" sx={{ 
                              color: '#16a34a',
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5
                            }}>
                              <span>🕒</span> Comprado hace {(newsItem as any).diasDesdeCompra === 0 ? 'hoy' : `${(newsItem as any).diasDesdeCompra} días`}
                            </Typography>
                          )}

                          {(newsItem.type === 'Recordatorio' || newsItem.type === 'Urgente') && (newsItem as any).horasRestantes && (
                            <Typography variant="body2" sx={{ 
                              color: '#dc2626',
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5
                            }}>
                              <span>🚨</span> ¡Faltan {(newsItem as any).horasRestantes} horas!
                            </Typography>
                          )}

                          {newsItem.type === 'Reserva' && (newsItem as any).horasHastaVencimiento && (
                            <Typography variant="body2" sx={{ 
                              color: '#f97316',
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5
                            }}>
                              <span>⏰</span> Vence en {(newsItem as any).horasHastaVencimiento} horas
                            </Typography>
                          )}
                        </Box>
                        
                        {/* Botones de acción para diferentes tipos de notificaciones */}
                        <Box sx={{ mt: 3 }}>
                          {newsItem.type === 'Check-in' && (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button
                                variant="contained"
                                size="small"
                                sx={{
                                  backgroundColor: newsItem.color,
                                  '&:hover': {
                                    backgroundColor: newsItem.color,
                                    filter: 'brightness(0.9)'
                                  }
                                }}
                                startIcon={<span>🎫</span>}
                              >
                                Hacer Check-in
                              </Button>
                              <Button
                                variant="outlined"
                                size="small"
                                sx={{ borderColor: newsItem.color, color: newsItem.color }}
                              >
                                Ver Vuelo
                              </Button>
                            </Box>
                          )}

                          {newsItem.type === 'Confirmación' && (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button
                                variant="contained"
                                size="small"
                                sx={{
                                  backgroundColor: newsItem.color,
                                  '&:hover': {
                                    backgroundColor: newsItem.color,
                                    filter: 'brightness(0.9)'
                                  }
                                }}
                                startIcon={<span>📋</span>}
                              >
                                Ver Detalles
                              </Button>
                              <Button
                                variant="outlined"
                                size="small"
                                sx={{ borderColor: newsItem.color, color: newsItem.color }}
                              >
                                Descargar Ticket
                              </Button>
                            </Box>
                          )}

                          {(newsItem.type === 'Recordatorio' || newsItem.type === 'Urgente') && (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button
                                variant="contained"
                                size="small"
                                sx={{
                                  backgroundColor: newsItem.color,
                                  '&:hover': {
                                    backgroundColor: newsItem.color,
                                    filter: 'brightness(0.9)'
                                  }
                                }}
                                startIcon={<span>🚗</span>}
                              >
                                Cómo Llegar
                              </Button>
                              <Button
                                variant="outlined"
                                size="small"
                                sx={{ borderColor: newsItem.color, color: newsItem.color }}
                              >
                                Ver Vuelo
                              </Button>
                            </Box>
                          )}

                          {newsItem.type === 'Reserva' && (
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Button
                                variant="contained"
                                size="small"
                                sx={{
                                  backgroundColor: newsItem.color,
                                  '&:hover': {
                                    backgroundColor: newsItem.color,
                                    filter: 'brightness(0.9)'
                                  }
                                }}
                                startIcon={<span>💳</span>}
                              >
                                Completar Pago
                              </Button>
                            </Box>
                          )}

                          {(newsItem.type === 'Oferta' || newsItem.type === 'Oferta Especial') && (
                            <Box sx={{ 
                              display: 'flex', 
                              alignItems: 'center', 
                              justifyContent: 'space-between' 
                            }}>
                              {newsItem.discount && (
                                <Chip
                                  label={newsItem.discount}
                                  sx={{
                                    backgroundColor: '#fef3c7',
                                    color: '#92400e',
                                    fontWeight: 'bold'
                                  }}
                                />
                              )}
                              <Button
                                variant="contained"
                                size="small"
                                sx={{
                                  backgroundColor: newsItem.color,
                                  '&:hover': {
                                    backgroundColor: newsItem.color,
                                    filter: 'brightness(0.9)'
                                  }
                                }}
                                startIcon={<span>💰</span>}
                              >
                                {newsItem.priceButton || 'Ver Oferta'}
                              </Button>
                            </Box>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}

            {/* Paginación */}
            {totalPages > 1 && (
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                mt: 4 
              }}>
                <Pagination
                  count={totalPages}
                  page={currentPage}
                  onChange={(_, page) => setCurrentPage(page)}
                  color="primary"
                  size="large"
                />
              </Box>
            )}
          </>
        )}
      </Container>
    </Box>
  );
}