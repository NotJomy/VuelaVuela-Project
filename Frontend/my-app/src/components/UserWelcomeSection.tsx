import React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Icon from './Icons';
import { TailwindStyles } from '../styles/tailwind-components';
import { colors } from '@mui/material';

// Importar el tipo User del contexto de autenticación
interface User {
  id: string | number;
  usuario: string;
  rol: 'root' | 'admin' | 'cliente';
  tabla: 'root' | 'administrador' | 'cliente';
  idcliente?: number;
  idadmin?: number;
  nombre?: string;
  apellido?: string;
  correo?: string;
  pais?: string;
  cedula?: number;
  fechaNacimiento?: string;
  genero?: string;
  direccionFacturacion?: string;
  estado?: string;
  ciudad?: string;
  activo?: boolean;
  imagen?: string | null;
}

interface UserWelcomeSectionProps {
  user: User | null;
  isAuthenticated: boolean;
  onProfileClick?: () => void;
}

export const UserWelcomeSection: React.FC<UserWelcomeSectionProps> = ({ 
  user, 
  isAuthenticated, 
  onProfileClick 
}) => {
  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <Card 
      className={TailwindStyles.userWelcomeCard}
      sx={{
        background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 50%, #0369a1 100%)",
        color: "white",
        borderRadius: "24px",
        boxShadow: "0 25px 50px -12px rgba(14, 165, 233, 0.25)",
        border: "1px solid rgba(14, 165, 233, 0.2)",
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "scale(1.02)"
        }
      }}
    >
      <CardContent 
        className={TailwindStyles.userWelcomeCardContent}
        sx={{ padding: "40px !important" }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 3 }}>
          {/* User Info */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
            <Avatar 
              src={user.imagen ? (
                user.imagen.startsWith('data:image') 
                  ? user.imagen 
                  : `data:image/jpeg;base64,${user.imagen}`
              ) : undefined}
              className={TailwindStyles.userWelcomeAvatar}
              sx={{
                bgcolor: "#60a5fa",
                color: "#0f172a", 
                fontSize: "2rem",
                fontWeight: "bold",
                boxShadow: "0 8px 24px rgba(96, 165, 250, 0.3)"
              }}
            >
              {user.nombre && user.apellido 
                ? `${user.nombre.charAt(0)}${user.apellido.charAt(0)}`.toUpperCase()
                : user.usuario 
                  ? user.usuario.charAt(0).toUpperCase()
                  : "U"
              }
            </Avatar>
            <Box className={TailwindStyles.userWelcomeInfo}>
              <Typography className={TailwindStyles.userWelcomeTitle}>
                ¡Bienvenido, {user.nombre || user.usuario || "Usuario"}!
              </Typography>
              <Typography className={TailwindStyles.userWelcomeSubtitle}>
                @{user.usuario}
              </Typography>
              {user.pais && (
                <Box className={TailwindStyles.userWelcomeLocation}>
                  <Icon name="LocationOn" sx={{ fontSize: 18 }} />
                  <Typography variant="body1">
                    {user.pais}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>

          {/* Quick Actions */}
          <Box className={TailwindStyles.userWelcomeActions} sx={{ minWidth: { md: "300px" } }}>
            <Typography 
              className={TailwindStyles.userWelcomeActionTitle}
              sx={{ 
                color: "#60a5fa",
                fontWeight: "bold",
                textShadow: "0 2px 4px rgba(0, 0, 0, 0.3)"
              }}
            >
              ¿Listo para tu próxima aventura?
            </Typography>
            <Box className={TailwindStyles.userWelcomeButtonGroup}>
              <Button
                variant="outlined"
                startIcon={<Icon name="AccountCircle" />}
                onClick={onProfileClick}
                sx={{
                  borderColor: "rgba(255, 255, 255, 0.8)",
                  color: "white",
                  fontSize: "0.95rem",
                  px: 3,
                  py: 1.5,
                  borderRadius: "12px",
                  borderWidth: "1px",
                  textTransform: "none",
                  fontWeight: "500",
                  backdropFilter: "blur(10px)",
                  backgroundColor: "rgba(255, 255, 255, 0.2)",
                  minWidth: "120px",
                  "&:hover": {
                    borderColor: "white",
                    backgroundColor: "rgba(255, 255, 255, 0)",
                    borderWidth: "1px",
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 12px rgba(255, 255, 255, 0.2)"
                  }
                }}
              >
                Mi Perfil
              </Button>
            </Box>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};