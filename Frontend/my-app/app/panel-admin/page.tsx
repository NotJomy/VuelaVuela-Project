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

export default function DashboardPage() {
  const router = useRouter();
  const { user, isCliente, isAdmin, isRoot, logout, refreshUserData, loading } = useAuth();
  const [profileMenuAnchor, setProfileMenuAnchor] = React.useState<null | HTMLElement>(null);

  React.useEffect(() => {
    // No hacer nada mientras está cargando
    if (loading) {
      console.log('⏳ Panel-admin: Esperando carga de sesión...');
      return;
    }

    // Solo redirigir después de que termine la carga
    if (!user) {
      console.log('❌ Panel-admin: No hay usuario, redirigiendo a login');
      router.push("/password/login");
      return;
    }
    
    // Verificar que el usuario sea admin o root
    if (!isAdmin && !isRoot) {
      console.log('⚠️ Panel-admin: Usuario sin permisos, redirigiendo a home');
      router.push("/");
      return;
    }

    console.log('✅ Panel-admin: Usuario autorizado -', user.rol);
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
      <div 
        style={{
          background: "linear-gradient(135deg, #a7f3d0 0%, #6ee7b7 25%, #34d399 50%, #10b981 75%, #059669 100%)",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-white/20 shadow-lg p-8 text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <Typography variant="h6" className="text-slate-700">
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
      title: "Vuelos",
      description: isCliente ? "Buscar vuelos" : "Gestionar vuelos",
      icon: "Plane",
      colorClass: "text-green-600",
      bgClass: "bg-green-100",
      action: () => router.push("/vuelos"),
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
        title: "Usuarios",
        description: "Gestionar usuarios",
        icon: "Users",
        colorClass: "text-emerald-700",
        bgClass: "bg-emerald-100",
        action: () => router.push("/users"),
      },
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
      }
    );
  }

  return (
    <div 
      style={{
        background: "linear-gradient(135deg, #a7f3d0 0%, #6ee7b7 25%, #34d399 50%, #10b981 75%, #059669 100%)",
        minHeight: "100vh",
      }}
    >
      {/* Main Content */}
      <Container maxWidth="lg" className="py-12 min-h-screen">
          <Fade in timeout={800}>
            <div>
              {/* Welcome Section */}
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-white/20 shadow-lg p-8 mb-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center">
                    <Avatar
                      src={user.imagen && user.imagen !== 'null' && typeof user.imagen === 'string' ? 
                        (user.imagen.startsWith('data:image') ? user.imagen : `data:image/jpeg;base64,${user.imagen}`) 
                        : undefined
                      }
                      className="w-16 h-16 mr-6 border-4 border-emerald-200"
                    >
                      <Icon name="User" className="text-3xl" />
                    </Avatar>
                    <div>
                      <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-green-500 mb-2">
                        ¡Bienvenido, {user.nombre}!
                      </h2>
                      <p className="text-base text-slate-500">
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
                    sx={{
                      backgroundColor: 'rgba(16, 185, 129, 0.1)',
                      '&:hover': {
                        backgroundColor: 'rgba(16, 185, 129, 0.2)',
                      }
                    }}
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
                sx={{
                  "& .MuiPaper-root": {
                    backgroundColor: "white",
                    color: "#1f2937",
                    minWidth: 320,
                    borderRadius: "16px",
                    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.15)",
                    border: "1px solid rgba(0, 0, 0, 0.08)",
                  }
                }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              >
                {/* User Info Header */}
                <Box sx={{ p: 2.5, borderBottom: "1px solid rgba(0, 0, 0, 0.08)" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                    <Avatar 
                      src={user.imagen && user.imagen !== 'null' && typeof user.imagen === 'string' ? 
                        (user.imagen.startsWith('data:image') ? user.imagen : `data:image/jpeg;base64,${user.imagen}`) 
                        : undefined
                      }
                      sx={{ 
                        bgcolor: isRoot ? "#dc2626" : isAdmin ? "#7c3aed" : "#10b981", 
                        width: 56, 
                        height: 56,
                        fontSize: "1.3rem",
                        fontWeight: "bold"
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
                        <Typography variant="h6" sx={{ fontWeight: "bold", fontSize: "1.1rem" }}>
                          {user.nombre && user.apellido 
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
                        {isCliente && (
                          <Chip 
                            label="CLIENTE" 
                            size="small" 
                            sx={{ 
                              bgcolor: "#10b981", 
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
                  
                  {/* User Details */}
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    {user.correo && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Icon name="Email" style={{ fontSize: 18, color: "#64748b" }} />
                        <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.85rem" }}>
                          {user.correo}
                        </Typography>
                      </Box>
                    )}
                    {user.pais && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Icon name="LocationOn" style={{ fontSize: 18, color: "#64748b" }} />
                        <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.85rem" }}>
                          {user.pais}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
                <MenuItem 
                  onClick={handleProfileClick}
                  sx={{
                    py: 1.5,
                    px: 2.5,
                    "&:hover": {
                      backgroundColor: "rgba(16, 185, 129, 0.05)",
                    }
                  }}
                >
                  <Icon name="AccountCircle" style={{ marginRight: 16, color: "#10b981" }} /> 
                  Mi Perfil
                </MenuItem>
                
                <Divider />
                
                <MenuItem 
                  onClick={handleLogout}
                  sx={{
                    py: 1.5,
                    px: 2.5,
                    color: "#dc2626",
                    "&:hover": {
                      backgroundColor: "rgba(220, 38, 38, 0.05)",
                    }
                  }}
                >
                  <Icon name="Logout" style={{ marginRight: 16, color: "#dc2626" }} /> 
                  Cerrar Sesión
                </MenuItem>
              </Menu>

              {/* Dashboard Items - Wrapped in a larger container */}
              <div className="bg-white/95 backdrop-blur-xl rounded-3xl border border-white/20 shadow-lg p-8">
                <h3 className="text-2xl font-semibold text-slate-700 mb-6">
                  Acciones Rápidas
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {dashboardItems.map((item, index) => (
                    <div 
                      key={index}
                      onClick={item.action}
                      className="bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-200 shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1"
                    >
                      <div className="p-6 pb-2">
                        <div className="flex items-center mb-4">
                          <div className={`w-12 h-12 rounded-xl ${item.bgClass} flex items-center justify-center mr-4`}>
                            <Icon name={item.icon as any} className={`${item.colorClass} text-2xl`} />
                          </div>
                          <div>
                            <h4 className="text-lg font-semibold text-slate-700">
                              {item.title}
                            </h4>
                            <p className="text-sm text-slate-500">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="px-6 pb-6 pt-0">
                        <button className={`${item.colorClass} text-sm font-semibold flex items-center gap-2 hover:gap-3 transition-all`}>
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