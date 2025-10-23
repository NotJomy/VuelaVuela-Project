"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  Chip,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Typography,
  Paper,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { VuelaVuelaLogoHeader, VuelaVuelaLogoSmall, Icon } from "./index";
import { useAuth } from "../contexts/AuthContext";
import { MuiStyles, TailwindStyles } from "../styles/tailwind-components";

// Styled AppBar manteniendo el estilo de VuelaVuela pero con sombra más pronunciada para posición fixed
const GradientAppBar = styled(AppBar)({
  ...MuiStyles.headerAppBar,
  boxShadow: "0 4px 20px rgba(5, 142, 208, 0.3), 0 8px 32px rgba(0, 0, 0, 0.15)",
});

// Container para la información del vuelo
const FlightInfoContainer = styled(Paper)({
  background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
  borderRadius: "16px",
  padding: "8px 16px", // Reducido aún más de "12px 20px"
  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
  border: "1px solid rgba(5, 142, 208, 0.1)",
  margin: "0 8px", // Reducido de "0 12px"
  flex: 1,
  maxWidth: "800px", // Aumentado de "600px"
});

const FlightDetailChip = styled(Chip)({
  backgroundColor: "#f1f5f9",
  color: "#334155",
  fontWeight: "500",
  fontSize: "0.875rem",
  height: "30px", // Reducido de "32px"
  "& .MuiChip-label": {
    padding: "0 10px", // Reducido de "0 12px"
  },
});

const EditButton = styled(Button)({
  borderRadius: "8px",
  background: "linear-gradient(135deg, #058ED0 0%, #0369a1 100%)",
  color: "white",
  fontWeight: "600",
  padding: "6px 16px", // Reducido de "8px 20px"
  fontSize: "0.875rem",
  textTransform: "none",
  boxShadow: "0 2px 8px rgba(5, 142, 208, 0.3)",
  "&:hover": {
    background: "linear-gradient(135deg, #0369a1 0%, #1e40af 100%)",
    transform: "translateY(-1px)",
    boxShadow: "0 4px 12px rgba(5, 142, 208, 0.4)",
  },
});

interface SearchHeaderProps {
  searchInfo?: {
    origin: string;
    destination: string;
    departureDate: string;
    returnDate?: string;
    passengers: string;
    isRoundTrip: boolean;
  };
  onEditClick?: () => void;
  showCartButton?: boolean;
}

export default function SearchHeader({ 
  searchInfo, 
  onEditClick, 
  showCartButton = true 
}: SearchHeaderProps) {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [profileMenuAnchor, setProfileMenuAnchor] = useState<null | HTMLElement>(null);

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
    router.push('/');
  };

  const handleCartClick = () => {
    router.push('/cart');
  };

  const handleHomeClick = () => {
    router.push('/');
  };

  const handleEditClick = () => {
    if (onEditClick) {
      onEditClick();
    } else {
      // Scroll hacia el formulario de búsqueda por defecto
      const searchSection = document.querySelector('[data-search-form]');
      if (searchSection) {
        // Obtener altura del header basada en el tamaño de pantalla (ajustado para nuevo diseño)
        const isMobile = window.innerWidth < 768;
        const headerHeight = isMobile ? 70 : 76;
        const elementPosition = searchSection.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - headerHeight - 20; // 20px de margen adicional
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: 'short',
      year: 'numeric'
    });
  };

  const formatDateShort = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: 'short'
    });
  };

  return (
    <>
      <GradientAppBar position="fixed" sx={{ zIndex: 1100 }}>
        <Toolbar sx={{ py: 0.5, minHeight: { xs: "64px", md: "70px" } }}>
          {/* Logo Section */}
          <Box className={TailwindStyles.headerLogoContainer} onClick={handleHomeClick}>
            <Box className={TailwindStyles.headerLogoMobile}>
              <VuelaVuelaLogoSmall />
            </Box>
            <Box className={TailwindStyles.headerLogoDesktop}>
              <VuelaVuelaLogoHeader />
            </Box>
          </Box>

          {/* Flight Info Section - Only show if searchInfo is provided */}
          {searchInfo && (
            <FlightInfoContainer>
              <Box sx={{ 
                display: "flex", 
                alignItems: "center", 
                gap: { xs: 0.5, md: 1.5 }, // Reducido significativamente
                flexWrap: "wrap",
                justifyContent: "space-between",
                minHeight: "36px" // Reducido de "40px"
              }}>
                {/* Route Information */}
                <Box sx={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: 0.5, // Reducido de "1"
                  flex: "1 1 auto",
                  minWidth: "200px"
                }}>
                  <Typography variant="h6" sx={{ 
                    fontWeight: "bold", 
                    color: "#1e40af",
                    fontSize: { xs: "1rem", md: "1.25rem" }
                  }}>
                    {searchInfo.origin} 
                    <Icon 
                      name={searchInfo.isRoundTrip ? "CompareArrows" : "East"} 
                      sx={{ 
                        mx: 1, 
                        color: "#058ED0",
                        fontSize: { xs: "1.2rem", md: "1.5rem" }
                      }} 
                    />
                    {searchInfo.destination}
                  </Typography>
                </Box>

                {/* Flight Details */}
                <Box sx={{ 
                  display: "flex", 
                  gap: 0.5, // Reducido de "1"
                  alignItems: "center",
                  flexWrap: "wrap"
                }}>
                  <FlightDetailChip 
                    icon={<Icon name="CalendarToday" />}
                    label={searchInfo.isRoundTrip && searchInfo.returnDate
                      ? `${formatDateShort(searchInfo.departureDate)} - ${formatDateShort(searchInfo.returnDate)}`
                      : formatDate(searchInfo.departureDate)
                    }
                    size="small"
                  />
                  <FlightDetailChip 
                    icon={<Icon name="Person" />}
                    label={`${searchInfo.passengers} ${parseInt(searchInfo.passengers) === 1 ? 'Adulto' : 'Adultos'}`}
                    size="small"
                  />
                  <EditButton
                    onClick={handleEditClick}
                    startIcon={<Icon name="Edit" />}
                    size="small"
                  >
                    Editar
                  </EditButton>
                </Box>
              </Box>
            </FlightInfoContainer>
          )}

          {/* Right Section */}
          <Box sx={{ 
            display: "flex", 
            alignItems: "center", 
            gap: 1,
            ml: "auto"
          }}>
            {/* Desktop Menu */}
            <Box className={TailwindStyles.headerDesktopMenu}>
              {/* User Profile or Login */}
              {isAuthenticated && user ? (
                <Chip
                  avatar={
                    <Avatar 
                      src={user.imagen ? `data:image/jpeg;base64,${user.imagen}` : undefined}
                      sx={MuiStyles.headerUserAvatar}
                    >
                      {user.usuario?.charAt(0).toUpperCase() || "U"}
                    </Avatar>
                  }
                  label={user.usuario || "Usuario"}
                  variant="outlined"
                  sx={MuiStyles.headerUserChip}
                  onClick={handleProfileMenuOpen}
                  clickable
                />
              ) : (
                <Button
                  href="/password/login"
                  variant="contained"
                  sx={MuiStyles.headerLoginButton}
                >
                  INICIAR SESIÓN
                </Button>
              )}
              
              {showCartButton && (
                <Button
                  onClick={handleCartClick}
                  sx={MuiStyles.headerCartButton}
                >
                  <Icon name="ShoppingCart" sx={{ fontSize: 24 }} />
                </Button>
              )}
            </Box>

            {/* Mobile Menu */}
            <Box className={TailwindStyles.headerMobileMenu}>
              {isAuthenticated && user ? (
                <Chip
                  avatar={
                    <Avatar 
                      src={user.imagen ? `data:image/jpeg;base64,${user.imagen}` : undefined}
                      sx={MuiStyles.headerUserAvatarMobile}
                    >
                      {user.usuario?.charAt(0).toUpperCase() || "U"}
                    </Avatar>
                  }
                  label={user.usuario || "Usuario"}
                  variant="outlined"
                  size="small"
                  sx={MuiStyles.headerUserChipMobile}
                  onClick={handleProfileMenuOpen}
                  clickable
                />
              ) : (
                <Button
                  href="/password/login"
                  variant="contained"
                  size="small"
                  sx={MuiStyles.headerLoginButtonMobile}
                >
                  LOGIN
                </Button>
              )}
              
              {showCartButton && (
                <Button
                  onClick={handleCartClick}
                  sx={MuiStyles.headerCartButtonMobile}
                >
                  <Icon name="ShoppingCart" sx={{ fontSize: 20 }} />
                </Button>
              )}
            </Box>
          </Box>
        </Toolbar>
      </GradientAppBar>

      {/* Profile Menu Dropdown */}
      <Menu
        anchorEl={profileMenuAnchor}
        open={Boolean(profileMenuAnchor)}
        onClose={handleProfileMenuClose}
        sx={MuiStyles.headerProfileMenu}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {/* User Info Header */}
        <Box className={TailwindStyles.headerProfileDropdownHeader}>
          <Box className={TailwindStyles.headerProfileDropdownUserInfo}>
            <Avatar 
              src={user?.imagen ? `data:image/jpeg;base64,${user.imagen}` : undefined}
              sx={MuiStyles.headerProfileMenuAvatar}
            >
              {user?.usuario?.charAt(0).toUpperCase() || "U"}
            </Avatar>
            <Box className={TailwindStyles.headerProfileDropdownUserDetails}>
              <Typography className={TailwindStyles.headerProfileDropdownUserName}>
                {user?.usuario || "Usuario"}
              </Typography>
              <Typography className={TailwindStyles.headerProfileDropdownUserEmail}>
                {user?.correo || ""}
              </Typography>
            </Box>
          </Box>
        </Box>
        
        <MenuItem 
          onClick={handleProfileClick}
          sx={MuiStyles.headerProfileMenuItem}
        >
          <Icon name="AccountCircle" className={TailwindStyles.headerProfileDropdownIconContainer} /> 
          Mi Perfil
        </MenuItem>
        
        <MenuItem 
          onClick={() => {
            router.push('/historial-vuelos');
            handleProfileMenuClose();
          }}
          sx={MuiStyles.headerProfileMenuItem}
        >
          <Icon name="FlightTakeoff" className={TailwindStyles.headerProfileDropdownIconContainer} /> 
          Historial de Vuelos
        </MenuItem>
        
        {user?.rol === 'admin' && (
          <MenuItem 
            onClick={() => {
              router.push('/panel-admin');
              handleProfileMenuClose();
            }}
            sx={MuiStyles.headerProfileMenuItem}
          >
            <Icon name="AdminPanelSettings" className={TailwindStyles.headerProfileDropdownIconContainer} /> 
            Panel Admin
          </MenuItem>
        )}
        
        <Divider />
        
        <MenuItem 
          onClick={handleLogout}
          sx={MuiStyles.headerProfileMenuLogout}
        >
          <Icon name="Logout" className={TailwindStyles.headerProfileDropdownLogoutIcon} /> 
          Cerrar Sesión
        </MenuItem>
      </Menu>
    </>
  );
}