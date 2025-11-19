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
  Fab,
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

  return (
    <>
      <GradientAppBar position="fixed" sx={{ zIndex: 1100 }}>
        <Toolbar sx={{ py: 0.5, minHeight: { xs: "64px", md: "70px" } }}>
          {/* Logo Section */}
          <Box 
            onClick={handleHomeClick}
            sx={{ 
              display: "flex", 
              alignItems: "center", 
              flex: 1, 
              cursor: "pointer",
              minWidth: "180px", // Ancho mínimo para evitar que se reduzca demasiado
              maxWidth: "300px", // Ancho máximo para controlar el crecimiento
            }}
          >
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              <VuelaVuelaLogoSmall />
            </Box>
            <Box sx={{ display: { xs: "none", md: "block" } }}>
              <VuelaVuelaLogoHeader />
            </Box>
          </Box>

          {/* Center Navigation Menu - Desktop */}
          <Box sx={{ 
            display: { xs: 'none', md: 'flex' },
            justifyContent: 'center',
            gap: 2,
            mx: 4
          }}>
            <Button
              color="inherit"
              onClick={() => router.push("/check-in/online")}
              sx={{
                ...MuiStyles.headerMenuButton,
                fontWeight: 600,
                fontSize: '0.85rem',
                px: 2,
                py: 0.8,
                borderRadius: 2,
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  transform: 'translateY(-1px)',
                }
              }}
            >
              CHECK IN
            </Button>
            {isAuthenticated && user && (
              <Button
                color="inherit"
                onClick={() => router.push("/pagar-reservas")}
                sx={{
                  ...MuiStyles.headerMenuButton,
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  px: 2,
                  py: 0.8,
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  }
                }}
              >
                💳 PAGAR RESERVAS
              </Button>
            )}
            <Button
              color="inherit"
              sx={{
                ...MuiStyles.headerMenuButton,
                fontWeight: 600,
                fontSize: '0.85rem',
                px: 2,
                py: 0.8,
                borderRadius: 2,
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  transform: 'translateY(-1px)',
                }
              }}
            >
              NOTICIAS
            </Button>
          </Box>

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
              {/* Mobile Navigation Buttons */}
              <Box sx={{ display: { xs: 'flex', md: 'none' }, gap: 1, mr: 1 }}>
                <Button
                  size="small"
                  onClick={() => router.push("/check-in/online")}
                  sx={{
                    minWidth: 'auto',
                    px: 1.5,
                    py: 0.5,
                    fontSize: '0.75rem',
                    color: 'white',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    borderRadius: 1.5,
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    }
                  }}
                >
                  CHECK IN
                </Button>
                {isAuthenticated && user && (
                  <Button
                    size="small"
                    onClick={() => router.push("/pagar-reservas")}
                    sx={{
                      minWidth: 'auto',
                      px: 1.5,
                      py: 0.5,
                      fontSize: '0.75rem',
                      color: 'white',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      borderRadius: 1.5,
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      }
                    }}
                  >
                    💳
                  </Button>
                )}
              </Box>

              {/* User Profile and Cart */}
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
            router.push('/pagar-reservas');
            handleProfileMenuClose();
          }}
          sx={MuiStyles.headerProfileMenuItem}
        >
          <Icon name="CreditCard" className={TailwindStyles.headerProfileDropdownIconContainer} /> 
          Pagar Reservas
        </MenuItem>
        
        <MenuItem 
          onClick={() => {
            router.push('/mis-viajes');
            handleProfileMenuClose();
          }}
          sx={MuiStyles.headerProfileMenuItem}
        >
          <Icon name="List" className={TailwindStyles.headerProfileDropdownIconContainer} /> 
          Mis Viajes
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

      {/* Floating Edit Button - Only show if searchInfo is provided */}
      {searchInfo && onEditClick && (
        <Fab
          onClick={onEditClick}
          sx={{
            position: "fixed",
            bottom: 24,
            right: 24,
            backgroundColor: "#058ED0",
            color: "white",
            zIndex: 1000,
            boxShadow: "0 4px 20px rgba(5, 142, 208, 0.4)",
            "&:hover": {
              backgroundColor: "#0369a1",
              transform: "scale(1.1)",
              boxShadow: "0 6px 25px rgba(5, 142, 208, 0.5)",
            },
            transition: "all 0.3s ease-in-out",
          }}
          aria-label="editar búsqueda"
        >
          <Icon name="Edit" />
        </Fab>
      )}
    </>
  );
}