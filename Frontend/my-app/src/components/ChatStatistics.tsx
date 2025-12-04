'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  Category as CategoryIcon,
  Star as StarIcon,
  Person as PersonIcon,
  AccessTime as TimeIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

interface AdminPerformance {
  nombre: string;
  apellido: string;
  conversations_handled: number;
  avg_rating: number;
  messages_sent: number;
}

interface CategoryDistribution {
  category: string;
  count: number;
  percentage: number;
}

interface HourlyActivity {
  hour: number;
  conversations_count: number;
}

interface AdvancedMetrics {
  avg_response_time_minutes: number;
  category_distribution: CategoryDistribution[];
  hourly_activity: HourlyActivity[];
  admin_performance: AdminPerformance[];
}

interface ChatStatsProps {
  onRefresh: () => void;
}

const ChatStatistics: React.FC<ChatStatsProps> = ({ onRefresh }) => {
  const { token } = useAuth();
  const [period, setPeriod] = useState('7d');
  const [metrics, setMetrics] = useState<AdvancedMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAdvancedMetrics();
  }, [period]);

  const loadAdvancedMetrics = async () => {
    if (!token) return;

    setLoading(true);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 
        (typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
          ? 'https://vuelavuela-project.onrender.com/api' 
          : 'http://localhost:4000/api');
      const response = await fetch(`${apiUrl}/chat/admin/metrics?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setMetrics(data);
      } else {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
    } catch (error: any) {
      console.error('Error cargando métricas avanzadas:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatPeriodLabel = (period: string) => {
    switch (period) {
      case '1d': return 'Último día';
      case '7d': return 'Últimos 7 días';
      case '30d': return 'Últimos 30 días';
      default: return period;
    }
  };

  const getHourLabel = (hour: number) => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Error cargando estadísticas: {error}
      </Alert>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" gutterBottom>
          Estadísticas Avanzadas
        </Typography>
        
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Período</InputLabel>
          <Select
            value={period}
            label="Período"
            onChange={(e) => setPeriod(e.target.value)}
          >
            <MenuItem value="1d">Último día</MenuItem>
            <MenuItem value="7d">Últimos 7 días</MenuItem>
            <MenuItem value="30d">Últimos 30 días</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {metrics && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Primera fila */}
          <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
            {/* Tiempo de respuesta promedio */}
            <Box sx={{ flex: 1, minWidth: 300 }}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <TimeIcon sx={{ fontSize: 32, color: 'primary.main', mr: 2 }} />
                    <Box>
                      <Typography variant="h6">Tiempo de Respuesta</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Promedio para {formatPeriodLabel(period).toLowerCase()}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="h3" color="primary.main">
                    {metrics.avg_response_time_minutes 
                      ? `${metrics.avg_response_time_minutes} min`
                      : 'N/A'
                    }
                  </Typography>
                </CardContent>
              </Card>
            </Box>

            {/* Distribución por categorías */}
            <Box sx={{ flex: 1, minWidth: 300 }}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <CategoryIcon sx={{ fontSize: 32, color: 'secondary.main', mr: 2 }} />
                    <Typography variant="h6">Distribución por Categorías</Typography>
                  </Box>
                  
                  <List dense>
                    {metrics.category_distribution.slice(0, 5).map((category, index) => (
                      <ListItem key={category.category} sx={{ px: 0 }}>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="body2">{category.category}</Typography>
                              <Chip 
                                label={`${category.percentage}%`} 
                                size="small"
                                color={index === 0 ? 'primary' : 'default'}
                              />
                            </Box>
                          }
                          secondary={
                            <LinearProgress 
                              variant="determinate" 
                              value={category.percentage}
                              sx={{ mt: 1 }}
                            />
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Box>
          </Box>

          {/* Actividad por horas */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <ScheduleIcon sx={{ fontSize: 32, color: 'info.main', mr: 2 }} />
                <Typography variant="h6">Actividad por Horario</Typography>
              </Box>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {metrics.hourly_activity.map((activity) => (
                  <Box key={activity.hour} sx={{ flex: '1 1 150px', textAlign: 'center', p: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {getHourLabel(activity.hour)}
                    </Typography>
                    <Typography variant="h6" color={activity.conversations_count > 0 ? 'primary.main' : 'text.secondary'}>
                      {activity.conversations_count}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min((activity.conversations_count / Math.max(...metrics.hourly_activity.map(h => h.conversations_count))) * 100, 100)}
                      sx={{ mt: 0.5 }}
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>

          {/* Rendimiento de administradores */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PersonIcon sx={{ fontSize: 32, color: 'success.main', mr: 2 }} />
                <Typography variant="h6">Rendimiento de Administradores</Typography>
              </Box>
              
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Administrador</TableCell>
                      <TableCell align="center">Conversaciones</TableCell>
                      <TableCell align="center">Mensajes</TableCell>
                      <TableCell align="center">Calificación</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {metrics.admin_performance.map((admin, index) => (
                      <TableRow key={`${admin.nombre}-${admin.apellido}`}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <PersonIcon sx={{ fontSize: 20, mr: 1, color: 'text.secondary' }} />
                            {`${admin.nombre} ${admin.apellido}`}
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={admin.conversations_handled}
                            size="small"
                            color={index === 0 ? 'primary' : 'default'}
                          />
                        </TableCell>
                        <TableCell align="center">
                          {admin.messages_sent}
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <StarIcon sx={{ fontSize: 16, color: 'warning.main', mr: 0.5 }} />
                            <Typography variant="body2">
                              {admin.avg_rating ? Number(admin.avg_rating).toFixed(1) : 'N/A'}
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                    
                    {metrics.admin_performance.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} align="center">
                          <Typography variant="body2" color="text.secondary">
                            No hay datos disponibles para el período seleccionado
                          </Typography>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>
      )}
    </Box>
  );
};

export default ChatStatistics;