"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CreditCard, { CardType, CardStyle } from '../../src/components/CreditCard';
import { useAuth } from '../../src/contexts/AuthContext';
import TarjetasService from '../../src/services/TarjetasService';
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
  Chip
} from '@mui/material';
import { CreditCardOutlined, PersonOutlined, LockOutlined, EventOutlined } from '@mui/icons-material';

export default function TarjetasPage() {
  const router = useRouter();
  const { user, token, isAuthenticated, isCliente } = useAuth();
  
  const [cardType, setCardType] = useState<CardType>('mastercard');
  const [cardStyle, setCardStyle] = useState<CardStyle>('clasico');
  
  const [cardData, setCardData] = useState({
    cardName: '',
    cardNumber: '',
    cardHolder: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: ''
  });

  // Auto-rellenar el nombre del titular con datos del usuario
  useEffect(() => {
    if (user && user.nombre && user.apellido) {
      const fullName = `${user.nombre} ${user.apellido}`.toUpperCase();
      setCardData(prev => ({
        ...prev,
        cardHolder: fullName,
        cardName: cardType === 'visa' ? 'Mi Visa' : 'Mi Mastercard'
      }));
    }
  }, [user, cardType]);
  
  const [focusedField, setFocusedField] = useState<string>('');
  const [isFlipped, setIsFlipped] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  
  // Estados para funcionalidad de agregar saldo
  const [showAddBalance, setShowAddBalance] = useState(false);
  const [balanceAmount, setBalanceAmount] = useState<string>('');
  const [balanceErrors, setBalanceErrors] = useState<string>('');
  const [isAddingBalance, setIsAddingBalance] = useState(false);

  // Auto-detectar tipo de tarjeta basado en el número
  useEffect(() => {
    const firstDigit = cardData.cardNumber.replace(/\s/g, '')[0];
    if (firstDigit === '4') {
      setCardType('visa');
    } else if (firstDigit === '5') {
      setCardType('mastercard');
    }
  }, [cardData.cardNumber]);

  // Formatear número de tarjeta
  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '').replace(/\D/g, '');
    const limited = cleaned.substring(0, 16);
    const formatted = limited.replace(/(.{4})/g, '$1 ').trim();
    return formatted;
  };

  // Formatear mes/año
  const formatMonthYear = (value: string, isMonth: boolean) => {
    const cleaned = value.replace(/\D/g, '');
    if (isMonth) {
      const limited = cleaned.substring(0, 2);
      if (parseInt(limited) > 12) return '12';
      return limited;
    } else {
      return cleaned.substring(0, 2);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setErrors(prev => ({ ...prev, [field]: '' }));
    
    switch (field) {
      case 'cardName':
        setCardData(prev => ({ ...prev, cardName: value }));
        break;
      case 'cardNumber':
        setCardData(prev => ({ ...prev, cardNumber: formatCardNumber(value) }));
        break;
      case 'cardHolder':
        const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/;
        if (namePattern.test(value)) {
          setCardData(prev => ({ ...prev, cardHolder: value.toUpperCase() }));
        }
        break;
      case 'expiryMonth':
        setCardData(prev => ({ ...prev, expiryMonth: formatMonthYear(value, true) }));
        break;
      case 'expiryYear':
        setCardData(prev => ({ ...prev, expiryYear: formatMonthYear(value, false) }));
        break;
      case 'cvv':
        const cvvValue = value.replace(/\D/g, '').substring(0, 3);
        setCardData(prev => ({ ...prev, cvv: cvvValue }));
        break;
    }
  };

  const handleFocus = (field: string) => {
    setFocusedField(field);
    if (field === 'cvv') {
      setIsFlipped(true);
    } else {
      setIsFlipped(false);
    }
  };

  const handleBlur = () => {
    setFocusedField('');
    setIsFlipped(false);
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    
    // Validar nombre de tarjeta
    if (!cardData.cardName || cardData.cardName.trim().length < 2) {
      newErrors.cardName = 'Nombre de la tarjeta requerido (mínimo 2 caracteres)';
    } else if (cardData.cardName.length > 50) {
      newErrors.cardName = 'Nombre muy largo (máximo 50 caracteres)';
    }
    
    // Validar número de tarjeta
    const cardNumber = cardData.cardNumber.replace(/\s/g, '');
    if (!cardNumber || cardNumber.length !== 16) {
      newErrors.cardNumber = 'Número de tarjeta debe tener exactamente 16 dígitos';
    } else if (!/^\d{16}$/.test(cardNumber)) {
      newErrors.cardNumber = 'Solo se permiten números';
    } else {
      // Validar que el primer dígito coincida con el tipo de tarjeta
      const firstDigit = cardNumber[0];
      if (cardType === 'visa' && firstDigit !== '4') {
        newErrors.cardNumber = 'Las tarjetas Visa deben comenzar con 4';
      } else if (cardType === 'mastercard' && firstDigit !== '5') {
        newErrors.cardNumber = 'Las tarjetas Mastercard deben comenzar con 5';
      }
    }
    
    // Validar nombre del titular
    if (!cardData.cardHolder || cardData.cardHolder.trim().length < 2) {
      newErrors.cardHolder = 'Nombre del titular requerido';
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(cardData.cardHolder)) {
      newErrors.cardHolder = 'Solo se permiten letras y espacios';
    } else if (cardData.cardHolder.length > 100) {
      newErrors.cardHolder = 'Nombre muy largo (máximo 100 caracteres)';
    }
    
    // Validar mes
    const month = parseInt(cardData.expiryMonth);
    if (!cardData.expiryMonth || isNaN(month) || month < 1 || month > 12) {
      newErrors.expiryMonth = 'Mes inválido (01-12)';
    }
    
    // Validar año
    const currentYear = new Date().getFullYear() % 100; // Últimos 2 dígitos del año actual
    const year = parseInt(cardData.expiryYear);
    if (!cardData.expiryYear || isNaN(year) || year < currentYear) {
      newErrors.expiryYear = `Año inválido (mínimo ${currentYear})`;
    } else if (year > currentYear + 10) {
      newErrors.expiryYear = 'Año muy lejano (máximo 10 años)';
    }
    
    // Validar CVV
    if (!cardData.cvv || cardData.cvv.length !== 3) {
      newErrors.cvv = 'CVV debe tener exactamente 3 dígitos';
    } else if (!/^\d{3}$/.test(cardData.cvv)) {
      newErrors.cvv = 'CVV solo debe contener números';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    // Verificar que el usuario esté autenticado y sea cliente
    const clienteId = user?.idcliente || user?.id;
    if (!user || user.rol !== 'cliente' || !clienteId) {
      setErrorMessage('Debe estar autenticado como cliente para agregar tarjetas');
      return;
    }
    
    setIsLoading(true);
    setErrorMessage('');
    
    try {
      // Preparar datos para la API
      const tarjetaData = {
        idcliente: typeof clienteId === 'string' ? parseInt(clienteId) : clienteId,
        nombre_tarjeta: cardData.cardName.trim(),
        numerotarjeta: cardData.cardNumber.replace(/\s/g, ''), // Remover espacios
        fechavencimiento: `${cardData.expiryMonth}/${cardData.expiryYear}`,
        titular: cardData.cardHolder.trim(),
        banco: cardType === 'visa' ? 'Visa' : 'Mastercard',
        cvv: cardData.cvv,
        estilo_tarjeta: cardStyle as string
      };
      
      const response = await TarjetasService.crearTarjeta(tarjetaData);
      
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        router.back();
      }, 2000);
      
    } catch (error: any) {
      setErrorMessage(error.message || 'Error al guardar la tarjeta. Intente nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  // Función para validar y agregar saldo
  const validateBalance = () => {
    const amount = parseFloat(balanceAmount);
    if (!balanceAmount || isNaN(amount)) {
      setBalanceErrors('Ingrese un monto válido');
      return false;
    }
    if (amount <= 0) {
      setBalanceErrors('El monto debe ser mayor a cero');
      return false;
    }
    if (amount > 10000) {
      setBalanceErrors('El monto máximo es $10,000');
      return false;
    }
    setBalanceErrors('');
    return true;
  };

  const handleAddBalance = async () => {
    if (!validateBalance()) return;

    // Redirigir a la página de gestión de tarjetas para agregar saldo
    setBalanceErrors('Primero debe crear la tarjeta. Después podrá gestionar el saldo desde "Mis Tarjetas"');
  };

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
                  Agregar Tarjeta
                </Typography>
                <Typography variant="body2" className="text-gray-600">
                  Configura tu nuevo método de pago
                </Typography>
              </Box>
            </Box>
            
            <Button
              variant="outlined"
              onClick={() => router.push('/mis-tarjetas')}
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
              Ver Mis Tarjetas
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
                  <Box>
                    <Typography variant="h6" className="font-semibold text-gray-800">
                      Vista Previa
                    </Typography>
                    <Typography variant="body2" className="text-gray-600">
                      Así se verá tu tarjeta
                    </Typography>
                  </Box>
                </Box>
                
                <Box className="flex justify-center mb-8">
                  <CreditCard
                    cardNumber={cardData.cardNumber}
                    cardHolder={cardData.cardHolder}
                    expiryDate={`${cardData.expiryMonth}/${cardData.expiryYear}`}
                    cvv={cardData.cvv}
                    cardType={cardType}
                    cardStyle={cardStyle}
                    flipped={isFlipped}
                  />
                </Box>
                
                {/* Estilos de tarjeta */}
                <Box>
                  <Typography variant="subtitle1" className="font-medium text-gray-800 mb-4">
                    Estilo de tarjeta
                  </Typography>
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {(['clasico', 'neon', 'minimalista', 'degradado'] as CardStyle[]).map((style) => (
                      <div key={style}>
                        <Button
                          fullWidth
                          variant={cardStyle === style ? "contained" : "outlined"}
                          onClick={() => setCardStyle(style)}
                          sx={{
                            py: 1.5,
                            borderRadius: '12px',
                            textTransform: 'capitalize',
                            fontWeight: 600,
                            ...(cardStyle === style ? {
                              bgcolor: 'rgb(37, 99, 235)',
                              '&:hover': { bgcolor: 'rgb(29, 78, 216)' }
                            } : {
                              borderColor: 'rgb(226, 232, 240)',
                              color: 'rgb(71, 85, 105)',
                              '&:hover': { 
                                borderColor: 'rgb(148, 163, 184)',
                                bgcolor: 'rgba(241, 245, 249, 0.5)'
                              }
                            })
                          }}
                        >
                          {style}
                        </Button>
                      </div>
                    ))}
                  </div>
                  
                  {/* Sección para agregar saldo */}
                  <Box>
                    <Typography variant="subtitle1" className="font-medium text-gray-800 mb-4">
                      Agregar Saldo
                    </Typography>
                    {!showAddBalance ? (
                      <Button
                        fullWidth
                        variant="outlined"
                        onClick={() => setShowAddBalance(true)}
                        sx={{
                          py: 2,
                          borderRadius: '12px',
                          borderColor: 'rgb(34, 197, 94)',
                          color: 'rgb(34, 197, 94)',
                          fontWeight: 600,
                          '&:hover': {
                            bgcolor: 'rgba(34, 197, 94, 0.05)',
                            borderColor: 'rgb(34, 197, 94)'
                          }
                        }}
                      >
                        + Añadir Saldo a la Tarjeta
                      </Button>
                    ) : (
                      <Box className="space-y-3">
                        <TextField
                          label="Monto a agregar"
                          value={balanceAmount}
                          onChange={(e) => {
                            setBalanceAmount(e.target.value);
                            setBalanceErrors('');
                          }}
                          placeholder="100.00"
                          error={!!balanceErrors}
                          helperText={balanceErrors}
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
                          sx={getTextFieldStyles('base', !!balanceErrors)}
                        />
                        <Box className="grid grid-cols-2 gap-3">
                          <Button
                            variant="outlined"
                            onClick={() => {
                              setShowAddBalance(false);
                              setBalanceAmount('');
                              setBalanceErrors('');
                            }}
                            sx={{
                              py: 1.5,
                              borderRadius: '12px',
                              borderColor: 'rgb(107, 114, 128)',
                              color: 'rgb(107, 114, 128)',
                              '&:hover': {
                                borderColor: 'rgb(75, 85, 99)',
                                color: 'rgb(75, 85, 99)'
                              }
                            }}
                          >
                            Cancelar
                          </Button>
                          <Button
                            variant="contained"
                            onClick={handleAddBalance}
                            disabled={isAddingBalance}
                            sx={{
                              py: 1.5,
                              borderRadius: '12px',
                              bgcolor: 'rgb(34, 197, 94)',
                              '&:hover': { bgcolor: 'rgb(22, 163, 74)' },
                              '&:disabled': { bgcolor: 'rgb(156, 163, 175)' }
                            }}
                          >
                            {isAddingBalance ? 'Agregando...' : 'Confirmar'}
                          </Button>
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Box>
              </Paper>
            </div>

            {/* Formulario - Right Column */}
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
                  <Box>
                    <Typography variant="h6" className="font-semibold text-gray-800">
                      Datos de la Tarjeta
                    </Typography>
                    <Typography variant="body2" className="text-gray-600">
                      Completa la información requerida
                    </Typography>
                  </Box>
                </Box>
                
                <Box component="form" onSubmit={handleSubmit} className="space-y-6">
                  {/* Tipo de tarjeta */}
                  <Box className="mb-8">
                    <FormControl component="fieldset" className="w-full">
                      <FormLabel component="legend" className="text-gray-700 font-medium mb-2">
                        Tipo de tarjeta
                      </FormLabel>
                    <RadioGroup
                      row
                      value={cardType}
                      onChange={(e) => setCardType(e.target.value as CardType)}
                      className="gap-4"
                    >
                      <FormControlLabel
                        value="visa"
                        control={<Radio />}
                        label={
                          <Box className="flex items-center gap-2">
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
                            <Typography variant="body2">Visa</Typography>
                          </Box>
                        }
                        sx={{
                          bgcolor: cardType === 'visa' ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                          borderRadius: '12px',
                          p: 1,
                          m: 0,
                          border: cardType === 'visa' ? '2px solid rgb(59, 130, 246)' : '2px solid rgb(226, 232, 240)',
                          transition: 'all 0.2s',
                          '&:hover': {
                            bgcolor: 'rgba(59, 130, 246, 0.05)',
                            borderColor: 'rgb(148, 163, 184)'
                          }
                        }}
                      />
                      <FormControlLabel
                        value="mastercard"
                        control={<Radio />}
                        label={
                          <Box className="flex items-center gap-2">
                            <Box className="flex">
                              <Box className="w-3 h-3 bg-red-500 rounded-full"></Box>
                              <Box className="w-3 h-3 bg-yellow-400 rounded-full -ml-1"></Box>
                            </Box>
                            <Typography variant="body2">Mastercard</Typography>
                          </Box>
                        }
                        sx={{
                          bgcolor: cardType === 'mastercard' ? 'rgba(249, 115, 22, 0.1)' : 'transparent',
                          borderRadius: '12px',
                          p: 1,
                          m: 0,
                          border: cardType === 'mastercard' ? '2px solid rgb(249, 115, 22)' : '2px solid rgb(226, 232, 240)',
                          transition: 'all 0.2s',
                          '&:hover': {
                            bgcolor: 'rgba(249, 115, 22, 0.05)',
                            borderColor: 'rgb(148, 163, 184)'
                          }
                        }}
                      />
                    </RadioGroup>
                    </FormControl>
                  </Box>

                  {/* Nombre de la tarjeta */}
                  <Box className="mb-6">
                    <TextField
                      label="Nombre de la tarjeta"
                      value={cardData.cardName}
                      onChange={(e) => handleInputChange('cardName', e.target.value)}
                      onFocus={() => handleFocus('cardName')}
                      onBlur={handleBlur}
                      placeholder="Mi Tarjeta Personal"
                      error={!!errors.cardName}
                      helperText={errors.cardName}
                      fullWidth
                      variant="outlined"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <CreditCardOutlined style={{ color: '#6B7280' }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={getTextFieldStyles('base', !!errors.cardName)}
                    />
                  </Box>

                  {/* Nombre completo */}
                  <Box className="mb-6">
                    <TextField
                      label="Nombre completo del titular"
                      value={cardData.cardHolder}
                      onChange={(e) => handleInputChange('cardHolder', e.target.value)}
                      onFocus={() => handleFocus('cardHolder')}
                      onBlur={handleBlur}
                      placeholder="SAMUEL HERRERA"
                      error={!!errors.cardHolder}
                      helperText={errors.cardHolder}
                      fullWidth
                      variant="outlined"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonOutlined style={{ color: '#6B7280' }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={getTextFieldStyles('base', !!errors.cardHolder)}
                    />
                  </Box>

                  {/* Número de tarjeta */}
                  <Box className="mb-6">
                    <TextField
                      label="Número de tarjeta"
                      value={cardData.cardNumber}
                      onChange={(e) => handleInputChange('cardNumber', e.target.value)}
                      onFocus={() => handleFocus('cardNumber')}
                      onBlur={handleBlur}
                      placeholder="1234 1234 1234 1234"
                      error={!!errors.cardNumber}
                      helperText={errors.cardNumber}
                      fullWidth
                      variant="outlined"
                      inputProps={{ maxLength: 19 }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <CreditCardOutlined style={{ color: '#6B7280' }} />
                          </InputAdornment>
                        ),
                        style: { fontFamily: 'monospace' }
                      }}
                      sx={getTextFieldStyles('base', !!errors.cardNumber)}
                    />
                  </Box>

                  {/* Fecha de expiración y CVV */}
                  <Box className="mb-6">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <TextField
                          label="Mes"
                          value={cardData.expiryMonth}
                          onChange={(e) => handleInputChange('expiryMonth', e.target.value)}
                          onFocus={() => handleFocus('expiryMonth')}
                          onBlur={handleBlur}
                          placeholder="12"
                          error={!!errors.expiryMonth}
                          helperText={errors.expiryMonth}
                          fullWidth
                          variant="outlined"
                          inputProps={{ maxLength: 2 }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <EventOutlined style={{ color: '#6B7280' }} />
                              </InputAdornment>
                            ),
                            style: { fontFamily: 'monospace', textAlign: 'center' }
                          }}
                          sx={getTextFieldStyles('base', !!errors.expiryMonth)}
                        />
                      </div>
                      <div>
                        <TextField
                          label="Año"
                          value={cardData.expiryYear}
                          onChange={(e) => handleInputChange('expiryYear', e.target.value)}
                          onFocus={() => handleFocus('expiryYear')}
                          onBlur={handleBlur}
                          placeholder="25"
                          error={!!errors.expiryYear}
                          helperText={errors.expiryYear}
                          fullWidth
                          variant="outlined"
                          inputProps={{ maxLength: 2 }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <EventOutlined style={{ color: '#6B7280' }} />
                              </InputAdornment>
                            ),
                            style: { fontFamily: 'monospace', textAlign: 'center' }
                          }}
                          sx={getTextFieldStyles('base', !!errors.expiryYear)}
                        />
                      </div>
                      <div>
                        <TextField
                          label="CVV"
                          type="password"
                          value={cardData.cvv}
                          onChange={(e) => handleInputChange('cvv', e.target.value)}
                          onFocus={() => handleFocus('cvv')}
                          onBlur={handleBlur}
                          placeholder="•••"
                          error={!!errors.cvv}
                          helperText={errors.cvv}
                          fullWidth
                          variant="outlined"
                          inputProps={{ maxLength: 3 }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <LockOutlined style={{ color: '#6B7280' }} />
                              </InputAdornment>
                            ),
                            style: { fontFamily: 'monospace', textAlign: 'center' }
                          }}
                          sx={getTextFieldStyles('base', !!errors.cvv)}
                        />
                      </div>
                    </div>
                  </Box>

                  {/* Mensaje de error */}
                  {errorMessage && (
                    <Alert severity="error" sx={{ borderRadius: '12px' }}>
                      {errorMessage}
                    </Alert>
                  )}

                  {/* Botón submit */}
                  <Button
                    type="submit"
                    disabled={isLoading}
                    fullWidth
                    variant="contained"
                    size="large"
                    sx={{
                      py: 2,
                      borderRadius: '12px',
                      fontSize: '1.125rem',
                      fontWeight: 600,
                      bgcolor: '#1976d2',
                      '&:hover': {
                        bgcolor: '#1565c0',
                      },
                      '&:disabled': {
                        bgcolor: '#9ca3af',
                        cursor: 'not-allowed',
                      },
                    }}
                  >
                    {isLoading ? 'Guardando...' : 'Añadir Tarjeta'}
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
          ✓ {cardData.cardName || 'Tarjeta'} agregada exitosamente
        </Alert>
      )}
    </Box>
  );
}