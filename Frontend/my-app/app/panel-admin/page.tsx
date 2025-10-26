"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../src/contexts/AuthContext";
import {
  Container,
  Avatar,
  Fade,
  Menu,
  MenuItem,
  Divider,
  Box,
  Typography,
  Chip,
  IconButton,
} from "@mui/material";
import { Icon } from "../../src/components";
import { TailwindStyles, MuiStyles, cn } from "../../src/styles/tailwind-components";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isCliente, isAdmin, isRoot, logout, refreshUserData, loading } = useAuth();
  const [profileMenuAnchor, setProfileMenuAnchor] = React.useState<null | HTMLElement>(null);

  React.useEffect(() => {
    // No hacer nada mientras está cargando
    if (loading) {
      return;
    }

    // Solo redirigir después de que termine la carga
    if (!user) {
      router.push("/password/login");
      return;
    }
    
    // Verificar que el usuario sea admin o root
    if (!isAdmin && !isRoot) {
      router.push("/");
      return;
    }
  }, [user, isAdmin, isRoot, router, loading]);

  // Efecto para refrescar datos del usuario cuando se enfoca la ventana
  React.useEffect(() => {
    const handleFocus = () => {
      if (user && refreshUserData) {
        refreshUserData();
      }
    };

    const handleStorageChange = () => {
      if (user && refreshUserData) {
        refreshUserData();
      }
    };

    // Refrescar cuando la ventana se enfoca (usuario vuelve de otra pestaña)
    window.addEventListener('focus', handleFocus);
    
    // Refrescar cuando cambia el localStorage (datos actualizados)
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [user, refreshUserData]);

  // Refrescar datos cuando se monte el componente
  React.useEffect(() => {
    if (user && refreshUserData) {
      refreshUserData();
    }
  }, [refreshUserData]);

  // Mostrar pantalla de carga mientras se verifica la sesión
  if (loading) {
    return (
      <div className={TailwindStyles.adminLoadingBackground}>
        <div className={TailwindStyles.adminLoadingCard}>
          <div className={TailwindStyles.adminLoadingSpinner}></div>
          <Typography variant="h6" className={TailwindStyles.adminLoadingText}>
            Verificando sesión...
          </Typography>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Mostrar pantalla de carga mientras verifica permisos
  if (!isAdmin && !isRoot) {
    return null;
  }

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

  const handleDashboardClick = () => {
    router.push('/panel-admin');
    handleProfileMenuClose();
  };

  const handleLogout = () => {
    logout();
    handleProfileMenuClose();
    router.push('/password/login');
  };

  const dashboardItems = [
    {
      title: "Reservas",
      description: isCliente ? "Ver mis reservas" : "Gestionar reservas",
      icon: "Calendar",
      colorClass: "text-emerald-600",
      bgClass: "bg-emerald-100",
      action: () => router.push("/reservas"),
    },
    {
      title: "Mi Perfil",
      description: "Ver y editar perfil",
      icon: "User",
      colorClass: "text-emerald-600",
      bgClass: "bg-emerald-100",
      action: () => router.push("/profile"),
    },
  ];

  // Solo admins pueden ver las opciones de gestión
  if (isAdmin) {
    dashboardItems.push(
      {
        title: "Crear Vuelo",
        description: "Agregar nuevos vuelos",
        icon: "FlightTakeoff",
        colorClass: "text-green-700",
        bgClass: "bg-green-100",
        action: () => router.push("/panel-admin/create-flight"),
      },
      {
        title: "Administrar Vuelos",
        description: "Ver, editar y eliminar vuelos",
        icon: "Settings",
        colorClass: "text-emerald-700",
        bgClass: "bg-emerald-100",
        action: () => router.push("/panel-admin/manage-flights"),
      },
      {
        title: "Panel de Chat",
        description: "Gestionar conversaciones con clientes",
        icon: "Chat",
        colorClass: "text-blue-700",
        bgClass: "bg-blue-100",
        action: () => router.push("/panel-admin/chat"),
      }
    );
  }

  return (
    <div className={TailwindStyles.adminGradientBackground}>
      {/* Main Content */}
      <Container maxWidth="lg" className="py-12 min-h-screen">
          <Fade in timeout={800}>
            <div>
              {/* Welcome Section */}
              <div className={TailwindStyles.adminDashboardCard}>
                <div className="flex items-center justify-between mb-6">
                  <div className={TailwindStyles.adminAvatarContainer}>
                    <Avatar
                      src={user.imagen && user.imagen !== 'null' && typeof user.imagen === 'string' ? 
                        (user.imagen.startsWith('data:image') ? user.imagen : `data:image/jpeg;base64,${user.imagen}`) 
                        : undefined
                      }
                      className={TailwindStyles.adminAvatar}
                    >
                      <Icon name="User" className="text-3xl" />
                    </Avatar>
                    <div className={TailwindStyles.adminUserInfo}>
                      <h2 className={TailwindStyles.adminWelcomeTitle}>
                        ¡Bienvenido, {user.nombre}!
                      </h2>
                      <p className={TailwindStyles.adminWelcomeDescription}>
                        {isCliente 
                          ? 'Gestiona tus vuelos y reservas desde tu panel de control'
                          : isAdmin
                          ? 'Panel de administración - Gestiona el sistema VuelaVuela'
                          : 'Panel de control ROOT - Acceso completo al sistema'
                        }
                      </p>
                    </div>
                  </div>
                  
                  {/* Profile Menu Button */}
                  <IconButton
                    onClick={handleProfileMenuOpen}
                    sx={MuiStyles.adminProfileMenuButton}
                  >
                    <Icon name="Settings" className="text-emerald-600" />
                  </IconButton>
                </div>
              </div>

              {/* Profile Menu Dropdown */}
              <Menu
                anchorEl={profileMenuAnchor}
                open={Boolean(profileMenuAnchor)}
                onClose={handleProfileMenuClose}
                sx={MuiStyles.adminProfileMenu}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              >
                {/* User Info Header */}
                <Box sx={MuiStyles.adminProfileMenuHeader}>
                  <Box sx={MuiStyles.adminProfileMenuUserInfo}>
                    <Avatar 
                      src={user.imagen && user.imagen !== 'null' && typeof user.imagen === 'string' ? 
                        (user.imagen.startsWith('data:image') ? user.imagen : `data:image/jpeg;base64,${user.imagen}`) 
                        : undefined
                      }
                      sx={{
                        ...MuiStyles.adminProfileMenuAvatar,
                        bgcolor: isRoot ? "#dc2626" : isAdmin ? "#7c3aed" : "#10b981"
                      }}
                    >
                      {user.nombre && user.apellido 
                        ? `${user.nombre.charAt(0)}${user.apellido.charAt(0)}`.toUpperCase()
                        : user.usuario 
                          ? user.usuario.charAt(0).toUpperCase()
                          : "U"
                      }
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                        <Typography variant="h6" sx={MuiStyles.adminProfileMenuName}>
                          {user.nombre && user.apellido 
                            ? `${user.nombre} ${user.apellido}`
                            : user.usuario || "Usuario"
                          }
                        </Typography>
                        {isRoot && (
                          <Chip 
                            label="ROOT" 
                            size="small" 
                            sx={MuiStyles.adminRoleChipRoot}
                          />
                        )}
                        {isAdmin && (
                          <Chip 
                            label="ADMIN" 
                            size="small" 
                            sx={MuiStyles.adminRoleChipAdmin}
                          />
                        )}
                        {isCliente && (
                          <Chip 
                            label="CLIENTE" 
                            size="small" 
                            sx={MuiStyles.adminRoleChipCliente}
                          />
                        )}
                      </Box>
                      <Typography variant="body2" sx={MuiStyles.adminProfileMenuUsername}>
                        @{user.usuario || "usuario"}
                      </Typography>
                    </Box>
                  </Box>
                  
                  {/* User Details */}
                  <Box sx={MuiStyles.adminProfileMenuDetails}>
                    {user.correo && (
                      <Box sx={MuiStyles.adminProfileMenuInfo}>
                        <Icon name="Email" style={{ fontSize: 18, color: "#64748b" }} />
                        <Typography variant="body2" sx={MuiStyles.adminProfileMenuInfoText}>
                          {user.correo}
                        </Typography>
                      </Box>
                    )}
                    {user.pais && (
                      <Box sx={MuiStyles.adminProfileMenuInfo}>
                        <Icon name="LocationOn" style={{ fontSize: 18, color: "#64748b" }} />
                        <Typography variant="body2" sx={MuiStyles.adminProfileMenuInfoText}>
                          {user.pais}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
                <MenuItem 
                  onClick={handleProfileClick}
                  sx={MuiStyles.adminProfileMenuItem}
                >
                  <Icon name="AccountCircle" style={{ marginRight: 16, color: "#10b981" }} /> 
                  Mi Perfil
                </MenuItem>
                
                <Divider />
                
                <MenuItem 
                  onClick={handleLogout}
                  sx={MuiStyles.adminProfileMenuLogout}
                >
                  <Icon name="Logout" style={{ marginRight: 16, color: "#dc2626" }} /> 
                  Cerrar Sesión
                </MenuItem>
              </Menu>

              {/* Dashboard Items - Wrapped in a larger container */}
              <div className={TailwindStyles.adminActionsContainer}>
                <h3 className={TailwindStyles.adminActionsTitle}>
                  Acciones Rápidas
                </h3>
                
                <div className={TailwindStyles.adminActionsGrid}>
                  {dashboardItems.map((item, index) => (
                    <div 
                      key={index}
                      onClick={item.action}
                      className={TailwindStyles.adminActionCard}
                    >
                      <div className={TailwindStyles.adminActionCardContent}>
                        <div className={TailwindStyles.adminActionCardHeader}>
                          <div className={cn(TailwindStyles.adminActionIconContainer, item.bgClass)}>
                            <Icon name={item.icon as any} className={cn(item.colorClass, "text-2xl")} />
                          </div>
                          <div>
                            <h4 className={TailwindStyles.adminActionTitle}>
                              {item.title}
                            </h4>
                            <p className={TailwindStyles.adminActionDescription}>
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className={TailwindStyles.adminActionCardFooter}>
                        <button className={cn(TailwindStyles.adminActionButton, item.colorClass)}>
                          Acceder
                          <Icon name="ArrowRight" className="text-base" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Fade>
        </Container>
    </div>
  );
}