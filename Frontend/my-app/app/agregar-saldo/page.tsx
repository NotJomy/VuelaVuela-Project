"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../src/contexts/AuthContext';
import TarjetasService from '../../src/services/TarjetasService';
import CreditCard, { CardType, CardStyle } from '../../src/components/CreditCard';
import { Icon } from '../../src/components';
import { cn, TailwindStyles, getTextFieldStyles } from '../../src/styles/tailwind-components';
import {
  TextField,
  Button,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  InputAdornment,
  Alert,
  Box,
  Paper,
  Typography,
  Grid,
  Chip,
  Divider,
  Card,
  CardContent
} from '@mui/material';
import { 
  CreditCardOutlined, 
  AccountBalanceWalletOutlined, 
  AttachMoneyOutlined,
  CheckCircleOutlined 
} from '@mui/icons-material';

interface SavedCard {
  idmetodo: number;
  nombre_tarjeta: string;
  numerotarjeta: string; // Número completo de la tarjeta (16 dígitos)
  titular: string;
  banco: string;
  saldo: number;
  estilo_tarjeta: string;
  fechavencimiento: string;
}

export default function AgregarSaldoPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  
  // Estado para las tarjetas del usuario
  const [savedCards, setSavedCards] = useState<SavedCard[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [errorCards, setErrorCards] = useState<string>('');

  // Estado para la tarjeta seleccionada y UI
  const [selectedCard, setSelectedCard] = useState<SavedCard | null>(null);
  const [amountToAdd, setAmountToAdd] = useState<string>('');
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Montos predefinidos para selección rápida
  const quickAmounts = [50000, 100000, 200000, 500000];

  // Cargar tarjetas del usuario al montar el componente
  useEffect(() => {
    if (user && isAuthenticated) {
      loadUserCards();
    }
  }, [user, isAuthenticated]);

  const loadUserCards = async () => {
    try {
      setLoadingCards(true);
      setErrorCards('');
      
      const clienteId = user?.idcliente || user?.id;
      
      if (!clienteId) {
        const errorMsg = 'No se pudo obtener el ID del cliente';
        setErrorCards(errorMsg);
        setLoadingCards(false);
        return;
      }
      
      const response = await TarjetasService.obtenerTarjetas(
        typeof clienteId === 'string' ? parseInt(clienteId) : clienteId
      );
      
      if (response.success && response.data) {
        // Filtrado de tarjetas válidas
        const validCards = response.data.filter((tarjeta: any) => {
          const hasId = !!tarjeta.idmetodo;
          const hasNumber = !!tarjeta.numerotarjeta && 
                           (typeof tarjeta.numerotarjeta === 'string') &&
                           tarjeta.numerotarjeta.length > 0;
          const hasSaldo = typeof tarjeta.saldo !== 'undefined' && tarjeta.saldo !== null;
          
          return hasId && hasNumber && hasSaldo;
        });
        
        setSavedCards(validCards);
      } else {
        const errorMsg = 'No se pudieron cargar las tarjetas';
        setErrorCards(errorMsg);
      }
    } catch (error: any) {
      const errorMsg = error.message || 'Error al cargar las tarjetas';
      setErrorCards(errorMsg);
    } finally {
      setLoadingCards(false);
    }
  };

  // Seleccionar la primera tarjeta por defecto
  useEffect(() => {
    if (savedCards.length > 0 && !selectedCard) {
      setSelectedCard(savedCards[0]);
    }
  }, [savedCards, selectedCard]);

  // Funciones auxiliares para adaptar los datos
  const getCardType = (banco: string | undefined | null): CardType => {
    if (!banco || typeof banco !== 'string') {
      return 'visa'; // valor por defecto
    }
    return banco.toLowerCase() === 'visa' ? 'visa' : 'mastercard';
  };

  const getCardStyle = (estilo: string | undefined | null): CardStyle => {
    if (!estilo || typeof estilo !== 'string') {
      return 'clasico'; // valor por defecto
    }
    const validStyles: CardStyle[] = ['clasico', 'neon', 'minimalista', 'degradado'];
    return validStyles.includes(estilo as CardStyle) ? (estilo as CardStyle) : 'clasico';
  };

  const getLastFourDigits = (numeroTarjeta: string | undefined | null): string => {
    if (!numeroTarjeta || typeof numeroTarjeta !== 'string') {
      return '0000';
    }
    
    // Si viene censurado del backend, extraer solo números
    if (numeroTarjeta.includes('*')) {
      const digits = numeroTarjeta.replace(/[^0-9]/g, '');
      return digits.length >= 4 ? digits.slice(-4) : digits.padStart(4, '0');
    }
    
    // Si es un número completo (16 dígitos), tomar los últimos 4
    if (numeroTarjeta.length === 16 && /^\d{16}$/.test(numeroTarjeta)) {
      return numeroTarjeta.slice(-4);
    }
    
    // Fallback: tomar los últimos 4 caracteres
    return numeroTarjeta.slice(-4).replace(/[^0-9]/g, '').padStart(4, '0');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(amount);
  };

  const handleAmountChange = (value: string) => {
    // Solo permitir números y punto decimal
    const cleanedValue = value.replace(/[^0-9.]/g, '');
    
    // Evitar múltiples puntos decimales
    const parts = cleanedValue.split('.');
    if (parts.length > 2) {
      return;
    }
    
    // Limitar a 2 decimales
    if (parts[1] && parts[1].length > 2) {
      return;
    }
    
    setAmountToAdd(cleanedValue);
    
    // Limpiar errores
    if (errors.amount) {
      setErrors(prev => ({ ...prev, amount: '' }));
    }
  };

  const handleQuickAmount = (amount: number) => {
    setAmountToAdd(amount.toString());
    setErrors(prev => ({ ...prev, amount: '' }));
  };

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

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    if (!selectedCard) {
      newErrors.card = 'Debe seleccionar una tarjeta';
    }
    
    if (!amountToAdd || amountToAdd.trim() === '') {
      newErrors.amount = 'Debe ingresar una cantidad';
    } else {
      const amount = parseFloat(amountToAdd);
      if (isNaN(amount) || amount <= 0) {
        newErrors.amount = 'La cantidad debe ser mayor a 0';
      } else if (amount > 1000000000) {
        newErrors.amount = 'La cantidad no puede exceder $1,000,000,000';
      } else if (amount < 1000) {
        newErrors.amount = 'La cantidad mínima es $1,000';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setErrors(prev => ({ ...prev, submit: '' }));
    
    try {
      if (!selectedCard) {
        throw new Error('No se ha seleccionado una tarjeta');
      }

      const amount = parseFloat(amountToAdd);

      // Llamar al servicio para agregar saldo
      await TarjetasService.agregarSaldo(selectedCard.idmetodo, amount);
      
      // Recargar las tarjetas para obtener el saldo actualizado
      await loadUserCards();
      
      setShowSuccess(true);
      setAmountToAdd('');
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
      
    } catch (error: any) {
      console.error('Error agregando saldo:', error);
      setErrors({ submit: error.message || 'Error al agregar saldo. Intente nuevamente.' });
    } finally {
      setLoading(false);
    }
  };

  // Mostrar estado de carga si no hay usuario autenticado
  if (!isAuthenticated || !user) {
    return (
      <Box className={cn(
        "min-h-screen w-full",
        "bg-gradient-to-br from-blue-100 via-blue-300 to-blue-500",
        "flex items-center justify-center p-4"
      )}>
        <Paper 
          elevation={24}
          sx={{
            borderRadius: '24px',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            p: 4,
            textAlign: 'center'
          }}
        >
          <Typography variant="h5" className="font-semibold text-blue-700 mb-4">
            Debe iniciar sesión
          </Typography>
          <Button
            onClick={() => router.back()}
            variant="outlined"
            sx={{
              borderRadius: '12px',
              borderColor: '#1976d2',
              color: '#1976d2',
              '&:hover': {
                bgcolor: 'rgba(25, 118, 210, 0.05)',
                borderColor: '#1976d2'
              }
            }}
          >
            Volver
          </Button>
        </Paper>
      </Box>
    );
  }

  // Mostrar estado de carga mientras se cargan las tarjetas
  if (loadingCards) {
    return (
      <Box className={cn(
        "min-h-screen w-full",
        "bg-gradient-to-br from-blue-100 via-blue-300 to-blue-500",
        "flex items-center justify-center p-4"
      )}>
        <Paper 
          elevation={24}
          sx={{
            borderRadius: '24px',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            p: 4,
            textAlign: 'center'
          }}
        >
          <Box className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></Box>
          <Typography variant="h6" className="text-blue-700">
            Cargando tus tarjetas...
          </Typography>
        </Paper>
      </Box>
    );
  }

  // Mostrar error si no se pudieron cargar las tarjetas
  if (errorCards) {
    return (
      <Box className={cn(
        "min-h-screen w-full",
        "bg-gradient-to-br from-blue-100 via-blue-300 to-blue-500",
        "flex items-center justify-center p-4"
      )}>
        <Paper 
          elevation={24}
          sx={{
            borderRadius: '24px',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            p: 4,
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" className="font-semibold text-red-700 mb-4">
            Error al cargar tarjetas
          </Typography>
          <Typography variant="body2" className="text-gray-600 mb-4">
            {errorCards}
          </Typography>
          <Box className="space-x-4">
            <Button
              onClick={loadUserCards}
              variant="contained"
              sx={{
                borderRadius: '12px',
                bgcolor: '#1976d2',
                '&:hover': { bgcolor: '#1565c0' }
              }}
            >
              Reintentar
            </Button>
            <Button
              onClick={() => router.back()}
              variant="outlined"
              sx={{
                borderRadius: '12px',
                borderColor: '#1976d2',
                color: '#1976d2',
                '&:hover': {
                  bgcolor: 'rgba(25, 118, 210, 0.05)',
                  borderColor: '#1976d2'
                }
              }}
            >
              Volver
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  // Mostrar estado si no tiene tarjetas
  if (savedCards.length === 0) {
    return (
      <Box className={cn(
        "min-h-screen w-full",
        "bg-gradient-to-br from-blue-100 via-blue-300 to-blue-500",
        "flex items-center justify-center p-4"
      )}>
        <Paper 
          elevation={24}
          sx={{
            borderRadius: '24px',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            p: 4,
            textAlign: 'center'
          }}
        >
          <Typography variant="h5" className="font-semibold text-blue-700 mb-4">
            No tienes tarjetas registradas
          </Typography>
          <Typography variant="body1" className="text-gray-600 mb-6">
            Primero debes agregar una tarjeta para poder añadir saldo
          </Typography>
          <Box className="space-x-4">
            <Button
              onClick={() => router.push('/tarjetas')}
              variant="contained"
              sx={{
                borderRadius: '12px',
                bgcolor: '#1976d2',
                '&:hover': { bgcolor: '#1565c0' }
              }}
            >
              Agregar Tarjeta
            </Button>
            <Button
              onClick={() => router.back()}
              variant="outlined"
              sx={{
                borderRadius: '12px',
                borderColor: '#1976d2',
                color: '#1976d2',
                '&:hover': {
                  bgcolor: 'rgba(25, 118, 210, 0.05)',
                  borderColor: '#1976d2'
                }
              }}
            >
              Volver
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box className={cn(
      "min-h-screen w-full relative overflow-auto",
      "bg-gradient-to-br from-blue-100 via-blue-300 to-blue-500",
      "flex items-center justify-center p-4"
    )}>
      {/* Main Container Box */}
      <Paper 
        elevation={24}
        className="w-full max-w-7xl mx-auto overflow-hidden"
        sx={{
          borderRadius: '24px',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}
      >
        {/* Header Section */}
        <Box className="px-6 py-6 md:px-8 md:py-8 bg-white/50">
          <Box className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <Box className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-blue-100 rounded-full transition-colors duration-200"
              >
                <Icon name="ArrowBack" className="text-blue-600" />
              </button>
              
              <Box>
                <Typography variant="h4" component="h1" className="font-bold text-blue-700 mb-1">
                  Agregar Saldo
                </Typography>
                <Typography variant="body2" className="text-gray-600">
                  Gestiona el saldo de tus tarjetas
                </Typography>
              </Box>
            </Box>
            
            <Button
              variant="outlined"
              onClick={() => router.push('/tarjetas')}
              sx={{
                py: 1.5,
                px: 3,
                borderRadius: '12px',
                borderColor: '#1976d2',
                color: '#1976d2',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: 'rgba(25, 118, 210, 0.05)',
                  borderColor: '#1976d2'
                }
              }}
            >
              Gestionar Tarjetas
            </Button>
          </Box>
        </Box>

        {/* Main Content */}
        <Box className="px-6 pb-6 md:px-8 md:pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Vista previa de la tarjeta - Left Column */}
            <div>
              <Paper 
                elevation={8}
                sx={{
                  borderRadius: '20px',
                  p: 4,
                  background: 'linear-gradient(145deg, #f8fafc 0%, #f1f5f9 100%)',
                  border: '1px solid rgba(226, 232, 240, 0.8)'
                }}
              >
                <Box className="flex items-center gap-3 mb-6">
                  <AccountBalanceWalletOutlined className="text-blue-600" />
                  <Box>
                    <Typography variant="h6" className="font-semibold text-gray-800">
                      Tarjeta Seleccionada
                    </Typography>
                    <Typography variant="body2" className="text-gray-600">
                      {selectedCard?.nombre_tarjeta || 'Selecciona una tarjeta'}
                    </Typography>
                  </Box>
                </Box>
                
                {/* Selector de tarjetas */}
                <Box className="mb-6">
                  <FormControl fullWidth>
                    <FormLabel className="text-gray-700 font-medium mb-2">
                      Seleccionar tarjeta
                    </FormLabel>
                    <RadioGroup
                      value={selectedCard?.idmetodo || ''}
                      onChange={(e) => {
                        const cardId = parseInt(e.target.value);
                        const card = savedCards.find(c => c.idmetodo === cardId);
                        setSelectedCard(card || null);
                      }}
                      className="space-y-3"
                    >
                      {savedCards.map((card) => (
                        <Box key={card.idmetodo}>
                          <FormControlLabel
                            value={card.idmetodo}
                            control={<Radio />}
                            label={
                              <Box className="flex items-center justify-between w-full ml-2">
                                <Box className="flex items-center gap-3">
                                  {getCardType(card.banco) === 'visa' ? (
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
                                      {card.nombre_tarjeta}
                                    </Typography>
                                    <Typography variant="caption" className="text-gray-500">
                                      ****{getLastFourDigits(card.numerotarjeta)}
                                    </Typography>
                                  </Box>
                                </Box>
                                <Typography variant="body2" className="font-semibold text-green-600">
                                  {formatCurrency(card.saldo)}
                                </Typography>
                              </Box>
                            }
                            sx={{
                              bgcolor: selectedCard?.idmetodo === card.idmetodo ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                              borderRadius: '12px',
                              p: 2,
                              m: 0,
                              width: '100%',
                              border: selectedCard?.idmetodo === card.idmetodo ? '2px solid rgb(59, 130, 246)' : '2px solid rgb(226, 232, 240)',
                              transition: 'all 0.2s',
                              '&:hover': {
                                bgcolor: 'rgba(59, 130, 246, 0.05)',
                                borderColor: 'rgb(148, 163, 184)'
                              }
                            }}
                          />
                        </Box>
                      ))}
                    </RadioGroup>
                  </FormControl>
                </Box>
                
                {/* Vista previa de la tarjeta */}
                {selectedCard && (
                  <Box className="flex justify-center">
                    <CreditCard
                      cardNumber={maskCardNumber(selectedCard.numerotarjeta)}
                      cardHolder={selectedCard.titular}
                      expiryDate={selectedCard.fechavencimiento}
                      cvv="***"
                      cardType={getCardType(selectedCard.banco)}
                      cardStyle={getCardStyle(selectedCard.estilo_tarjeta)}
                      flipped={false}
                    />
                  </Box>
                )}
              </Paper>
            </div>

            {/* Formulario de saldo - Right Column */}
            <div>
              <Paper 
                elevation={8}
                sx={{
                  borderRadius: '20px',
                  p: 4,
                  background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                  border: '1px solid rgba(226, 232, 240, 0.8)'
                }}
              >
                <Box className="flex items-center gap-3 mb-6">
                  <AttachMoneyOutlined className="text-green-600" />
                  <Box>
                    <Typography variant="h6" className="font-semibold text-gray-800">
                      Añadir Saldo
                    </Typography>
                    <Typography variant="body2" className="text-gray-600">
                      Especifica la cantidad a agregar
                    </Typography>
                  </Box>
                </Box>
                
                <Box component="form" onSubmit={handleSubmit} className="space-y-6">
                  
                  {/* Saldo actual */}
                  {selectedCard && (
                    <Card sx={{ bgcolor: 'rgba(34, 197, 94, 0.1)', borderRadius: '16px' }}>
                      <CardContent sx={{ textAlign: 'center', py: 3 }}>
                        <Typography variant="body2" className="text-green-700 font-medium mb-2">
                          Saldo Actual
                        </Typography>
                        <Typography variant="h4" className="font-bold text-green-800">
                          {formatCurrency(selectedCard.saldo || 0)}
                        </Typography>
                      </CardContent>
                    </Card>
                  )}

                  {/* Montos rápidos */}
                  <Box>
                    <Typography variant="subtitle1" className="font-medium text-gray-800 mb-3">
                      Montos Sugeridos
                    </Typography>
                    <div className="grid grid-cols-2 gap-4">
                      {quickAmounts.map((amount) => (
                        <Button
                          key={amount}
                          fullWidth
                          variant={amountToAdd === amount.toString() ? "contained" : "outlined"}
                          onClick={() => handleQuickAmount(amount)}
                          sx={{
                            py: 1.5,
                            borderRadius: '12px',
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            ...(amountToAdd === amount.toString() ? {
                              bgcolor: 'rgb(34, 197, 94)',
                              '&:hover': { bgcolor: 'rgb(22, 163, 74)' }
                            } : {
                              borderColor: 'rgb(226, 232, 240)',
                              color: 'rgb(71, 85, 105)',
                              '&:hover': { 
                                borderColor: 'rgb(34, 197, 94)',
                                color: 'rgb(34, 197, 94)',
                                bgcolor: 'rgba(34, 197, 94, 0.05)'
                              }
                            })
                          }}
                        >
                          {formatCurrency(amount)}
                        </Button>
                      ))}
                    </div>
                  </Box>

                  {/* Monto personalizado */}
                  <Box>
                    <TextField
                      label="Monto personalizado"
                      value={amountToAdd}
                      onChange={(e) => handleAmountChange(e.target.value)}
                      placeholder="100000"
                      error={!!errors.amount}
                      helperText={errors.amount}
                      fullWidth
                      variant="outlined"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Typography variant="body2" className="text-gray-600 font-medium">
                              $
                            </Typography>
                          </InputAdornment>
                        ),
                      }}
                      sx={getTextFieldStyles('base', !!errors.amount)}
                    />
                  </Box>

                  {/* Nuevo saldo calculado */}
                  {selectedCard && amountToAdd && !isNaN(parseFloat(amountToAdd)) && parseFloat(amountToAdd) > 0 && (
                    <Card sx={{ bgcolor: 'rgba(59, 130, 246, 0.1)', borderRadius: '16px' }}>
                      <CardContent>
                        <Box className="flex justify-between items-center">
                          <Typography variant="body1" className="text-blue-800 font-medium">
                            Nuevo Saldo:
                          </Typography>
                          <Typography variant="h5" className="font-bold text-blue-900">
                            {formatCurrency((selectedCard.saldo || 0) + parseFloat(amountToAdd))}
                          </Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  )}

                  {/* Mensaje de error */}
                  {errors.submit && (
                    <Alert severity="error" sx={{ borderRadius: '12px' }}>
                      {errors.submit}
                    </Alert>
                  )}

                  {/* Botón submit */}
                  <Button
                    type="submit"
                    disabled={loading || !selectedCard}
                    fullWidth
                    variant="contained"
                    size="large"
                    sx={{
                      py: 2.5,
                      borderRadius: '12px',
                      fontSize: '1.125rem',
                      fontWeight: 600,
                      bgcolor: 'rgb(34, 197, 94)',
                      '&:hover': {
                        bgcolor: 'rgb(22, 163, 74)',
                      },
                      '&:disabled': {
                        bgcolor: '#9ca3af',
                        cursor: 'not-allowed',
                      },
                    }}
                    startIcon={loading ? (
                      <Box className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></Box>
                    ) : (
                      <CheckCircleOutlined />
                    )}
                  >
                    {loading ? 'Procesando...' : 'Añadir Saldo'}
                  </Button>
                </Box>
              </Paper>
            </div>
          </div>
        </Box>
      </Paper>

      {/* Success notification */}
      {showSuccess && (
        <Alert 
          severity="success" 
          sx={{ 
            position: 'fixed', 
            top: 16, 
            right: 16, 
            zIndex: 1300,
            borderRadius: '12px',
            minWidth: '300px'
          }}
        >
          ✓ Saldo agregado exitosamente a {selectedCard?.nombre_tarjeta}
        </Alert>
      )}
    </Box>
  );
}