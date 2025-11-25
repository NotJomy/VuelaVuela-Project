import { styled } from '@mui/material/styles';
import { Box, Card, Typography, Button, Paper, TextField } from '@mui/material';

// === ESTILOS PARA LA PÁGINA DE HISTORIAL DE VUELOS ===

// === CONTAINERS PRINCIPALES ===
export const PageBackground = styled(Box)({
  background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
  minHeight: "100vh",
  paddingBottom: "100px",
  paddingTop: "112px", // Aumentado para más espacio respirable
});

export const MainContainer = styled(Box)(({ theme }) => ({
  maxWidth: '1400px',
  margin: '0 auto',
  padding: theme.spacing(1), // Reducido aún más para menos espaciado
  paddingTop: theme.spacing(0.5), // Padding top mínimo
  [theme.breakpoints.down('md')]: {
    padding: theme.spacing(0.75),
    paddingTop: theme.spacing(0.25),
  },
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(0.5),
    paddingTop: theme.spacing(0.25),
  },
}));

export const WelcomeSection = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #2563eb 100%)',
  borderRadius: '24px',
  padding: theme.spacing(4),
  marginBottom: theme.spacing(4),
  color: 'white',
  boxShadow: '0 8px 32px rgba(30, 58, 138, 0.3)',
  [theme.breakpoints.down('md')]: {
    padding: theme.spacing(3),
    borderRadius: '16px',
  },
}));

// === SECCIÓN DE ESTADÍSTICAS ===
export const StatsContainer = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: theme.spacing(3),
  marginBottom: theme.spacing(4),
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: '1fr',
    gap: theme.spacing(2),
  },
}));

export const StatCard = styled(Card)(({ theme }) => ({
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  border: '2px solid #e2e8f0',
  borderRadius: '20px',
  padding: theme.spacing(3),
  textAlign: 'center',
  transition: 'all 0.3s ease',
  position: 'relative',
  overflow: 'visible',
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)',
    borderColor: '#3b82f6',
  },
}));

export const StatIconContainer = styled(Box)(({ theme }) => ({
  width: '80px',
  height: '80px',
  background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
  borderRadius: '20px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '0 auto 16px auto',
  boxShadow: '0 8px 24px rgba(59, 130, 246, 0.3)',
}));

export const StatValue = styled(Typography)(({ theme }) => ({
  fontSize: "clamp(1.25rem, 3vw, 2rem)", // Se adapta al tamaño del contenedor
  fontWeight: 'bold',
  color: '#1e40af',
  marginBottom: theme.spacing(1),
  lineHeight: 1.2,
}));

export const StatLabel = styled(Typography)(({ theme }) => ({
  fontSize: "clamp(0.75rem, 1.5vw, 0.875rem)", // También adaptativo
  color: '#64748b',
  fontWeight: 500,
  lineHeight: 1.3,
}));

// === SECCIÓN DE FILTROS ===
export const FiltersContainer = styled(Box)(({ theme }) => ({
  background: 'rgba(255, 255, 255, 0.95)',
  backdropFilter: 'blur(12px)',
  borderRadius: '16px',
  padding: theme.spacing(3),
  marginBottom: theme.spacing(3),
  border: '1px solid rgba(255, 255, 255, 0.2)',
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
}));

export const FilterButton = styled(Button)<{ active?: boolean; variant?: 'contained' | 'outlined' }>(({ theme, active, variant }) => ({
  borderRadius: '12px',
  padding: '8px 20px',
  textTransform: 'none',
  fontWeight: '500',
  border: `2px solid ${active ? '#3b82f6' : '#e2e8f0'}`,
  backgroundColor: active ? '#3b82f6' : 'white',
  color: active ? 'white' : '#64748b',
  transition: 'all 0.2s ease',
  // Si se especifica variant, usar esos estilos en su lugar
  ...(variant === 'contained' && {
    background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    color: 'white',
    border: '2px solid transparent',
    '&:hover': {
      background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
      transform: 'translateY(-1px)',
      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
    },
  }),
  ...(variant === 'outlined' && {
    borderColor: '#e2e8f0',
    color: '#64748b',
    backgroundColor: 'white',
    border: '2px solid #e2e8f0',
    '&:hover': {
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.05)',
      color: '#3b82f6',
      transform: 'translateY(-1px)',
    },
  }),
  // Estilos por defecto cuando no hay variant
  ...(!variant && {
    '&:hover': {
      borderColor: '#3b82f6',
      backgroundColor: active ? '#2563eb' : '#eff6ff',
      transform: 'translateY(-1px)',
    },
  }),
}));

export const SearchField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    transition: 'all 0.3s ease',
    '& fieldset': {
      borderColor: '#e2e8f0',
    },
    '&:hover fieldset': {
      borderColor: '#cbd5e1',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#3b82f6',
      borderWidth: '2px',
    },
    '&:hover': {
      transform: 'translateY(-1px)',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    },
  },
  '& .MuiInputLabel-root': {
    color: '#64748b',
    '&.Mui-focused': {
      color: '#3b82f6',
    },
  },
}));

// === LISTA DE VUELOS ===
export const FlightsList = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
  gap: theme.spacing(3),
  [theme.breakpoints.down('md')]: {
    gridTemplateColumns: '1fr',
    gap: theme.spacing(2),
  },
}));

export const FlightCard = styled(Card)(({ theme }) => ({
  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  borderRadius: '20px',
  overflow: 'hidden',
  transition: 'all 0.3s ease',
  border: '2px solid #e2e8f0',
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)',
    borderColor: '#3b82f6',
  },
}));

export const FlightCardHeader = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
  padding: theme.spacing(2.5),
  color: 'white',
  position: 'relative',
  '&::after': {
    content: '""',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '4px',
    background: 'linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%)',
  },
}));

export const FlightCardBody = styled(Box)(({ theme }) => ({
  padding: theme.spacing(3),
}));

export const FlightRoute = styled(Typography)(({ theme }) => ({
  fontSize: "clamp(1rem, 2.2vw, 1.25rem)", // Se adapta al contenedor
  fontWeight: 'bold',
  marginBottom: theme.spacing(1),
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  lineHeight: 1.2,
}));

export const FlightDate = styled(Typography)(({ theme }) => ({
  fontSize: "clamp(0.75rem, 1.8vw, 0.875rem)",
  opacity: 0.9,
  marginBottom: theme.spacing(0.5),
  lineHeight: 1.3,
}));

export const FlightId = styled(Typography)(({ theme }) => ({
  fontSize: "clamp(0.6rem, 1.5vw, 0.75rem)",
  opacity: 0.8,
  fontFamily: 'monospace',
  lineHeight: 1.2,
}));

export const FlightDetailRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginBottom: theme.spacing(2),
  color: '#64748b',
}));

export const FlightPrice = styled(Typography)(({ theme }) => ({
  fontSize: '1.25rem', // Tamaño más controlado
  fontWeight: 'bold',
  color: '#059669',
  wordBreak: 'break-word', // Permite que el texto se divida si es muy largo
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  maxWidth: '100%',
  [theme.breakpoints.down('sm')]: {
    fontSize: '1rem', // Más pequeño en móvil
  },
}));

// === BADGES DE ESTADO ===
export const StatusBadge = styled(Box)<{ status: string }>(({ theme, status }) => {
  const getStatusColors = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completado':
        return {
          background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
          color: '#065f46',
          border: '#10b981',
        };
      case 'cancelado':
        return {
          background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
          color: '#991b1b',
          border: '#ef4444',
        };
      case 'próximo':
        return {
          background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
          color: '#1e40af',
          border: '#3b82f6',
        };
      default:
        return {
          background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
          color: '#475569',
          border: '#64748b',
        };
    }
  };

  const colors = getStatusColors(status);
  
  return {
    background: colors.background,
    color: colors.color,
    border: `2px solid ${colors.border}`,
    borderRadius: '12px',
    padding: '6px 16px',
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    display: 'inline-block',
    boxShadow: `0 2px 8px ${colors.border}20`,
  };
});

// === ESTADO VACÍO ===
export const EmptyState = styled(Box)(({ theme }) => ({
  textAlign: 'center',
  padding: theme.spacing(8),
  background: 'rgba(255, 255, 255, 0.95)',
  backdropFilter: 'blur(12px)',
  borderRadius: '24px',
  border: '2px solid #e2e8f0',
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
}));

export const EmptyStateIcon = styled(Box)(({ theme }) => ({
  fontSize: '4rem',
  color: '#cbd5e1',
  marginBottom: theme.spacing(2),
}));

export const EmptyStateTitle = styled(Typography)(({ theme }) => ({
  fontSize: '1.5rem',
  fontWeight: 'bold',
  color: '#475569',
  marginBottom: theme.spacing(1),
}));

export const EmptyStateDescription = styled(Typography)(({ theme }) => ({
  color: '#64748b',
  fontSize: '1rem',
}));

// === ESTADO DE CARGA ===
export const LoadingContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '400px',
  gap: theme.spacing(3),
}));

export const LoadingSpinner = styled(Box)(({ theme }) => ({
  width: '48px',
  height: '48px',
  border: '4px solid #e2e8f0',
  borderTop: '4px solid #3b82f6',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite',
  '@keyframes spin': {
    '0%': { transform: 'rotate(0deg)' },
    '100%': { transform: 'rotate(360deg)' },
  },
}));

export const LoadingText = styled(Typography)(({ theme }) => ({
  color: '#64748b',
  fontSize: '1rem',
  fontWeight: 500,
}));

// === UTILIDADES RESPONSIVE ===
export const MobileOnly = styled(Box)(({ theme }) => ({
  [theme.breakpoints.up('md')]: {
    display: 'none',
  },
}));

export const DesktopOnly = styled(Box)(({ theme }) => ({
  [theme.breakpoints.down('md')]: {
    display: 'none',
  },
}));

// === DIVISORES ===
export const SectionDivider = styled(Box)(({ theme }) => ({
  height: '1px',
  background: 'linear-gradient(90deg, transparent 0%, #e2e8f0 50%, transparent 100%)',
  margin: theme.spacing(2, 0),
}));

// === ESTILOS PARA SX PROPS (objetos de estilo inline) ===
export const HistorialVuelosStyles = {
  // Container principal de bienvenida
  welcomeContainer: {
    display: "flex",
    alignItems: "center",
    gap: 3,
    flexDirection: { xs: "column", md: "row" },
    textAlign: { xs: "center", md: "left" },
  },

  // Avatar del usuario
  userAvatar: {
    width: { xs: 80, md: 100 },
    height: { xs: 80, md: 100 },
    border: "4px solid #fbbf24",
    boxShadow: "0 8px 24px rgba(251, 191, 36, 0.3)",
  },

  // Información del usuario
  userInfo: {
    flex: 1,
  },

  // Título de bienvenida
  welcomeTitle: {
    fontSize: "clamp(1.5rem, 4vw, 2.5rem)", // Se adapta dinámicamente al viewport
    fontWeight: "bold",
    mb: 0, // Eliminado completamente el margin-bottom
    color: "#1e40af", // Azul oscuro consistente
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    lineHeight: 1.2,
  },

  // Subtítulo de bienvenida
  welcomeSubtitle: {
    fontSize: "clamp(0.875rem, 2vw, 1.125rem)", // También adaptativo
    color: "#64748b", // Gris para mejor legibilidad
    maxWidth: "600px",
    mx: "auto",
    lineHeight: 1.4,
  },

  // Container de filtros responsive
  filtersLayout: {
    display: "flex",
    flexDirection: { xs: "column", md: "row" },
    gap: 2,
    alignItems: { xs: "stretch", md: "center" },
    justifyContent: "space-between",
  },

  // Grupo de botones de filtro
  filterButtonGroup: {
    display: "flex",
    gap: 1,
    flexWrap: "wrap",
  },

  // Grupo de controles de ordenamiento
  sortControlsGroup: {
    display: "flex",
    gap: 2,
    alignItems: "center",
    minWidth: { md: "300px" },
  },

  // Select de ordenamiento
  sortSelect: {
    minWidth: "120px",
    "& .MuiOutlinedInput-root": {
      backgroundColor: "white",
      borderRadius: "8px",
    },
  },

  // Grid responsive para estadísticas
  statsGrid: {
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      sm: "repeat(2, 1fr)",
      md: "repeat(3, 1fr)",
    },
    gap: 3,
    mb: 4,
  },

  // Grid para lista de vuelos
  flightsGrid: {
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      md: "repeat(auto-fill, minmax(400px, 1fr))",
    },
    gap: 3,
  },

  // Container del precio mejorado para evitar overflow
  priceContainer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 1,
    minHeight: "48px", // Altura mínima para consistencia
  },

  // Estilo del precio con control de overflow y adaptabilidad
  priceStyle: {
    fontWeight: "bold",
    color: "#10b981",
    fontSize: "clamp(0.875rem, 2.5vw, 1.25rem)", // Se adapta entre 14px y 20px
    wordBreak: "break-word",
    maxWidth: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    lineHeight: 1.2, // Mejor control de altura
  },
};

// === FUNCIONES AUXILIARES ===

// Función para obtener colores de estado
export const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'completado':
      return '#10b981';
    case 'cancelado':
      return '#ef4444';
    case 'próximo':
      return '#3b82f6';
    default:
      return '#64748b';
  }
};

// Función para formatear precios con mejor manejo de espacios
export const formatPrice = (price: number) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0, // Eliminar decimales para precios más limpios
  }).format(price)
    .replace(/\s/g, ' ') // Normalizar espacios
    .replace('COP', '$'); // Simplificar símbolo de moneda
};

// Función para formatear fechas sin conversión de zona horaria
export const formatDate = (dateString: string) => {
  // Si la fecha viene en formato YYYY-MM-DD, parsearla directamente sin conversión UTC
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day); // Mes es 0-indexed en JavaScript
  
  return date.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};