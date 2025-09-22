"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../src/contexts/AuthContext';
import { ProtectedRoute, GradientBackground } from '../../src/components';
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
  background: '#ffffff',
  borderRadius: '16px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
  border: '1px solid rgba(0, 0, 0, 0.08)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-6px)',
    boxShadow: '0 16px 48px rgba(0, 0, 0, 0.2)',
    borderColor: 'rgba(0, 0, 0, 0.15)',
  },
}));

const MainContainer = styled(Paper)(({ theme }) => ({
  background: '#ffffff',
  borderRadius: '24px',
  boxShadow: '0 12px 48px rgba(0, 0, 0, 0.15)',
  border: '1px solid rgba(0, 0, 0, 0.05)',
  padding: theme.spacing(4),
  margin: theme.spacing(3),
  backdropFilter: 'blur(10px)',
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

export default function PanelRootPage() {
  const { user, isRoot, isAdmin, isCliente, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/password/login');
  };

  if (!user) {
    return null;
  }

  return (
    <ProtectedRoute requireAuth={true} allowedRoles={['root', 'admin', 'cliente']}>
      <GradientBackground>
        <MainContainer sx={{ maxWidth: 1200, mx: 'auto' }}>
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
                  Rol: {user.rol?.toUpperCase() || (isRoot ? 'ROOT' : isAdmin ? 'ADMIN' : 'CLIENTE')}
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
        </MainContainer>
      </GradientBackground>
    </ProtectedRoute>
  );
}