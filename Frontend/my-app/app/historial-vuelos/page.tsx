"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Button,
  TextField,
  InputAdornment,
  Chip,
  Grid,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Divider
} from "@mui/material";
import { Header } from "../../src/components";
import { useAuth } from "../../src/contexts/AuthContext";
import { TailwindStyles } from "../../src/styles/tailwind-components";

// Datos de ejemplo para vuelos
const vuelosData = [
  {
    id: 1,
    origen: "Pereira",
    destino: "Barcelona",
    clase: "Clase premium",
    fecha: "19 de diciembre de 2024",
    pasajeros: 1,
    precio: 580.00,
    estado: "proximo",
    fechaCompleta: "2024-12-19",
    imagen: "/api/placeholder/80/60"
  },
  {
    id: 2,
    origen: "Pereira",
    destino: "Madrid",
    clase: "Clase premium",
    fecha: "09 de noviembre de 2024",
    pasajeros: 1,
    precio: 520.00,
    estado: "proximo",
    fechaCompleta: "2024-11-09",
    imagen: "/api/placeholder/80/60"
  },
  {
    id: 3,
    origen: "Pereira",
    destino: "Lima",
    clase: "Clase estándar",
    fecha: "04 de septiembre de 2024",
    pasajeros: 1,
    precio: 90.00,
    estado: "completado",
    fechaCompleta: "2024-09-04",
    imagen: "/api/placeholder/80/60"
  },
  {
    id: 4,
    origen: "Pereira",
    destino: "Frankfurt",
    clase: "Clase estándar",
    fecha: "14 de agosto de 2024",
    pasajeros: 2,
    precio: 450.00,
    estado: "completado",
    fechaCompleta: "2024-08-14",
    imagen: "/api/placeholder/80/60"
  },
  {
    id: 5,
    origen: "Pereira",
    destino: "Bogotá",
    clase: "Clase estándar",
    fecha: "19 de julio de 2024",
    pasajeros: 1,
    precio: 65.00,
    estado: "completado",
    fechaCompleta: "2024-07-19",
    imagen: "/api/placeholder/80/60"
  },
  {
    id: 6,
    origen: "Bogotá",
    destino: "Cartagena",
    clase: "Clase estándar",
    fecha: "11 de junio de 2024",
    pasajeros: 1,
    precio: 75.00,
    estado: "completado",
    fechaCompleta: "2024-06-11",
    imagen: "/api/placeholder/80/60"
  },
  {
    id: 7,
    origen: "Pereira",
    destino: "Buenos Aires",
    clase: "Clase premium",
    fecha: "02 de mayo de 2024",
    pasajeros: 2,
    precio: 380.00,
    estado: "completado",
    fechaCompleta: "2024-05-02",
    imagen: "/api/placeholder/80/60"
  },
  {
    id: 8,
    origen: "Medellín",
    destino: "Ciudad de México",
    clase: "Clase estándar",
    fecha: "17 de marzo de 2024",
    pasajeros: 1,
    precio: 210.00,
    estado: "cancelado",
    fechaCompleta: "2024-03-17",
    imagen: "/api/placeholder/80/60"
  }
];

export default function HistorialVuelos() {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroOrden, setFiltroOrden] = useState("recientes");
  const [filtroClase, setFiltroClase] = useState("todos");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  // Calcular estadísticas
  const totalVuelos = vuelosData.length;
  const totalGastado = vuelosData.reduce((sum, vuelo) => sum + vuelo.precio, 0);
  const proximosVuelos = vuelosData.filter(vuelo => vuelo.estado === "proximo").length;

  // Filtrar vuelos
  const vuelosFiltrados = vuelosData
    .filter(vuelo => {
      const matchSearch = vuelo.destino.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vuelo.origen.toLowerCase().includes(searchTerm.toLowerCase());
      const matchClase = filtroClase === "todos" || 
                        (filtroClase === "premium" && vuelo.clase.includes("premium")) ||
                        (filtroClase === "estandar" && vuelo.clase.includes("estándar"));
      return matchSearch && matchClase;
    })
    .sort((a, b) => {
      if (filtroOrden === "recientes") {
        return new Date(b.fechaCompleta).getTime() - new Date(a.fechaCompleta).getTime();
      } else if (filtroOrden === "antiguos") {
        return new Date(a.fechaCompleta).getTime() - new Date(b.fechaCompleta).getTime();
      } else if (filtroOrden === "precio") {
        return b.precio - a.precio;
      }
      return 0;
    });

  // Verificar autenticación
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, loading, router]);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "proximo":
        return { bg: "#3b82f6", text: "white" };
      case "completado":
        return { bg: "#10b981", text: "white" };
      case "cancelado":
        return { bg: "#ef4444", text: "white" };
      default:
        return { bg: "#6b7280", text: "white" };
    }
  };

  const getEstadoTexto = (estado: string) => {
    switch (estado) {
      case "proximo":
        return "Próximo";
      case "completado":
        return "Completado";
      case "cancelado":
        return "Cancelado";
      default:
        return estado;
    }
  };

  if (loading) {
    return (
      <Box className={TailwindStyles.mainPageContainer}>
        <Header showCartButton={false} showReserveButton={false} />
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Typography>Cargando...</Typography>
        </Container>
      </Box>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Box className={TailwindStyles.mainPageContainer}>
      {/* Header */}
      <Header showCartButton={false} showReserveButton={false} />

      {/* Contenido Principal */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
          minHeight: '100vh',
          pt: 4,
          pb: 6
        }}
      >
        <Container maxWidth="lg">
          {/* Header con información del usuario */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 4,
              color: 'white'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '50%',
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Typography sx={{ fontSize: '32px' }}>✈️</Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                Historial de Vuelos
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                sx={{
                  bgcolor: '#f59e0b',
                  width: 48,
                  height: 48
                }}
              >
                {user?.nombre?.charAt(0) || 'U'}
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: '500' }}>
                {user?.nombre || 'Usuario'}
              </Typography>
            </Box>
          </Box>

          {/* Tarjetas de Estadísticas */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                sx={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: 3,
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box
                      sx={{
                        backgroundColor: '#3b82f6',
                        borderRadius: '50%',
                        width: 48,
                        height: 48,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Typography sx={{ color: 'white', fontSize: '20px' }}>✈️</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: '#6b7280' }}>
                        Total de vuelos
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1f2937' }}>
                        {totalVuelos}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                sx={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: 3,
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box
                      sx={{
                        backgroundColor: '#ef4444',
                        borderRadius: '50%',
                        width: 48,
                        height: 48,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Typography sx={{ color: 'white', fontSize: '20px' }}>$</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: '#6b7280' }}>
                        Total gastado
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1f2937' }}>
                        ${totalGastado}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                sx={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: 3,
                  border: '1px solid rgba(255, 255, 255, 0.2)'
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box
                      sx={{
                        backgroundColor: '#10b981',
                        borderRadius: '50%',
                        width: 48,
                        height: 48,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Typography sx={{ color: 'white', fontSize: '20px' }}>📅</Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: '#6b7280' }}>
                        Próximos vuelos
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1f2937' }}>
                        {proximosVuelos}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Contenedor Principal con Filtros y Lista */}
          <Card
            sx={{
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(10px)',
              borderRadius: 3,
              border: '1px solid rgba(255, 255, 255, 0.2)',
              overflow: 'hidden'
            }}
          >
            {/* Barra de Búsqueda y Filtros */}
            <Box sx={{ p: 3, borderBottom: '1px solid #e5e7eb' }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 2
                }}
              >
                <TextField
                  placeholder="Buscar por destino, origen o número de vuelo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  sx={{
                    flexGrow: 1,
                    maxWidth: 400,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: '#f9fafb'
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        🔍
                      </InputAdornment>
                    ),
                  }}
                />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography variant="body2" sx={{ color: '#6b7280', whiteSpace: 'nowrap' }}>
                    Ordenar por:
                  </Typography>

                  <Button
                    variant={filtroOrden === "recientes" ? "contained" : "outlined"}
                    size="small"
                    onClick={() => setFiltroOrden("recientes")}
                    sx={{
                      backgroundColor: filtroOrden === "recientes" ? '#1f2937' : 'transparent',
                      borderColor: '#1f2937',
                      color: filtroOrden === "recientes" ? 'white' : '#1f2937',
                      textTransform: 'none',
                      borderRadius: 2,
                      '&:hover': {
                        backgroundColor: filtroOrden === "recientes" ? '#374151' : '#f9fafb',
                      }
                    }}
                  >
                    Más recientes
                  </Button>

                  <Button
                    variant={filtroOrden === "antiguos" ? "contained" : "outlined"}
                    size="small"
                    onClick={() => setFiltroOrden("antiguos")}
                    sx={{
                      backgroundColor: filtroOrden === "antiguos" ? '#1f2937' : 'transparent',
                      borderColor: '#1f2937',
                      color: filtroOrden === "antiguos" ? 'white' : '#1f2937',
                      textTransform: 'none',
                      borderRadius: 2,
                      '&:hover': {
                        backgroundColor: filtroOrden === "antiguos" ? '#374151' : '#f9fafb',
                      }
                    }}
                  >
                    Más antiguos
                  </Button>

                  <Button
                    variant={filtroOrden === "precio" ? "contained" : "outlined"}
                    size="small"
                    onClick={() => setFiltroOrden("precio")}
                    sx={{
                      backgroundColor: filtroOrden === "precio" ? '#1f2937' : 'transparent',
                      borderColor: '#1f2937',
                      color: filtroOrden === "precio" ? 'white' : '#1f2937',
                      textTransform: 'none',
                      borderRadius: 2,
                      '&:hover': {
                        backgroundColor: filtroOrden === "precio" ? '#374151' : '#f9fafb',
                      }
                    }}
                  >
                    Precio
                  </Button>

                  <Button
                    onClick={handleMenuClick}
                    sx={{
                      color: '#6b7280',
                      textTransform: 'none',
                      borderRadius: 2,
                      '&:hover': {
                        backgroundColor: '#f9fafb',
                      }
                    }}
                  >
                    {filtroClase === "todos" ? "Todas las clases" : 
                     filtroClase === "premium" ? "Clase premium" : "Clase estándar"} ▼
                  </Button>

                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                  >
                    <MenuItem onClick={() => { setFiltroClase("todos"); handleMenuClose(); }}>
                      Todas las clases
                    </MenuItem>
                    <MenuItem onClick={() => { setFiltroClase("premium"); handleMenuClose(); }}>
                      Clase premium
                    </MenuItem>
                    <MenuItem onClick={() => { setFiltroClase("estandar"); handleMenuClose(); }}>
                      Clase estándar
                    </MenuItem>
                  </Menu>
                </Box>
              </Box>
            </Box>

            {/* Lista de Vuelos */}
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ mb: 3, color: '#1f2937', fontWeight: 'bold' }}>
                {vuelosFiltrados.length} vuelos encontrados
              </Typography>

              <Grid container spacing={2}>
                {vuelosFiltrados.map((vuelo) => (
                  <Grid size={{ xs: 12, md: 6 }} key={vuelo.id}>
                    <Card
                      sx={{
                        borderRadius: 3,
                        border: '1px solid #e5e7eb',
                        overflow: 'hidden',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
                        }
                      }}
                    >
                      <CardContent sx={{ p: 0 }}>
                        <Box sx={{ display: 'flex' }}>
                          {/* Imagen del destino */}
                          <Box
                            sx={{
                              width: 100,
                              height: 120,
                              background: 'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            <Typography sx={{ fontSize: '32px' }}>🌍</Typography>
                          </Box>

                          {/* Información del vuelo */}
                          <Box sx={{ flex: 1, p: 2, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <Typography sx={{ fontSize: '16px' }}>✈️</Typography>
                                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1f2937' }}>
                                  {vuelo.origen} → {vuelo.destino}
                                </Typography>
                              </Box>

                              <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                                {vuelo.clase}
                              </Typography>

                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                <Typography variant="body2" sx={{ color: '#6b7280', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  📅 {vuelo.fecha}
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#6b7280', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  👥 {vuelo.pasajeros} pasajero{vuelo.pasajeros > 1 ? 's' : ''}
                                </Typography>
                              </Box>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#ef4444' }}>
                                -${vuelo.precio.toFixed(2)}
                              </Typography>

                              <Chip
                                label={getEstadoTexto(vuelo.estado)}
                                size="small"
                                sx={{
                                  backgroundColor: getEstadoColor(vuelo.estado).bg,
                                  color: getEstadoColor(vuelo.estado).text,
                                  fontWeight: 'bold'
                                }}
                              />
                            </Box>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {vuelosFiltrados.length === 0 && (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 8,
                    color: '#6b7280'
                  }}
                >
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    No se encontraron vuelos
                  </Typography>
                  <Typography variant="body2">
                    Intenta con otros términos de búsqueda o filtros
                  </Typography>
                </Box>
              )}
            </Box>
          </Card>
        </Container>
      </Box>
    </Box>
  );
}