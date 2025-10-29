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
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { VuelaVuelaLogoHeader, VuelaVuelaLogoSmall, Icon } from "./index";
import { useAuth } from "../contexts/AuthContext";
import { MuiStyles, TailwindStyles } from "../styles/tailwind-components";

// Styled AppBar usando los estilos centralizados
const GradientAppBar = styled(AppBar)(MuiStyles.headerAppBar);

interface HeaderProps {
  showCartButton?: boolean;
  showReserveButton?: boolean;
}

export default function Header({ showCartButton = true, showReserveButton = true }: HeaderProps) {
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

  const handleReserveClick = () => {
    router.push('/busqueda');
  };

  const handleHomeClick = () => {
    router.push('/');
  };

  return (
    <>
      <GradientAppBar position="fixed">
        <Toolbar className={TailwindStyles.headerToolbar}>
          {/* Logo Section */}
          <Box className={TailwindStyles.headerLogoContainer} onClick={handleHomeClick}>
            <Box className={TailwindStyles.headerLogoMobile}>
              <VuelaVuelaLogoSmall />
            </Box>
            <Box className={TailwindStyles.headerLogoDesktop}>
              <VuelaVuelaLogoHeader />
            </Box>
          </Box>

          {/* Center Navigation Menu */}
          <Box sx={{ 
            display: { xs: 'none', md: 'flex' },
            flex: 1,
            justifyContent: 'center',
            gap: 4,
            ml: 4,
            mr: 4
          }}>
            <Button
              color="inherit"
              onClick={() => router.push("/check-in/online")}
              sx={{
                ...MuiStyles.headerMenuButton,
                fontWeight: 600,
                fontSize: '0.95rem',
                px: 3,
                py: 1,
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
            <Button
              color="inherit"
              sx={{
                ...MuiStyles.headerMenuButton,
                fontWeight: 600,
                fontSize: '0.95rem',
                px: 3,
                py: 1,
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

          {/* Right Side Menu */}
          <Box sx={{ 
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            gap: 2
          }}>
            {showReserveButton && (
              <Button
                color="inherit"
                onClick={handleReserveClick}
                sx={{
                  ...MuiStyles.headerMenuButton,
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  px: 3,
                  py: 1,
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  }
                }}
              >
                RESERVAR
              </Button>
            )}
            
            {/* User Profile or Login */}
            {isAuthenticated && user ? (
              <Chip
                avatar={
                  <Avatar 
                    src={user.imagen ? (
                      user.imagen.startsWith('data:image') 
                        ? user.imagen 
                        : `data:image/jpeg;base64,${user.imagen}`
                    ) : undefined}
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
                    src={user.imagen ? (
                      user.imagen.startsWith('data:image') 
                        ? user.imagen 
                        : `data:image/jpeg;base64,${user.imagen}`
                    ) : undefined}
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
              src={user?.imagen ? (
                user.imagen.startsWith('data:image') 
                  ? user.imagen 
                  : `data:image/jpeg;base64,${user.imagen}`
              ) : undefined}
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