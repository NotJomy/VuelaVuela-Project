"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../../src/components";
import { cn } from "../../src/styles/tailwind-components";
import TarjetasService from "../../src/services/TarjetasService";
import CreditCard, { CardType, CardStyle } from "../../src/components/CreditCard";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  Box,
  Typography,
  Chip,
  Paper,
  Button,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
  Alert
} from '@mui/material';
import {
  CreditCard as CreditCardIcon,
  AccountBalanceWallet,
  Add as AddIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import "../../src/styles/tarjetas.css";

// Styled TextField matching signup design
const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(248, 250, 252, 0.8)",
    borderRadius: "12px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(248, 250, 252, 1)",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(5, 142, 208, 0.15)",
    },
    "&.Mui-focused": {
      backgroundColor: "white",
      boxShadow: "0 6px 20px rgba(5, 142, 208, 0.25)",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#64748b",
    "&.Mui-focused": {
      color: "#058ED0",
    },
  },
}));

// Styled Select with EXACTLY the same design as StyledTextField
const StyledSelect = styled(Select<number>)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(248, 250, 252, 0.8)",
    borderRadius: "12px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(248, 250, 252, 1)",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(5, 142, 208, 0.15)",
    },
    "&.Mui-focused": {
      backgroundColor: "white",
      boxShadow: "0 6px 20px rgba(5, 142, 208, 0.25)",
    },
    // Forzar estilos para asegurar que se apliquen
    "& fieldset": {
      borderColor: "rgba(0, 0, 0, 0.23)",
    },
    "&:hover fieldset": {
      borderColor: "rgba(0, 0, 0, 0.87)",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#058ED0",
    },
  },
}));

// Styled InputLabel with same colors as TextField  
const StyledInputLabel = styled(InputLabel)(({ theme }) => ({
  color: '#64748b',
  '&.Mui-focused': {
    color: '#058ED0',
  },
}));

interface TarjetaData {
  idmetodo: number;
  nombre_tarjeta: string;
  numerotarjeta: string; // Número completo desde la BD
  titular: string;
  banco: 'Visa' | 'Mastercard';
  estilo_tarjeta: string;
  fechavencimiento: string;
  saldo?: number;
}

interface TarjetasSectionProps {
  userId: number;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
}

export default function TarjetasSection({ userId, onSuccess, onError }: TarjetasSectionProps) {
  const router = useRouter();
  const [tarjetas, setTarjetas] = useState<TarjetaData[]>([]);
  const [loadingTarjetas, setLoadingTarjetas] = useState(false);

  // Función para enmascarar número de tarjeta para mostrar en UI
  const maskCardNumber = (numeroCompleto: string): string => {
    if (!numeroCompleto || numeroCompleto.length < 4) {
      return '**** **** **** ****';
    }
    
    // Tomar los primeros 4 y últimos 4 dígitos
    const firstFour = numeroCompleto.substring(0, 4);
    const lastFour = numeroCompleto.substring(numeroCompleto.length - 4);
    
    return `${firstFour} **** **** ${lastFour}`;
  };
  
  const [selectedTarjeta, setSelectedTarjeta] = useState<TarjetaData | null>(null);
  
  // Estados para el dialog de eliminación y notificaciones
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [deletingTarjeta, setDeletingTarjeta] = useState(false);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success' as 'success' | 'error'
  });

  // Manejar cambio de selección de tarjeta
  const handleTarjetaChange = (event: SelectChangeEvent<number>) => {
    const tarjetaId = event.target.value as number;
    const tarjeta = tarjetas.find(t => t.idmetodo === tarjetaId);
    setSelectedTarjeta(tarjeta || null);
  };

  // Función para formatear saldo como moneda
  const formatSaldo = (saldo: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(saldo);
  };

  // Función para cargar las tarjetas del usuario
  const loadTarjetas = async () => {
    if (!userId) return;
    
    setLoadingTarjetas(true);
    try {
      console.log('🔄 Cargando tarjetas para cliente:', userId);
      const response = await TarjetasService.obtenerTarjetas(userId);
      console.log('✅ Tarjetas cargadas:', response);
      
      if (response.success && response.data) {
        setTarjetas(response.data);
        
        // Si hay tarjetas disponibles
        if (response.data.length > 0) {
          // Si no hay tarjeta seleccionada o la tarjeta seleccionada ya no existe
          const tarjetaActualExiste = selectedTarjeta && 
            response.data.some((t: TarjetaData) => t.idmetodo === selectedTarjeta.idmetodo);
          
          if (!selectedTarjeta || !tarjetaActualExiste) {
            setSelectedTarjeta(response.data[0]);
          }
        } else {
          // No hay tarjetas, limpiar selección
          setSelectedTarjeta(null);
        }
      }
    } catch (error) {
      console.error('❌ Error cargando tarjetas:', error);
      onError?.('Error al cargar las tarjetas');
    } finally {
      setLoadingTarjetas(false);
    }
  };

  // Cargar tarjetas al montar el componente
  useEffect(() => {
    loadTarjetas();
  }, [userId]);

  // Función para eliminar tarjeta con confirmación
  const handleDeleteTarjeta = async () => {
    if (!selectedTarjeta) return;
    
    setDeletingTarjeta(true);
    try {
      console.log('🗑️ Eliminando tarjeta de la base de datos:', selectedTarjeta.idmetodo);
      
      // Eliminar la tarjeta de la base de datos
      const response = await TarjetasService.eliminarTarjeta(selectedTarjeta.idmetodo);
      console.log('✅ Respuesta de eliminación:', response);
      
      if (response.success) {
        // Recargar la lista de tarjetas desde el servidor para asegurar sincronización
        await loadTarjetas();
        
        // Mostrar notificación de éxito
        setNotification({
          open: true,
          message: response.message || 'Tarjeta eliminada exitosamente',
          severity: 'success'
        });
        
        onSuccess?.('Tarjeta eliminada exitosamente');
      } else {
        throw new Error(response.error || 'Error desconocido al eliminar la tarjeta');
      }
    } catch (error) {
      console.error('❌ Error eliminando tarjeta:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error al eliminar la tarjeta';
      setNotification({
        open: true,
        message: errorMessage,
        severity: 'error'
      });
      onError?.('Error al eliminar la tarjeta');
    } finally {
      setDeletingTarjeta(false);
      setOpenDeleteDialog(false);
    }
  };

  // Función para abrir el dialog de confirmación
  const openDeleteConfirmation = () => {
    setOpenDeleteDialog(true);
  };

  // Función para cerrar notificaciones
  const handleCloseNotification = () => {
    setNotification(prev => ({ ...prev, open: false }));
  };

  return (
    <div className="space-y-6">
      {/* Header con botones */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-xl font-bold text-blue-600 text-center md:text-left">
          <Icon name="ShoppingCart" className="mr-1 align-middle text-blue-600" />
          Métodos de Pago ({tarjetas.length})
        </h3>
        
        {/* Desktop buttons - inline */}
        <div className="hidden md:flex gap-3">
          <button
            onClick={() => router.push('/tarjetas')}
            className={cn(
              "px-4 py-2 bg-blue-600 hover:bg-blue-700",
              "text-white font-medium rounded-xl",
              "transition-all duration-200",
              "flex items-center gap-2"
            )}
          >
            <Icon name="Add" sx={{ fontSize: 20 }} />
            Agregar Tarjeta
          </button>
          <button
            onClick={() => router.push('/agregar-saldo')}
            className={cn(
              "px-4 py-2 bg-green-600 hover:bg-green-700",
              "text-white font-medium rounded-xl",
              "transition-all duration-200",
              "flex items-center gap-2"
            )}
          >
            <Icon name="AttachMoney" sx={{ fontSize: 20 }} />
            Agregar Saldo
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loadingTarjetas && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Cargando tarjetas...</span>
        </div>
      )}

      {!loadingTarjetas && (
        <>
          {tarjetas.length === 0 ? (
            // Empty state
            <div className="bg-gray-50 rounded-xl p-6 text-center text-gray-500">
              <Icon name="ShoppingCart" className="text-4xl text-gray-300 mb-2" />
              <p className="font-medium mb-1">No tienes tarjetas guardadas</p>
              <p className="text-sm">Agrega una tarjeta para facilitar tus pagos</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Título y Selector de tarjetas */}
              <div>
                <Box className="flex items-center gap-3 mb-4">
                  <CreditCardIcon className="text-black" />
                  <Typography variant="h6" className="font-semibold text-black">
                    Seleccionar Tarjeta
                  </Typography>
                </Box>

                <Box sx={{ 
                  '& .MuiFormControl-root': {
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: "rgba(248, 250, 252, 0.8)",
                      borderRadius: "12px",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        backgroundColor: "rgba(248, 250, 252, 1)",
                        transform: "translateY(-1px)",
                        boxShadow: "0 4px 12px rgba(5, 142, 208, 0.15)",
                      },
                      "&.Mui-focused": {
                        backgroundColor: "white",
                        boxShadow: "0 6px 20px rgba(5, 142, 208, 0.25)",
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: '#64748b',
                      '&.Mui-focused': {
                        color: '#058ED0',
                      },
                      // Posicionamiento correcto del label como en TextField
                      transform: 'translate(14px, 16px) scale(1)',
                      '&.MuiInputLabel-shrink': {
                        transform: 'translate(14px, -9px) scale(0.75)',
                        backgroundColor: 'white',
                        padding: '0 8px',
                      },
                    },
                    '& .MuiSelect-select': {
                      paddingTop: '16px',
                      paddingBottom: '16px',
                    },
                  }
                }}>
                  <FormControl fullWidth>
                    <InputLabel>
                      Elige una tarjeta
                    </InputLabel>
                    <Select
                      value={selectedTarjeta?.idmetodo || ''}
                      onChange={handleTarjetaChange}
                    >
                    {tarjetas.map((tarjeta) => (
                      <MenuItem key={tarjeta.idmetodo} value={tarjeta.idmetodo}>
                        <Box className="flex items-center justify-between w-full">
                          <Box className="flex items-center gap-3">
                            {/* Icono del banco */}
                            {tarjeta.banco === 'Visa' ? (
                              <Chip 
                                label="VISA" 
                                size="small" 
                                sx={{ 
                                  bgcolor: 'rgb(37, 99, 235)', 
                                  color: 'white', 
                                  fontWeight: 'bold',
                                  fontSize: '11px'
                                }} 
                              />
                            ) : (
                              <Box className="flex">
                                <Box className="w-3 h-3 bg-red-500 rounded-full"></Box>
                                <Box className="w-3 h-3 bg-yellow-400 rounded-full -ml-1"></Box>
                              </Box>
                            )}
                            <Box>
                              <Typography variant="body2" className="font-medium text-gray-800">
                                {tarjeta.nombre_tarjeta}
                              </Typography>
                              <Typography variant="caption" className="text-gray-500">
                                ••••{tarjeta.numerotarjeta.slice(-4)}
                              </Typography>
                            </Box>
                          </Box>
                          <Box className="text-right">
                            <Typography variant="caption" className="text-gray-500">
                              {tarjeta.banco} • {tarjeta.estilo_tarjeta}
                            </Typography>
                            {tarjeta.saldo !== undefined && (
                              <Typography variant="body2" className="font-semibold text-green-600">
                                {formatSaldo(tarjeta.saldo)}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </MenuItem>
                    ))}
                    </Select>
                  </FormControl>
                </Box>
              </div>

              {/* Vista detallada de la tarjeta seleccionada */}
              {selectedTarjeta && (
                <div>
                  <Box className="flex items-center gap-3 mb-6">
                    <AccountBalanceWallet className="text-black" />
                    <Typography variant="h6" className="font-semibold text-black">
                      Detalles de la Tarjeta
                    </Typography>
                  </Box>

                  <Paper 
                    elevation={4}
                    sx={{
                      p: { xs: 2, sm: 3, md: 4 },
                      borderRadius: '20px',
                      background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                      border: '1px solid rgba(226, 232, 240, 0.8)'
                    }}
                  >

                  <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8 lg:gap-10">
                    {/* Vista de tarjeta */}
                    <div className="flex justify-center items-center w-full">
                      <div className="w-full max-w-[450px] h-auto">
                        <CreditCard
                          cardNumber={maskCardNumber(selectedTarjeta.numerotarjeta)}
                          cardHolder={selectedTarjeta.titular || 'TITULAR'}
                          expiryDate={(() => {
                            try {
                              const date = new Date(selectedTarjeta.fechavencimiento);
                              const month = (date.getMonth() + 1).toString().padStart(2, '0');
                              const year = date.getFullYear().toString().slice(-2);
                              return `${month}/${year}`;
                            } catch (error) {
                              return '12/99';
                            }
                          })()}
                          cvv="•••"
                          cardType={selectedTarjeta.banco.toLowerCase() as CardType}
                          cardStyle={selectedTarjeta.estilo_tarjeta as CardStyle}
                          flipped={false}
                        />
                      </div>
                    </div>
                    
                    {/* Información detallada */}
                    <div className="space-y-4">
                      <Box>
                        <Typography variant="subtitle2" className="font-semibold text-gray-600 mb-1">
                          Nombre de la tarjeta
                        </Typography>
                        <Typography variant="body1" className="text-gray-800 font-medium">
                          {selectedTarjeta.nombre_tarjeta}
                        </Typography>
                      </Box>
                      
                      <Box>
                        <Typography variant="subtitle2" className="font-semibold text-gray-600 mb-1">
                          Titular
                        </Typography>
                        <Typography variant="body1" className="text-gray-800">
                          {selectedTarjeta.titular}
                        </Typography>
                      </Box>
                      
                      <Box>
                        <Typography variant="subtitle2" className="font-semibold text-gray-600 mb-1">
                          Banco y Estilo
                        </Typography>
                        <div className="flex items-center gap-2">
                          {selectedTarjeta.banco === 'Visa' ? (
                            <Chip 
                              label="VISA" 
                              size="small" 
                              sx={{ 
                                bgcolor: 'rgb(37, 99, 235)', 
                                color: 'white', 
                                fontWeight: 'bold',
                                fontSize: '12px'
                              }} 
                            />
                          ) : (
                            <Chip 
                              label="MASTERCARD" 
                              size="small" 
                              sx={{ 
                                bgcolor: 'rgb(255, 95, 109)', 
                                color: 'white', 
                                fontWeight: 'bold',
                                fontSize: '11px'
                              }} 
                            />
                          )}
                          <Typography variant="body2" className="text-gray-600 capitalize">
                            {selectedTarjeta.estilo_tarjeta}
                          </Typography>
                        </div>
                      </Box>

                      {selectedTarjeta.saldo !== undefined && (
                        <Box className="bg-green-50 rounded-xl p-4 border border-green-200">
                          <Typography variant="subtitle2" className="font-semibold text-green-700 mb-1">
                            Saldo Disponible
                          </Typography>
                          <Typography variant="h5" className="font-bold text-green-800">
                            {formatSaldo(selectedTarjeta.saldo)}
                          </Typography>
                        </Box>
                      )}

                      {/* Botones de acción */}
                      <div className="flex gap-3 mt-6">
                        <button
                          onClick={openDeleteConfirmation}
                          disabled={deletingTarjeta}
                          className={cn(
                            "px-6 py-3 bg-red-600 hover:bg-red-700 text-white",
                            "font-semibold rounded-xl transition-all duration-200",
                            "disabled:opacity-50 disabled:cursor-not-allowed",
                            "flex items-center justify-center gap-2",
                            "border border-red-600 hover:border-red-700"
                          )}
                        >
                          {deletingTarjeta ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              Eliminando...
                            </>
                          ) : (
                            <>
                              <DeleteIcon sx={{ fontSize: 18 }} />
                              Eliminar
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </Paper>
                </div>
              )}
            </div>
          )}
        </>
      )}
      
      {/* Mobile buttons - stacked below content */}
      <div className="md:hidden mt-6 grid grid-cols-1 gap-3">
        <button
          onClick={() => router.push('/tarjetas')}
          className={cn(
            "w-full px-4 py-3 bg-blue-600",
            "hover:bg-blue-700",
            "text-white font-medium rounded-xl",
            "transition-colors duration-200",
            "flex items-center justify-center gap-2"
          )}
        >
          <Icon name="Add" sx={{ fontSize: 20 }} />
          Agregar Tarjeta
        </button>
        <button
          onClick={() => router.push('/agregar-saldo')}
          className={cn(
            "w-full px-4 py-3 bg-green-600",
            "hover:bg-green-700",
            "text-white font-medium rounded-xl",
            "transition-colors duration-200",
            "flex items-center justify-center gap-2"
          )}
        >
          <Icon name="AttachMoney" sx={{ fontSize: 20 }} />
          Agregar Saldo
        </button>
      </div>

      {/* Dialog de confirmación para eliminar */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600, color: 'rgb(239, 68, 68)' }}>
          <DeleteIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Confirmar Eliminación
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ fontSize: '16px', lineHeight: 1.6 }}>
            ¿Estás seguro de que quieres eliminar la tarjeta{' '}
            <strong>{selectedTarjeta?.nombre_tarjeta}</strong> terminada en{' '}
            <strong>****{selectedTarjeta?.numerotarjeta.slice(-4)}</strong>?
            <br />
            <br />
            <span style={{ color: 'rgb(239, 68, 68)', fontWeight: 500 }}>
              Esta acción no se puede deshacer.
            </span>
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={() => setOpenDeleteDialog(false)}
            sx={{ 
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleDeleteTarjeta}
            variant="contained"
            disabled={deletingTarjeta}
            sx={{
              borderRadius: '8px',
              bgcolor: 'rgb(239, 68, 68)',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': {
                bgcolor: 'rgb(220, 38, 38)'
              }
            }}
          >
            {deletingTarjeta ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notificación flotante */}
      <Snackbar
        open={notification.open}
        autoHideDuration={4000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseNotification}
          severity={notification.severity}
          sx={{
            width: '100%',
            borderRadius: '12px',
            fontWeight: 500
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </div>
  );
}