"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DeleteIcon from '@mui/icons-material/Delete';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import FlightIcon from '@mui/icons-material/Flight';
import PeopleIcon from '@mui/icons-material/People';
import LogoutIcon from '@mui/icons-material/Logout';

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  background: 'rgba(255, 255, 255, 0.95)',
  backdropFilter: 'blur(20px)',
  borderRadius: '16px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
  },
}));

const ActionButton = styled(Button)(({ theme }) => ({
  padding: theme.spacing(2),
  minHeight: '80px',
  borderRadius: '12px',
  textTransform: 'none',
  fontSize: '1rem',
  fontWeight: 'bold',
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
  width: '100%',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'scale(1.05)',
  },
}));

const RoleBasedDashboard: React.FC = () => {
  const { user, isRoot, isAdmin, isCliente, logout } = useAuth();
  const router = useRouter();

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push('/password/login');
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" sx={{ mb: 2, fontWeight: 'bold', color: '#1a1a1a' }}>
          Panel de Control
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
          <SupervisorAccountIcon sx={{ fontSize: 40, color: '#dc2626' }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              Bienvenido, {user.usuario}
            </Typography>
            <Typography variant="subtitle1" sx={{ color: '#64748b' }}>
              Rol: {user.rol.toUpperCase()}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Opciones para ROOT */}
        {isRoot && (
          <StyledPaper>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AdminPanelSettingsIcon sx={{ mr: 2, color: '#dc2626', fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                Gestión de Administradores (Solo ROOT)
              </Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <ActionButton
                variant="contained"
                onClick={() => router.push('/password/admin-signup')}
                sx={{
                  flex: { xs: '1 1 100%', sm: '1 1 45%' },
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                  },
                }}
              >
                <PersonAddIcon sx={{ fontSize: 32 }} />
                Registrar Administrador
              </ActionButton>
              <ActionButton
                variant="contained"
                onClick={() => router.push('/password/admin-delete')}
                sx={{
                  flex: { xs: '1 1 100%', sm: '1 1 45%' },
                  background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)',
                  },
                }}
              >
                <DeleteIcon sx={{ fontSize: 32 }} />
                Eliminar Administrador
              </ActionButton>
            </Box>
          </StyledPaper>
        )}

        {/* Opciones para ADMIN y ROOT */}
        {(isAdmin || isRoot) && (
          <StyledPaper>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <FlightIcon sx={{ mr: 2, color: '#2563eb', fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                Gestión de Vuelos {isRoot ? '(ROOT/ADMIN)' : '(ADMIN)'}
              </Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <ActionButton
                variant="contained"
                onClick={() => router.push('/vuelos/crear')}
                sx={{
                  flex: { xs: '1 1 100%', sm: '1 1 30%' },
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
                  },
                }}
              >
                <FlightIcon sx={{ fontSize: 32 }} />
                Crear Vuelo
              </ActionButton>
              <ActionButton
                variant="contained"
                onClick={() => router.push('/vuelos/gestionar')}
                sx={{
                  flex: { xs: '1 1 100%', sm: '1 1 30%' },
                  background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #6d28d9 0%, #5b21b6 100%)',
                  },
                }}
              >
                <AdminPanelSettingsIcon sx={{ fontSize: 32 }} />
                Gestionar Vuelos
              </ActionButton>
              <ActionButton
                variant="contained"
                onClick={() => router.push('/clientes/ver')}
                sx={{
                  flex: { xs: '1 1 100%', sm: '1 1 30%' },
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
                  },
                }}
              >
                <PeopleIcon sx={{ fontSize: 32 }} />
                Ver Clientes
              </ActionButton>
            </Box>
          </StyledPaper>
        )}

        {/* Opciones para CLIENTE */}
        {isCliente && (
          <StyledPaper>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <FlightIcon sx={{ mr: 2, color: '#059669', fontSize: 32 }} />
              <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                Servicios de Cliente
              </Typography>
            </Box>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <ActionButton
                variant="contained"
                onClick={() => router.push('/vuelos/buscar')}
                sx={{
                  flex: { xs: '1 1 100%', sm: '1 1 45%' },
                  background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #047857 0%, #065f46 100%)',
                  },
                }}
              >
                <FlightIcon sx={{ fontSize: 32 }} />
                Buscar Vuelos
              </ActionButton>
              <ActionButton
                variant="contained"
                onClick={() => router.push('/reservas/mis-reservas')}
                sx={{
                  flex: { xs: '1 1 100%', sm: '1 1 45%' },
                  background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #6d28d9 0%, #5b21b6 100%)',
                  },
                }}
              >
                <PeopleIcon sx={{ fontSize: 32 }} />
                Mis Reservas
              </ActionButton>
            </Box>
          </StyledPaper>
        )}

        {/* Opciones comunes */}
        <StyledPaper>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <SupervisorAccountIcon sx={{ mr: 2, color: '#6b7280', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              Opciones de Cuenta
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <ActionButton
              variant="contained"
              onClick={() => router.push('/password/forgot-password')}
              sx={{
                flex: { xs: '1 1 100%', sm: '1 1 45%' },
                background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4b5563 0%, #374151 100%)',
                },
              }}
            >
              <AdminPanelSettingsIcon sx={{ fontSize: 32 }} />
              Cambiar Contraseña
            </ActionButton>
            <ActionButton
              variant="contained"
              onClick={handleLogout}
              sx={{
                flex: { xs: '1 1 100%', sm: '1 1 45%' },
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                },
              }}
            >
              <LogoutIcon sx={{ fontSize: 32 }} />
              Cerrar Sesión
            </ActionButton>
          </Box>
        </StyledPaper>
      </Box>
    </Box>
  );
};

export default RoleBasedDashboard;