"use client";

import React, { useState } from "react";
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
} from "@mui/material";
import { styled, keyframes } from "@mui/material/styles";
import { Header } from "../../src/components";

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
const AnimatedCounter = styled(Typography)<{ shouldAnimate?: boolean }>(
  ({ shouldAnimate }) => ({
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
  })
);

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
  const [quantity, setQuantity] = useState(0);
  const [showAlert, setShowAlert] = useState(false);
  const [counterChanged, setCounterChanged] = useState(false);
  const maxQuantity = 1; // Solo permite añadir 1 equipaje más
  const pricePerBag = 120000; // $120,000 COP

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

  const handleConfirm = () => {
    if (quantity > 0) {
      // Aquí puedes agregar la lógica para guardar la selección
      console.log(`Equipaje añadido: ${quantity} maleta(s)`);
      
      // Simulación de navegación al siguiente paso
      router.push('/cart'); // o la ruta que corresponda
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <>
      <Header showCartButton={true} showReserveButton={false} />
      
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
              ✈️ Añadir Equipaje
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
              Selecciona tu equipaje adicional de bodega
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

                {/* Total */}
                {quantity > 0 && (
                  <Grow in={quantity > 0} timeout={300}>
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
                        ${(quantity * pricePerBag).toLocaleString()} COP
                      </Typography>
                    </TotalContainer>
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
                    disabled={quantity === 0}
                    sx={{
                      opacity: quantity === 0 ? 0.6 : 1,
                      cursor: quantity === 0 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Confirmar y continuar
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
                  💡 Podrás modificar tu equipaje antes de realizar el pago final
                </Typography>
              </Box>
            </CardContent>
          </EquipmentCard>
        </Container>
      </MainContainer>
    </>
  );
}