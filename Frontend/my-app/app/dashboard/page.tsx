"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../src/contexts/AuthContext";
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Avatar,
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem,
  Fade,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Icon } from "../../src/components";
import GradientBackground from "../../src/components/GradientBackground";
import FloatingElements from "../../src/components/FloatingElements";

// Styled components
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
  position: "relative",
  overflow: "visible",
}));

const StyledCard = styled(Card)(({ theme }) => ({
  backgroundColor: "rgba(255, 255, 255, 0.9)",
  backdropFilter: "blur(20px)",
  borderRadius: "16px",
  border: "1px solid rgba(226, 232, 240, 0.8)",
  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.1)",
  transition: "all 0.3s ease",
  cursor: "pointer",
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.15)",
  },
}));

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderBottom: "1px solid rgba(226, 232, 240, 0.8)",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
}));

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout, isCliente, isAdmin, isRoot } = useAuth();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  React.useEffect(() => {
    if (!user) {
      router.push("/password/login");
    }
  }, [user, router]);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleProfileClick = () => {
    handleProfileMenuClose();
    router.push("/profile");
  };

  const handleLogout = () => {
    handleProfileMenuClose();
    logout();
    router.push("/password/login");
  };

  if (!user) {
    return null;
  }

  const dashboardItems = [
    {
      title: "Reservas",
      description: isCliente ? "Ver mis reservas" : "Gestionar reservas",
      icon: "Calendar",
      color: "#3b82f6",
      action: () => router.push("/reservas"),
    },
    {
      title: "Vuelos",
      description: isCliente ? "Buscar vuelos" : "Gestionar vuelos",
      icon: "Plane",
      color: "#10b981",
      action: () => router.push("/vuelos"),
    },
    {
      title: "Mi Perfil",
      description: "Ver y editar perfil",
      icon: "User",
      color: "#8b5cf6",
      action: () => router.push("/profile"),
    },
  ];

  if (isAdmin || isRoot) {
    dashboardItems.push(
      {
        title: "Usuarios",
        description: "Gestionar usuarios",
        icon: "Users",
        color: "#f59e0b",
        action: () => router.push("/users"),
      },
      {
        title: "Crear Vuelo",
        description: "Agregar nuevos vuelos",
        icon: "FlightTakeoff",
        color: "#0ea5e9",
        action: () => router.push("/admin/create-flight"),
      },
      {
        title: "Administrar Vuelos",
        description: "Ver, editar y eliminar vuelos",
        icon: "Settings",
        color: "#ef4444",
        action: () => router.push("/admin/manage-flights"),
      }
    );
  }

  return (
    <GradientBackground>
      <FloatingElements currentPage="signup" />
      
      {/* App Bar */}
      <StyledAppBar position="sticky" elevation={0}>
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 700,
                background: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                mr: 2
              }}
            >
              VuelaVuela
            </Typography>
          </Box>
          
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="body2" sx={{ color: "#64748b" }}>
              {isCliente ? 'Cliente' : isAdmin ? 'Administrador' : 'Root'}
            </Typography>
            <IconButton
              size="large"
              onClick={handleProfileMenuOpen}
              sx={{ p: 0 }}
            >
              <Avatar
                src={user.imagen ? `data:image/jpeg;base64,${user.imagen}` : undefined}
                sx={{ 
                  width: 40, 
                  height: 40,
                  border: "2px solid rgba(59, 130, 246, 0.2)"
                }}
              >
                <Icon name="User" />
              </Avatar>
            </IconButton>
          </Box>
        </Toolbar>
      </StyledAppBar>

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
        PaperProps={{
          sx: {
            borderRadius: "12px",
            minWidth: 200,
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(226, 232, 240, 0.8)",
          }
        }}
      >
        <MenuItem 
          onClick={handleProfileClick}
          sx={{ 
            borderRadius: "8px",
            mx: 1,
            my: 0.5,
            "&:hover": {
              backgroundColor: "rgba(59, 130, 246, 0.1)"
            }
          }}
        >
          <Icon name="User" style={{ marginRight: 12, fontSize: 20 }} />
          Mi Perfil
        </MenuItem>
        <MenuItem 
          onClick={handleLogout}
          sx={{ 
            borderRadius: "8px",
            mx: 1,
            my: 0.5,
            color: "#ef4444",
            "&:hover": {
              backgroundColor: "rgba(239, 68, 68, 0.1)"
            }
          }}
        >
          <Icon name="Logout" style={{ marginRight: 12, fontSize: 20 }} />
          Cerrar Sesión
        </MenuItem>
      </Menu>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ py: 4, minHeight: "calc(100vh - 80px)" }}>
        <Fade in timeout={800}>
          <Box>
            {/* Welcome Section */}
            <StyledPaper sx={{ mb: 4 }}>
              <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                <Avatar
                  src={user.imagen ? `data:image/jpeg;base64,${user.imagen}` : undefined}
                  sx={{ 
                    width: 60, 
                    height: 60,
                    mr: 3,
                    border: "3px solid rgba(59, 130, 246, 0.2)"
                  }}
                >
                  <Icon name="User" style={{ fontSize: 30 }} />
                </Avatar>
                <Box>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      fontWeight: 700,
                      background: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      mb: 1
                    }}
                  >
                    ¡Bienvenido, {user.nombre}!
                  </Typography>
                  <Typography variant="body1" sx={{ color: "#64748b" }}>
                    {isCliente 
                      ? 'Gestiona tus vuelos y reservas desde tu panel de control'
                      : isAdmin
                      ? 'Panel de administración - Gestiona el sistema VuelaVuela'
                      : 'Panel de control ROOT - Acceso completo al sistema'
                    }
                  </Typography>
                </Box>
              </Box>
            </StyledPaper>

            {/* Dashboard Items */}
            <Typography 
              variant="h5" 
              sx={{ 
                fontWeight: 600,
                color: "#334155",
                mb: 3
              }}
            >
              Acciones Rápidas
            </Typography>
            
            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 3 }}>
              {dashboardItems.map((item, index) => (
                <Box key={index}>
                  <StyledCard onClick={item.action}>
                    <CardContent sx={{ pb: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: "12px",
                            backgroundColor: `${item.color}20`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            mr: 2
                          }}
                        >
                          <Icon name={item.icon as any} style={{ color: item.color, fontSize: 24 }} />
                        </Box>
                        <Box>
                          <Typography 
                            variant="h6" 
                            sx={{ fontWeight: 600, color: "#334155" }}
                          >
                            {item.title}
                          </Typography>
                          <Typography 
                            variant="body2" 
                            sx={{ color: "#64748b" }}
                          >
                            {item.description}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                    <CardActions sx={{ pt: 0, px: 2, pb: 2 }}>
                      <Button
                        size="small"
                        endIcon={<Icon name="ArrowRight" style={{ fontSize: 16 }} />}
                        sx={{ 
                          color: item.color,
                          textTransform: "none",
                          fontWeight: 600
                        }}
                      >
                        Acceder
                      </Button>
                    </CardActions>
                  </StyledCard>
                </Box>
              ))}
            </Box>

            {/* Quick Stats for Admin/Root */}
            {(isAdmin || isRoot) && (
              <StyledPaper sx={{ mt: 4 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 600,
                    color: "#334155",
                    mb: 3
                  }}
                >
                  Resumen del Sistema
                </Typography>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 3 }}>
                  <Box sx={{ textAlign: "center", p: 2 }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, color: "#3b82f6", mb: 1 }}>
                      125
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#64748b" }}>
                      Total Reservas
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "center", p: 2 }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, color: "#10b981", mb: 1 }}>
                      48
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#64748b" }}>
                      Vuelos Activos
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "center", p: 2 }}>
                    <Typography variant="h3" sx={{ fontWeight: 700, color: "#8b5cf6", mb: 1 }}>
                      892
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#64748b" }}>
                      Usuarios Registrados
                    </Typography>
                  </Box>
                </Box>
              </StyledPaper>
            )}
          </Box>
        </Fade>
      </Container>
    </GradientBackground>
  );
}