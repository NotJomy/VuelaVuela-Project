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
}

export default function Header({ showCartButton = true }: HeaderProps) {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [profileMenuAnchor, setProfileMenuAnchor] = useState<null | HTMLElement>(null);
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState<null | HTMLElement>(null);

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setProfileMenuAnchor(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileMenuAnchor(null);
  };

  const handleMobileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMobileMenuAnchor(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuAnchor(null);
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
            gap: 3,
            ml: 4,
            mr: 4
          }}>
            <Button
              color="inherit"
              onClick={() => router.push("/check-in/online")}
              sx={{
                ...MuiStyles.headerMenuButton,
                fontWeight: 600,
                fontSize: '0.9rem',
                px: 2.5,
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
            {isAuthenticated && user && (
              <Button
                color="inherit"
                onClick={() => router.push("/pagar-reservas")}
                sx={{
                  ...MuiStyles.headerMenuButton,
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  px: 2.5,
                  py: 1,
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-1px)',
                  }
                }}
              >
                PAGAR RESERVAS
              </Button>
            )}
            <Button
              color="inherit"
              sx={{
                ...MuiStyles.headerMenuButton,
                fontWeight: 600,
                fontSize: '0.9rem',
                px: 2.5,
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
            {/* Menú hamburguesa para móvil */}
            <Button
              onClick={handleMobileMenuOpen}
              sx={{
                display: { xs: 'flex', md: 'none' },
                minWidth: 'auto',
                p: 1,
                color: 'white',
                mr: 1,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                }
              }}
            >
              <Icon name="Menu" sx={{ fontSize: 28 }} />
            </Button>

            {/* User Profile and Cart */}
            {isAuthenticated && user ? (
              <Chip
                avatar={
                  <Avatar 
                    src={user.imagen ? (
                      user.imagen.startsWith('data:image') 
                        ? user.imagen 
                        : `data:image/jpeg;base64,${user.imagen}`
                    ) : undefined}
                    sx={{
                      ...MuiStyles.headerUserAvatarMobile,
                      width: 32,
                      height: 32,
                    }}
                  >
                    {user.usuario?.charAt(0).toUpperCase() || "U"}
                  </Avatar>
                }
                label={user.usuario || "Usuario"}
                variant="outlined"
                size="small"
                sx={{
                  ...MuiStyles.headerUserChipMobile,
                  display: { xs: 'flex', md: 'none' },
                  maxWidth: '140px',
                  '& .MuiChip-label': {
                    display: 'block',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontSize: '0.75rem',
                    px: 1
                  },
                  px: 0.5,
                  height: 36
                }}
                onClick={handleProfileMenuOpen}
                clickable
              />
            ) : (
              <Button
                href="/password/login"
                variant="contained"
                size="small"
                sx={{
                  ...MuiStyles.headerLoginButtonMobile,
                  display: { xs: 'flex', md: 'none' },
                  fontSize: '0.7rem',
                  px: 1.5,
                  py: 0.5
                }}
              >
                LOGIN
              </Button>
            )}
            
            {showCartButton && (
              <Button
                onClick={handleCartClick}
                sx={{
                  ...MuiStyles.headerCartButtonMobile,
                  display: { xs: 'flex', md: 'none' }
                }}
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

      {/* Mobile Menu Hamburguesa */}
      <Menu
        anchorEl={mobileMenuAnchor}
        open={Boolean(mobileMenuAnchor)}
        onClose={handleMobileMenuClose}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiPaper-root': {
            backgroundColor: 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            minWidth: '280px',
            mt: 1
          }
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {/* Sección de usuario */}
        {isAuthenticated && user && (
          <Box sx={{ px: 2, py: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar 
                src={user?.imagen ? (
                  user.imagen.startsWith('data:image') 
                    ? user.imagen 
                    : `data:image/jpeg;base64,${user.imagen}`
                ) : undefined}
                sx={{ width: 40, height: 40 }}
              >
                {user?.usuario?.charAt(0).toUpperCase() || "U"}
              </Avatar>
              <Box>
                <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#1f2937' }}>
                  {user?.usuario || "Usuario"}
                </Typography>
                <Typography sx={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {user?.correo || ""}
                </Typography>
              </Box>
            </Box>
          </Box>
        )}
        {isAuthenticated && user && <Divider sx={{ my: 1 }} />}

        {/* Opciones principales */}
        <MenuItem 
          onClick={() => {
            router.push('/');
            handleMobileMenuClose();
          }}
          sx={{
            px: 2,
            py: 1.5,
            '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
          }}
        >
          <Icon name="Home" sx={{ mr: 2, color: '#3b82f6' }} />
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 500 }}>Inicio</Typography>
        </MenuItem>

        <MenuItem 
          onClick={() => {
            router.push('/check-in/online');
            handleMobileMenuClose();
          }}
          sx={{
            px: 2,
            py: 1.5,
            '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
          }}
        >
          <Icon name="FlightTakeoff" sx={{ mr: 2, color: '#3b82f6' }} />
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 500 }}>Check-In</Typography>
        </MenuItem>

        {isAuthenticated && user && (
          <MenuItem 
            onClick={() => {
              router.push('/pagar-reservas');
              handleMobileMenuClose();
            }}
            sx={{
              px: 2,
              py: 1.5,
              '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
            }}
          >
            <Icon name="CreditCard" sx={{ mr: 2, color: '#3b82f6' }} />
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 500 }}>Pagar Reservas</Typography>
          </MenuItem>
        )}

        {isAuthenticated && user && (
          <MenuItem 
            onClick={() => {
              router.push('/mis-viajes');
              handleMobileMenuClose();
            }}
            sx={{
              px: 2,
              py: 1.5,
              '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
            }}
          >
            <Icon name="List" sx={{ mr: 2, color: '#3b82f6' }} />
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 500 }}>Mis Viajes</Typography>
          </MenuItem>
        )}

        {isAuthenticated && user && (
          <MenuItem 
            onClick={() => {
              router.push('/historial-vuelos');
              handleMobileMenuClose();
            }}
            sx={{
              px: 2,
              py: 1.5,
              '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
            }}
          >
            <Icon name="Flight" sx={{ mr: 2, color: '#3b82f6' }} />
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 500 }}>Historial de Vuelos</Typography>
          </MenuItem>
        )}

        <MenuItem 
          onClick={() => {
            router.push('/noticias');
            handleMobileMenuClose();
          }}
          sx={{
            px: 2,
            py: 1.5,
            '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.08)' }
          }}
        >
          <Icon name="Info" sx={{ mr: 2, color: '#3b82f6' }} />
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 500 }}>Noticias</Typography>
        </MenuItem>

        {/* Panel Admin (solo para admins) */}
        {user?.rol === 'admin' && <Divider sx={{ my: 1 }} />}
        {user?.rol === 'admin' && (
          <MenuItem 
            onClick={() => {
              router.push('/panel-admin');
              handleMobileMenuClose();
            }}
            sx={{
              px: 2,
              py: 1.5,
              backgroundColor: 'rgba(16, 185, 129, 0.05)',
              '&:hover': { backgroundColor: 'rgba(16, 185, 129, 0.1)' }
            }}
          >
            <Icon name="AdminPanelSettings" sx={{ mr: 2, color: '#10b981' }} />
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#10b981' }}>Panel Admin</Typography>
          </MenuItem>
        )}

        {/* Cerrar sesión o Login */}
        <Divider sx={{ my: 1 }} />
        {isAuthenticated && user ? (
          <MenuItem 
              onClick={() => {
                handleLogout();
                handleMobileMenuClose();
              }}
              sx={{
                px: 2,
                py: 1.5,
                '&:hover': { backgroundColor: 'rgba(239, 68, 68, 0.08)' }
              }}
            >
              <Icon name="Logout" sx={{ mr: 2, color: '#ef4444' }} />
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 500, color: '#ef4444' }}>Cerrar Sesión</Typography>
            </MenuItem>
        ) : (
          <MenuItem 
            onClick={() => {
              router.push('/password/login');
              handleMobileMenuClose();
            }}
            sx={{
              px: 2,
              py: 1.5,
              backgroundColor: 'rgba(59, 130, 246, 0.05)',
              '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.1)' }
            }}
          >
            <Icon name="Lock" sx={{ mr: 2, color: '#3b82f6' }} />
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#3b82f6' }}>Iniciar Sesión</Typography>
          </MenuItem>
        )}
      </Menu>
    </>
  );
}