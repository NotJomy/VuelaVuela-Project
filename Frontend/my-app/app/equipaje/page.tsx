"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  IconButton,
  Alert,
  Fade,
  Grow,
  Slide,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  Divider,
  CircularProgress,
} from "@mui/material";
import { styled, keyframes } from "@mui/material/styles";
import { Header } from "../../src/components";
import { useAuth } from "../../src/contexts/AuthContext";
import TarjetasService from "../../src/services/TarjetasService";

// Animaciones keyframes
const float = keyframes`
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
`;

const bounce = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
`;

const slideInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const scaleIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

// Contenedor principal con gradiente de fondo similar al diseño principal
const MainContainer = styled(Box)({
  minHeight: '100vh',
  background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 25%, #0ea5e9 50%, #06b6d4 75%, #0891b2 100%)',
  paddingTop: '100px',
  position: 'relative',
  overflow: 'hidden',
  animation: `${slideInUp} 0.8s ease-out`,
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'radial-gradient(ellipse at top, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
    pointerEvents: 'none',
  }
});

// Elementos decorativos flotantes
const FloatingElement = styled(Box)<{ delay?: number; size?: number; top?: string; left?: string }>(
  ({ delay = 0, size = 60, top = '20%', left = '10%' }) => ({
    position: 'absolute',
    width: `${size}px`,
    height: `${size}px`,
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '50%',
    top,
    left,
    animation: `${float} 6s ease-in-out infinite`,
    animationDelay: `${delay}s`,
  })
);

// Card principal estilizada
const EquipmentCard = styled(Card)({
  background: 'rgba(255, 255, 255, 0.95)',
  backdropFilter: 'blur(20px)',
  borderRadius: '24px',
  boxShadow: '0 25px 50px rgba(0, 0, 0, 0.15)',
  border: '1px solid rgba(255, 255, 255, 0.2)',
  overflow: 'hidden',
  position: 'relative',
  animation: `${scaleIn} 0.6s ease-out 0.2s both`,
});

// Contenedor de iconos de equipaje
const LuggageIconContainer = styled(Box)({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '200px',
  background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
  borderRadius: '16px',
  margin: '20px 0',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: -50,
    right: -50,
    width: 100,
    height: 100,
    background: 'radial-gradient(circle, rgba(14, 165, 233, 0.1) 0%, transparent 70%)',
    borderRadius: '50%',
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 80,
    height: 80,
    background: 'radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)',
    borderRadius: '50%',
  }
});

// Icono animado de equipaje
const LuggageIcon = styled(Box)({
  fontSize: '120px',
  filter: 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.15))',
  position: 'relative',
  zIndex: 2,
  animation: `${bounce} 4s ease-in-out infinite`,
});

// Botón contador estilizado
const CounterButton = styled(IconButton)<{ variant?: 'increment' | 'decrement' }>(
  ({ variant }) => ({
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    backgroundColor: variant === 'increment' ? '#0ea5e9' : '#64748b',
    color: 'white',
    fontSize: '24px',
    fontWeight: 'bold',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    transition: 'all 0.3s ease',
    '&:hover': {
      backgroundColor: variant === 'increment' ? '#0284c7' : '#475569',
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.2)',
    },
    '&:active': {
      transform: 'translateY(0)',
    }
  })
);

// Botón principal estilizado
const ActionButton = styled(Button)({
  background: 'linear-gradient(135deg, #1e40af 0%, #1d4ed8 50%, #2563eb 100%)',
  color: 'white',
  fontSize: '18px',
  fontWeight: 'bold',
  padding: '16px 48px',
  borderRadius: '16px',
  textTransform: 'none',
  boxShadow: '0 8px 24px rgba(30, 64, 175, 0.4)',
  transition: 'all 0.3s ease',
  '&:hover': {
    background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #1d4ed8 100%)',
    transform: 'translateY(-3px)',
    boxShadow: '0 12px 32px rgba(30, 64, 175, 0.5)',
  },
  '&:active': {
    transform: 'translateY(-1px)',
  }
});

// Número contador animado
const AnimatedCounter = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'shouldAnimate',
})<{ shouldAnimate?: boolean }>(({ shouldAnimate }) => ({
  minWidth: '80px',
  textAlign: 'center',
  fontWeight: 'bold',
  color: '#1f2937',
  fontSize: '4rem',
  '@media (max-width: 768px)': {
    fontSize: '3rem',
  },
  ...(shouldAnimate && {
    animation: `${scaleIn} 0.2s ease-out`,
  }),
}));

// Contenedor de total animado
const TotalContainer = styled(Box)({
  backgroundColor: '#eff6ff',
  borderRadius: '16px',
  padding: '24px',
  marginBottom: '32px',
  border: '2px solid #dbeafe',
  animation: `${slideInUp} 0.3s ease-out`,
});

export default function EquipajePage() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [quantity, setQuantity] = useState(0);
  const [showAlert, setShowAlert] = useState(false);
  const [counterChanged, setCounterChanged] = useState(false);
  const [cards, setCards] = useState<any[]>([]);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [loadingCards, setLoadingCards] = useState(false);
  const [showAddBalance, setShowAddBalance] = useState(false);
  const [addBalanceAmount, setAddBalanceAmount] = useState('');
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [isFromCheckIn, setIsFromCheckIn] = useState(false);
  const [flightId, setFlightId] = useState<string | null>(null);
  const maxQuantity = 1; // Solo permite añadir 1 equipaje más
  const pricePerBag = 120000; // $120,000 COP

  const totalAmount = quantity * pricePerBag;
  const selectedCardData = cards.find(card => card.idmetodo === selectedCard);
  const selectedCardBalance = selectedCardData?.saldo || 0;
  const needsAdditionalPayment = selectedCard && selectedCardBalance < totalAmount;
  const balanceShortfall = needsAdditionalPayment ? totalAmount - selectedCardBalance : 0;

  // Detectar contexto del check-in
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const fromCheckIn = urlParams.get('from') === 'checkin';
    const flightIdParam = urlParams.get('flightId');
    
    if (fromCheckIn && flightIdParam) {
      setIsFromCheckIn(true);
      setFlightId(flightIdParam);
      console.log('🔄 Equipaje desde check-in - Vuelo ID:', flightIdParam);
      showNotification('Agregando equipaje a tu check-in...', 'info');
    } else {
      setIsFromCheckIn(false);
      setFlightId(null);
    }
  }, []);

  // Cargar tarjetas del usuario
  useEffect(() => {
    const loadCards = async () => {
      if (!user?.idcliente) return;
      
      setLoadingCards(true);
      try {
        const response = await TarjetasService.obtenerTarjetas(user.idcliente!);
        if (response.success && response.data) {
          setCards(response.data);
        }
      } catch (error: any) {
        showNotification('Error al cargar las tarjetas: ' + error.message, 'error');
      } finally {
        setLoadingCards(false);
      }
    };

    if (isAuthenticated && user && quantity > 0) {
      loadCards();
    }
  }, [user, isAuthenticated, quantity]);

  // Función para mostrar notificaciones
  const showNotification = (message: string, type: "success" | "error" | "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleIncrement = () => {
    if (quantity < maxQuantity) {
      setQuantity(prev => prev + 1);
      setShowAlert(false);
      setCounterChanged(true);
      setTimeout(() => setCounterChanged(false), 300);
    } else {
      setShowAlert(true);
      setTimeout(() => setShowAlert(false), 3000);
    }
  };

  const handleDecrement = () => {
    if (quantity > 0) {
      setQuantity(prev => prev - 1);
      setShowAlert(false);
      setCounterChanged(true);
      setTimeout(() => setCounterChanged(false), 300);
    }
  };

  const handleCardSelect = (cardId: number) => {
    setSelectedCard(cardId);
    setShowAddBalance(false);
  };

  const handleAddBalance = async () => {
    const amount = parseInt(addBalanceAmount);
    if (!selectedCard || amount <= 0) return;

    try {
      await TarjetasService.agregarSaldo(selectedCard, amount);
      // Recargar tarjetas para obtener el saldo actualizado
      const response = await TarjetasService.obtenerTarjetas(user!.idcliente!);
      if (response.success && response.data) {
        setCards(response.data);
      }
      setAddBalanceAmount('');
      setShowAddBalance(false);
      showNotification(`Saldo agregado exitosamente: $${amount.toLocaleString()} COP`, 'success');
    } catch (error: any) {
      showNotification('Error al agregar saldo: ' + error.message, 'error');
    }
  };

  const handleAddCard = () => {
    router.push('/tarjetas');
  };

  const handleConfirm = async () => {
    if (quantity > 0 && selectedCard && selectedCardBalance >= totalAmount && !processing) {
      setProcessing(true);
      try {
        // Calcular el nuevo saldo después del pago
        const nuevoSaldo = selectedCardBalance - totalAmount;
        
        console.log('Procesando pago de equipaje:', {
          tarjeta: selectedCard,
          saldoActual: selectedCardBalance,
          montoPago: totalAmount,
          nuevoSaldo: nuevoSaldo
        });
        
        // Simular delay de procesamiento
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // DESCONTAR EL SALDO REALMENTE DE LA BASE DE DATOS usando TarjetasService
        console.log('💳 Procesando pago de equipaje:', {
          tarjeta: selectedCard,
          saldoActual: selectedCardBalance,
          montoPago: totalAmount,
          nuevoSaldo: nuevoSaldo
        });
        
        try {
          // Usar TarjetasService para agregar saldo negativo (descontar)
          const montoNegativo = -totalAmount;
          console.log('🔥 Descontando saldo:', { montoNegativo, tarjeta: selectedCard });
          
          const resultSaldo = await TarjetasService.agregarSaldo(selectedCard, montoNegativo);
          
          if (resultSaldo.success) {
            console.log('✅ Saldo descontado exitosamente');
            
            // Recargar tarjetas para obtener el saldo actualizado
            const response = await TarjetasService.obtenerTarjetas(user!.idcliente!);
            if (response.success && response.data) {
              setCards(response.data);
              console.log('🔄 Tarjetas actualizadas después del pago');
            }
          } else {
            throw new Error(resultSaldo.message || 'Error al descontar saldo');
          }
          
        } catch (saldoError: any) {
          console.error('❌ Error al descontar saldo:', saldoError);
          throw new Error('Error al procesar el pago: ' + saldoError.message);
        }
        
        showNotification(`¡Pago procesado exitosamente!`, 'success');
        showNotification(`Equipaje añadido: ${quantity} maleta(s) por $${totalAmount.toLocaleString()} COP`, 'info');
        
        // Guardar equipaje en sessionStorage para que el flujo de check-in lo recoja
        sessionStorage.setItem('selectedBaggage', JSON.stringify({
          quantity: quantity,
          cost: totalAmount,
          pricePerBag: pricePerBag
        }));
        
        // Continuar al flujo correcto después del pago de equipaje
        setTimeout(() => {
          // Verificar si hay una URL de retorno del check-in online
          const checkInReturnUrl = sessionStorage.getItem('checkInReturnUrl');
          
          if (checkInReturnUrl) {
            // Regresar al flujo del wizard de check-in online
            showNotification('Equipaje confirmado. Regresando al check-in...', 'success');
            sessionStorage.removeItem('checkInReturnUrl'); // Limpiar después de usar
            router.push(checkInReturnUrl);
          } else if (flightId) {
            // Si no hay URL de retorno pero sí flightId, ir a la página de confirmación antigua
            showNotification('Equipaje confirmado. Finalizando check-in...', 'success');
            router.push(`/check-in/confirmation?flightId=${flightId}&equipaje=${quantity}&fromEquipaje=true`);
          } else {
            // Si no hay flightId, intentar obtenerlo de la URL o redirigir al check-in
            const urlParams = new URLSearchParams(window.location.search);
            const urlFlightId = urlParams.get('flightId');
            
            if (urlFlightId) {
              showNotification('Equipaje confirmado. Finalizando check-in...', 'success');
              router.push(`/check-in/confirmation?flightId=${urlFlightId}&equipaje=${quantity}&fromEquipaje=true`);
            } else {
              // Como último recurso, volver al check-in principal
              showNotification('Equipaje procesado. Regresando al check-in...', 'info');
              router.push('/check-in/main');
            }
          }
        }, 1500);
        
      } catch (error: any) {
        console.error('Error al procesar pago de equipaje:', error);
        showNotification('Error al procesar el pago: ' + error.message, 'error');
      } finally {
        setProcessing(false);
      }
    }
  };

  const handleBack = () => {
    // Verificar si hay una URL de retorno del check-in online
    const checkInReturnUrl = sessionStorage.getItem('checkInReturnUrl');
    
    if (checkInReturnUrl) {
      // Regresar al flujo del wizard de check-in online sin guardar equipaje
      sessionStorage.removeItem('checkInReturnUrl'); // Limpiar después de usar
      router.push(checkInReturnUrl);
    } else if (flightId) {
      // Si no hay URL de retorno, volver al check-in principal con flightId
      router.push(`/check-in/main?flightId=${flightId}`);
    } else {
      // Si no hay flightId específico, ir al check-in principal
      router.push('/check-in/main');
    }
  };

  // Redireccionar si no está autenticado (opcional - puedes mantener la funcionalidad parcial)
  if (authLoading) {
    return (
      <>
        <Header showCartButton={true} />
        <MainContainer>
          <Container maxWidth="md">
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <CircularProgress size={40} />
              <Typography sx={{ mt: 2, color: 'white' }}>Cargando...</Typography>
            </Box>
          </Container>
        </MainContainer>
      </>
    );
  }

  return (
    <>
      <Header showCartButton={true} />
      
      {/* Notificaciones */}
      {notification && (
        <Alert 
          severity={notification.type} 
          sx={{ 
            position: 'fixed', 
            top: 80, 
            right: 16, 
            zIndex: 1300,
            borderRadius: '12px',
            minWidth: '300px'
          }}
        >
          {notification.message}
        </Alert>
      )}
      
      <MainContainer>
        {/* Elementos decorativos flotantes */}
        <FloatingElement delay={0} size={80} top="15%" left="8%" />
        <FloatingElement delay={2} size={60} top="25%" left="85%" />
        <FloatingElement delay={4} size={100} top="60%" left="5%" />
        <FloatingElement delay={1} size={70} top="70%" left="90%" />
        <FloatingElement delay={3} size={50} top="40%" left="50%" />

        <Container maxWidth="md">
          {/* Título principal */}
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography
              variant="h3"
              sx={{
                color: 'white',
                fontWeight: 'bold',
                mb: 2,
                textShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
                fontSize: { xs: '2rem', md: '3rem' }
              }}
            >
              📦 Equipaje para Check-In
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                fontWeight: 400,
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
                maxWidth: 600,
                mx: 'auto'
              }}
            >
              Añade equipaje adicional para tu vuelo durante el proceso de check-in
            </Typography>
          </Box>

          {/* Card principal */}
          <EquipmentCard>
            <CardContent sx={{ p: 4 }}>
              {/* Contenedor del icono de equipaje */}
              <LuggageIconContainer>
                <LuggageIcon>
                  🧳
                </LuggageIcon>
                
                {/* Especificaciones del equipaje */}
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 20,
                    left: 20,
                    right: 20,
                    display: 'flex',
                    justifyContent: 'space-around',
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    borderRadius: '12px',
                    p: 2,
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.8rem' }}>
                      📏 Max 158 cm
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.8rem' }}>
                      ⚖️ Max 23 kg
                    </Typography>
                  </Box>
                </Box>
              </LuggageIconContainer>

              {/* Información del equipaje */}
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: '#0ea5e9',
                      mr: 2
                    }}
                  />
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1f2937' }}>
                    Equipaje de bodega
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ color: '#6b7280', mb: 3 }}>
                  Adicional facturado
                </Typography>

                {/* Precio destacado */}
                <Box sx={{ mb: 4 }}>
                  <Typography variant="body2" sx={{ color: '#9ca3af', mb: 1 }}>
                    Precio unitario
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      color: '#0ea5e9',
                      fontWeight: 'bold',
                      fontSize: { xs: '2rem', md: '2.5rem' }
                    }}
                  >
                    ${pricePerBag.toLocaleString()} COP
                  </Typography>
                </Box>

                {/* Contador de cantidad */}
                <Box sx={{ mb: 4 }}>
                  <Typography variant="h6" sx={{ color: '#374151', mb: 3, fontWeight: 600 }}>
                    Cantidad
                  </Typography>
                  
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 3,
                      mb: 2
                    }}
                  >
                    <CounterButton
                      variant="decrement"
                      onClick={handleDecrement}
                      disabled={quantity === 0}
                      sx={{
                        opacity: quantity === 0 ? 0.5 : 1,
                        cursor: quantity === 0 ? 'not-allowed' : 'pointer'
                      }}
                    >
                      −
                    </CounterButton>
                    
                    <AnimatedCounter 
                      variant="h2"
                      shouldAnimate={counterChanged}
                    >
                      {quantity}
                    </AnimatedCounter>
                    
                    <CounterButton
                      variant="increment"
                      onClick={handleIncrement}
                    >
                      +
                    </CounterButton>
                  </Box>

                  {/* Límite de equipaje */}
                  <Typography variant="body2" sx={{ color: '#9ca3af' }}>
                    Máximo {maxQuantity} equipaje adicional
                  </Typography>
                </Box>

                {/* Resumen y Métodos de Pago */}
                {quantity > 0 && (
                  <Grow in={quantity > 0} timeout={300}>
                    <Box sx={{ mt: 4 }}>
                      {/* Total */}
                      <TotalContainer>
                        <Typography variant="body1" sx={{ color: '#374151', mb: 1 }}>
                          Total a pagar:
                        </Typography>
                        <Typography
                          variant="h4"
                          sx={{
                            color: '#1d4ed8',
                            fontWeight: 'bold'
                          }}
                        >
                          ${totalAmount.toLocaleString()} COP
                        </Typography>
                      </TotalContainer>

                      {/* Saldo y Tarjetas del Usuario */}
                      {!isAuthenticated ? (
                        <Card sx={{ mb: 3, borderRadius: '16px', border: '2px solid #fbbf24' }}>
                          <CardContent sx={{ p: 3, textAlign: 'center' }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#92400e', mb: 2 }}>
                              ⚠️ Inicia Sesión
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#78716c', mb: 3 }}>
                              Debes iniciar sesión para gestionar tus métodos de pago
                            </Typography>
                            <Button
                              variant="contained"
                              onClick={() => router.push('/password/login')}
                              sx={{ borderRadius: '12px' }}
                            >
                              Iniciar Sesión
                            </Button>
                          </CardContent>
                        </Card>
                      ) : loadingCards ? (
                        <Card sx={{ mb: 3, borderRadius: '16px', border: '2px solid #e5e7eb' }}>
                          <CardContent sx={{ p: 3, textAlign: 'center' }}>
                            <CircularProgress size={24} sx={{ mb: 2 }} />
                            <Typography variant="body1" sx={{ color: '#6b7280' }}>
                              Cargando tus métodos de pago...
                            </Typography>
                          </CardContent>
                        </Card>
                      ) : cards.length === 0 ? (
                        <Card sx={{ mb: 3, borderRadius: '16px', border: '2px solid #e5e7eb' }}>
                          <CardContent sx={{ p: 3, textAlign: 'center' }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#374151', mb: 2 }}>
                              💳 No tienes tarjetas registradas
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#6b7280', mb: 3 }}>
                              Agrega una tarjeta para poder pagar tu equipaje
                            </Typography>
                            <Button
                              variant="contained"
                              onClick={handleAddCard}
                              sx={{ borderRadius: '12px' }}
                            >
                              + Agregar Tarjeta
                            </Button>
                          </CardContent>
                        </Card>
                      ) : (
                        <Card sx={{ mb: 3, borderRadius: '16px', border: '2px solid #e5e7eb' }}>
                          <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#374151' }}>
                                💳 Mis Tarjetas
                              </Typography>
                              <Button
                                variant="outlined"
                                size="small"
                                onClick={handleAddCard}
                                sx={{
                                  borderRadius: '10px',
                                  textTransform: 'none',
                                  fontWeight: 600
                                }}
                              >
                                + Agregar Tarjeta
                              </Button>
                            </Box>
                            
                            {/* Mostrar tarjeta seleccionada y su saldo */}
                            {selectedCardData && (
                              <Box sx={{ mb: 3, p: 3, backgroundColor: '#eff6ff', borderRadius: '12px', border: '1px solid #dbeafe' }}>
                                <Typography variant="body1" sx={{ fontWeight: 600, color: '#374151', mb: 1 }}>
                                  💰 Saldo de {selectedCardData.nombre_tarjeta}
                                </Typography>
                                <Typography
                                  variant="h5"
                                  sx={{
                                    color: selectedCardBalance >= totalAmount ? '#059669' : '#dc2626',
                                    fontWeight: 'bold',
                                    mb: 1
                                  }}
                                >
                                  ${selectedCardBalance.toLocaleString()} COP
                                </Typography>
                                
                                {selectedCardBalance < totalAmount && (
                                  <Typography variant="body2" sx={{ color: '#dc2626', mb: 2 }}>
                                    ⚠️ Saldo insuficiente. Te faltan ${balanceShortfall.toLocaleString()} COP
                                  </Typography>
                                )}
                                
                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                  <Button
                                    variant="outlined"
                                    size="small"
                                    onClick={() => setShowAddBalance(!showAddBalance)}
                                    sx={{
                                      borderRadius: '10px',
                                      textTransform: 'none',
                                      fontWeight: 600
                                    }}
                                  >
                                    + Agregar Saldo
                                  </Button>
                                </Box>
                                
                                {/* Agregar Saldo */}
                                {showAddBalance && (
                                  <Fade in={showAddBalance}>
                                    <Box sx={{ mt: 3, p: 3, backgroundColor: '#f8fafc', borderRadius: '12px' }}>
                                      <Typography variant="body1" sx={{ fontWeight: 600, mb: 2, color: '#374151' }}>
                                        Agregar Saldo a {selectedCardData.nombre_tarjeta}
                                      </Typography>
                                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                                        <TextField
                                          label="Cantidad"
                                          value={addBalanceAmount}
                                          onChange={(e) => setAddBalanceAmount(e.target.value)}
                                          type="number"
                                          size="small"
                                          sx={{ flexGrow: 1 }}
                                          InputProps={{
                                            startAdornment: <Typography sx={{ mr: 1, color: '#6b7280' }}>$</Typography>,
                                            endAdornment: <Typography sx={{ ml: 1, color: '#6b7280' }}>COP</Typography>
                                          }}
                                        />
                                        <Button
                                          variant="contained"
                                          onClick={handleAddBalance}
                                          disabled={!addBalanceAmount || parseInt(addBalanceAmount) <= 0}
                                          sx={{
                                            borderRadius: '10px',
                                            textTransform: 'none',
                                            fontWeight: 600
                                          }}
                                        >
                                          Agregar
                                        </Button>
                                      </Box>
                                    </Box>
                                  </Fade>
                                )}
                              </Box>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Selección de Tarjeta */}
                      {cards.length > 0 && (
                        <Card sx={{ mb: 3, borderRadius: '16px', border: '2px solid #e5e7eb' }}>
                          <CardContent sx={{ p: 3 }}>
                            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#374151', mb: 3 }}>
                              💳 Selecciona tu tarjeta
                            </Typography>
                            
                            <FormControl component="fieldset" sx={{ width: '100%' }}>
                              <RadioGroup
                                value={selectedCard || ''}
                                onChange={(e) => handleCardSelect(parseInt(e.target.value))}
                              >
                                {cards.map((card, index) => {
                                  const cardBalance = card.saldo || 0;
                                  const hasSufficientBalance = cardBalance >= totalAmount;
                                  
                                  return (
                                    <Box key={card.idmetodo}>
                                      <FormControlLabel
                                        value={card.idmetodo.toString()}
                                        control={<Radio sx={{ color: '#2563eb' }} />}
                                        label={
                                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
                                            <Typography sx={{ fontSize: '1.5rem' }}>
                                              {card.banco?.toLowerCase().includes('visa') ? '💳' : '💳'}
                                            </Typography>
                                            <Box sx={{ flexGrow: 1 }}>
                                              <Typography sx={{ fontWeight: 600, color: '#374151' }}>
                                                {card.nombre_tarjeta}
                                              </Typography>
                                              <Typography variant="body2" sx={{ color: '#6b7280' }}>
                                                {card.banco} • **** {card.numerotarjeta?.slice(-4)}
                                              </Typography>
                                              <Typography 
                                                variant="body2" 
                                                sx={{ 
                                                  color: hasSufficientBalance ? '#059669' : '#dc2626',
                                                  fontWeight: 600,
                                                  mt: 0.5
                                                }}
                                              >
                                                Saldo: ${cardBalance.toLocaleString()} COP
                                              </Typography>
                                              {!hasSufficientBalance && (
                                                <Typography variant="body2" sx={{ color: '#dc2626', mt: 0.5 }}>
                                                  ⚠️ Saldo insuficiente
                                                </Typography>
                                              )}
                                            </Box>
                                            {hasSufficientBalance && (
                                              <Typography sx={{ color: '#059669', fontWeight: 600 }}>
                                                ✓ Disponible
                                              </Typography>
                                            )}
                                          </Box>
                                        }
                                        disabled={!hasSufficientBalance}
                                        sx={{
                                          margin: 0,
                                          width: '100%',
                                          borderRadius: '12px',
                                          '&:hover': {
                                            backgroundColor: '#f8fafc'
                                          },
                                          ...(!hasSufficientBalance && {
                                            opacity: 0.5
                                          })
                                        }}
                                      />
                                      {index !== cards.length - 1 && (
                                        <Divider sx={{ my: 1 }} />
                                      )}
                                    </Box>
                                  );
                                })}
                              </RadioGroup>
                            </FormControl>
                          </CardContent>
                        </Card>
                      )}
                    </Box>
                  </Grow>
                )}

                {/* Alerta de límite */}
                <Fade in={showAlert}>
                  <Alert
                    severity="warning"
                    sx={{
                      mb: 3,
                      borderRadius: '12px',
                      '& .MuiAlert-icon': {
                        fontSize: '24px'
                      }
                    }}
                  >
                    ⚠️ Solo puedes añadir {maxQuantity} equipaje adicional por vuelo
                  </Alert>
                </Fade>

                {/* Botones de acción */}
                <Box
                  sx={{
                    display: 'flex',
                    gap: 2,
                    justifyContent: 'center',
                    flexWrap: 'wrap'
                  }}
                >
                  <Button
                    onClick={handleBack}
                    variant="outlined"
                    sx={{
                      borderColor: '#d1d5db',
                      color: '#6b7280',
                      borderRadius: '16px',
                      px: 4,
                      py: 2,
                      fontSize: '16px',
                      fontWeight: 600,
                      textTransform: 'none',
                      '&:hover': {
                        borderColor: '#9ca3af',
                        backgroundColor: '#f9fafb'
                      }
                    }}
                  >
                    Volver
                  </Button>
                  
                  <ActionButton
                    onClick={handleConfirm}
                    disabled={quantity === 0 || !selectedCard || (selectedCard && selectedCardBalance < totalAmount) || !isAuthenticated || processing}
                    sx={{
                      opacity: (quantity === 0 || !selectedCard || (selectedCard && selectedCardBalance < totalAmount) || !isAuthenticated || processing) ? 0.6 : 1,
                      cursor: (quantity === 0 || !selectedCard || (selectedCard && selectedCardBalance < totalAmount) || !isAuthenticated || processing) ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {processing ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <CircularProgress size={20} sx={{ color: 'white' }} />
                        Procesando pago...
                      </Box>
                    ) : (
                      !isAuthenticated ? 'Inicia sesión para continuar' : 
                      !selectedCard ? 'Selecciona una tarjeta' : 
                      selectedCard && selectedCardBalance < totalAmount ? 'Saldo insuficiente' :
                      'Confirmar y continuar'
                    )}
                  </ActionButton>
                </Box>

                {/* Nota informativa */}
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    mt: 3,
                    color: '#9ca3af',
                    fontSize: '0.85rem',
                    lineHeight: 1.4
                  }}
                >
                  📦 Después del pago, irás directamente a la confirmación final de tu check-in
                </Typography>
              </Box>
            </CardContent>
          </EquipmentCard>
        </Container>
      </MainContainer>
    </>
  );
}