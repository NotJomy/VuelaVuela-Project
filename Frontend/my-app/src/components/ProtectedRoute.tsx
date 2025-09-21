"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import { styled } from '@mui/material/styles';
import SecurityIcon from '@mui/icons-material/Security';
import LoginIcon from '@mui/icons-material/Login';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ('root' | 'admin' | 'cliente')[];
  requireAuth?: boolean;
}

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  textAlign: 'center',
  background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
  borderRadius: '16px',
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
}));

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  allowedRoles = ['admin', 'root'],
  requireAuth = true
}) => {
  const { user, isAuthenticated, loading } = useAuth();
  const router = useRouter();

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '50vh',
        }}
      >
        <Typography variant="h6">Cargando...</Typography>
      </Box>
    );
  }

  // Verificar si requiere autenticación
  if (requireAuth && !isAuthenticated) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '50vh',
          p: 3,
        }}
      >
        <StyledPaper>
          <LoginIcon sx={{ fontSize: 60, color: '#dc2626', mb: 2 }} />
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold' }}>
            Autenticación Requerida
          </Typography>
          <Typography variant="body1" sx={{ mb: 3, color: '#64748b' }}>
            Necesitas iniciar sesión para acceder a esta página
          </Typography>
          <Button
            variant="contained"
            onClick={() => router.push('/password/login')}
            sx={{
              background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)',
              },
            }}
          >
            Iniciar Sesión
          </Button>
        </StyledPaper>
      </Box>
    );
  }

  // Verificar roles si está autenticado
  if (isAuthenticated && user && !allowedRoles.includes(user.rol)) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '50vh',
          p: 3,
        }}
      >
        <StyledPaper>
          <SecurityIcon sx={{ fontSize: 60, color: '#f59e0b', mb: 2 }} />
          <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold' }}>
            Acceso Denegado
          </Typography>
          <Typography variant="body1" sx={{ mb: 2, color: '#64748b' }}>
            No tienes permisos para acceder a esta página
          </Typography>
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ color: '#6b7280' }}>
              <strong>Tu rol actual:</strong> {user.rol}
            </Typography>
            <Typography variant="body2" sx={{ color: '#6b7280' }}>
              <strong>Roles permitidos:</strong> {allowedRoles.join(', ')}
            </Typography>
            <Typography variant="body2" sx={{ color: '#6b7280' }}>
              <strong>Usuario:</strong> {user.usuario}
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={() => router.back()}
            sx={{
              background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #4b5563 0%, #374151 100%)',
              },
            }}
          >
            Volver Atrás
          </Button>
        </StyledPaper>
      </Box>
    );
  }

  // Si todo está bien, mostrar el contenido
  return <>{children}</>;
};

export default ProtectedRoute;