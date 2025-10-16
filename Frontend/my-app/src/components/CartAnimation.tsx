"use client";

import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Fade,
  Slide,
  Paper,
  IconButton,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Icon } from "./Icons";

interface CartAnimationProps {
  show: boolean;
  onComplete: () => void;
  flightInfo?: {
    codigoVuelo: string;
    origen: string;
    destino: string;
    passengers: number;
  };
}

const AnimationContainer = styled(Box)({
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 9999,
  pointerEvents: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
});

const CartNotification = styled(Paper)({
  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
  color: "white",
  borderRadius: "20px",
  padding: "20px 24px",
  boxShadow: "0 20px 40px rgba(16, 185, 129, 0.3)",
  display: "flex",
  alignItems: "center",
  gap: "16px",
  maxWidth: "400px",
  width: "90%",
  border: "2px solid rgba(255, 255, 255, 0.2)",
  backdropFilter: "blur(10px)",
});

const FloatingCart = styled(Box)({
  position: "absolute",
  top: "20px",
  right: "20px",
  width: "60px",
  height: "60px",
  background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 8px 32px rgba(59, 130, 246, 0.4)",
  border: "3px solid white",
});

const FlightIcon = styled(Box)({
  width: "48px",
  height: "48px",
  background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 4px 16px rgba(251, 191, 36, 0.3)",
});

const CloseButton = styled(IconButton)({
  position: "absolute",
  top: "-8px",
  right: "-8px",
  width: "32px",
  height: "32px",
  backgroundColor: "rgba(255, 255, 255, 0.9)",
  color: "#374151",
  "&:hover": {
    backgroundColor: "white",
  },
});

export default function CartAnimation({
  show,
  onComplete,
  flightInfo,
}: CartAnimationProps) {
  const [showNotification, setShowNotification] = useState(false);
  const [showCartIcon, setShowCartIcon] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<
    "hidden" | "notification" | "flying" | "complete"
  >("hidden");

  useEffect(() => {
    if (show) {
      // Fase 1: Mostrar notificación
      setAnimationPhase("notification");
      setShowNotification(true);

      // Fase 2: Después de 2 segundos, mostrar vuelo volando al carrito
      const timer1 = setTimeout(() => {
        setAnimationPhase("flying");
        setShowCartIcon(true);
      }, 1500);

      // Fase 3: Completar animación
      const timer2 = setTimeout(() => {
        setAnimationPhase("complete");
      }, 2800);

      // Fase 4: Limpiar y notificar completado
      const timer3 = setTimeout(() => {
        setShowNotification(false);
        setShowCartIcon(false);
        setAnimationPhase("hidden");
        onComplete();
      }, 3500);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    }
  }, [show, onComplete]);

  const handleClose = () => {
    setShowNotification(false);
    setShowCartIcon(false);
    setAnimationPhase("hidden");
    onComplete();
  };

  if (!show) return null;

  return (
    <AnimationContainer>
      {/* Notificación principal */}
      <Fade in={showNotification} timeout={500}>
        <Box sx={{ position: "relative" }}>
          <CartNotification elevation={0}>
            <CloseButton onClick={handleClose} size="small">
              <Icon name="X" sx={{ fontSize: 16 }} />
            </CloseButton>
            
            <FlightIcon>
              <Icon name="FlightTakeoff" sx={{ fontSize: 24, color: "#1e40af" }} />
            </FlightIcon>
            
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: "bold",
                  fontSize: "1.1rem",
                  mb: 0.5,
                }}
              >
                ¡Vuelo agregado al carrito!
              </Typography>
              {flightInfo && (
                <Typography
                  variant="body2"
                  sx={{
                    opacity: 0.9,
                    fontSize: "0.9rem",
                    lineHeight: 1.3,
                  }}
                >
                  {flightInfo.codigoVuelo} • {flightInfo.origen} → {flightInfo.destino}
                  <br />
                  {flightInfo.passengers} pasajero{flightInfo.passengers > 1 ? "s" : ""}
                </Typography>
              )}
            </Box>
            
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "40px",
                height: "40px",
                background: "rgba(255, 255, 255, 0.2)",
                borderRadius: "50%",
              }}
            >
              <Icon name="CheckCircle" sx={{ fontSize: 24 }} />
            </Box>
          </CartNotification>
        </Box>
      </Fade>

      {/* Icono de carrito flotante */}
      <Fade in={showCartIcon} timeout={400}>
        <FloatingCart>
          <Icon name="ShoppingCart" sx={{ fontSize: 28, color: "white" }} />
        </FloatingCart>
      </Fade>

      {/* Animación de vuelo volando hacia el carrito */}
      {animationPhase === "flying" && (
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            animation: "flyToCart 1.2s ease-in-out forwards",
            zIndex: 10000,
            "@keyframes flyToCart": {
              "0%": {
                transform: "translate(-50%, -50%) scale(1)",
                opacity: 1,
              },
              "70%": {
                transform: "translate(300px, -200px) scale(0.6)",
                opacity: 0.8,
              },
              "100%": {
                transform: "translate(400px, -250px) scale(0.2)",
                opacity: 0,
              },
            },
          }}
        >
          <Box
            sx={{
              width: "40px",
              height: "40px",
              background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 20px rgba(59, 130, 246, 0.5)",
            }}
          >
            <Icon name="FlightTakeoff" sx={{ fontSize: 20, color: "white" }} />
          </Box>
        </Box>
      )}
    </AnimationContainer>
  );
}