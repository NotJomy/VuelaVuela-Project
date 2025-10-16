"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  Typography,
  Button,
  Box,
  IconButton,
  Fade,
  Backdrop,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Icon } from "./Icons";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onLogin: () => void;
  onContinueBrowsing: () => void;
}

const StyledDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiDialog-paper": {
    borderRadius: "24px",
    padding: "0",
    overflow: "hidden",
    maxWidth: "500px",
    width: "90%",
    background: "linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15)",
    border: "1px solid rgba(59, 130, 246, 0.1)",
  },
  "& .MuiBackdrop-root": {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    backdropFilter: "blur(8px)",
  },
}));

const HeaderBox = styled(Box)({
  background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
  padding: "24px",
  position: "relative",
  color: "white",
  textAlign: "center",
});

const ContentBox = styled(Box)({
  padding: "32px 24px 24px",
  textAlign: "center",
});

const getPrimaryButtonStyles = () => ({
  borderRadius: "12px",
  padding: "14px 24px",
  fontWeight: "600",
  fontSize: "1rem",
  minWidth: "140px",
  textTransform: "none",
  transition: "all 0.3s ease",
  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
  color: "white",
  boxShadow: "0 4px 16px rgba(16, 185, 129, 0.3)",
  "&:hover": {
    background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
    transform: "translateY(-2px)",
    boxShadow: "0 8px 24px rgba(16, 185, 129, 0.4)",
  },
});

const getSecondaryButtonStyles = () => ({
  borderRadius: "12px",
  padding: "14px 24px",
  fontWeight: "600",
  fontSize: "1rem",
  minWidth: "140px",
  textTransform: "none",
  transition: "all 0.3s ease",
  border: "2px solid #e5e7eb",
  color: "#374151",
  backgroundColor: "white",
  "&:hover": {
    backgroundColor: "#f9fafb",
    borderColor: "#d1d5db",
    transform: "translateY(-1px)",
  },
});

const CloseButton = styled(IconButton)({
  position: "absolute",
  right: "16px",
  top: "16px",
  color: "rgba(255, 255, 255, 0.8)",
  backgroundColor: "rgba(255, 255, 255, 0.1)",
  "&:hover": {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    color: "white",
  },
});

const FloatingIcon = styled(Box)({
  position: "absolute",
  top: "-30px",
  left: "50%",
  transform: "translateX(-50%)",
  width: "60px",
  height: "60px",
  background: "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 8px 32px rgba(251, 191, 36, 0.3)",
  border: "4px solid white",
});

export default function AuthModal({
  open,
  onClose,
  onLogin,
  onContinueBrowsing,
}: AuthModalProps) {
  return (
    <StyledDialog
      open={open}
      onClose={onClose}
      TransitionComponent={Fade}
      TransitionProps={{
        timeout: 400,
      }}
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <DialogContent sx={{ padding: 0, position: "relative" }}>
        {/* Header */}
        <HeaderBox>
          <CloseButton onClick={onClose} size="small">
            <Icon name="X" sx={{ fontSize: 20 }} />
          </CloseButton>
          
          <FloatingIcon>
            <Icon name="Lock" sx={{ fontSize: 28, color: "#1e40af" }} />
          </FloatingIcon>
          
          <Box sx={{ mt: 2 }}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: "bold",
                mb: 1,
                fontSize: "1.5rem",
              }}
            >
              ¡Inicia sesión para continuar!
            </Typography>
            <Typography
              variant="body2"
              sx={{
                opacity: 0.9,
                fontSize: "1rem",
                lineHeight: 1.5,
              }}
            >
              Para agregar vuelos a tu carrito
            </Typography>
          </Box>
        </HeaderBox>

        {/* Content */}
        <ContentBox>
          <Typography
            variant="body1"
            sx={{
              color: "#64748b",
              mb: 4,
              fontSize: "1.1rem",
              lineHeight: 1.6,
              maxWidth: "400px",
              mx: "auto",
            }}
          >
            Necesitas tener una cuenta para guardar vuelos en tu carrito y
            proceder con la reserva. 
          </Typography>

          {/* Benefits */}
          <Box sx={{ mb: 4 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                mb: 2,
                justifyContent: "center",
              }}
            >
              <Icon name="CheckCircle" sx={{ color: "#10b981", fontSize: 20 }} />
              <Typography variant="body2" sx={{ color: "#374151" }}>
                Guarda múltiples vuelos
              </Typography>
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                mb: 2,
                justifyContent: "center",
              }}
            >
              <Icon name="CheckCircle" sx={{ color: "#10b981", fontSize: 20 }} />
              <Typography variant="body2" sx={{ color: "#374151" }}>
                Proceso de compra rápido
              </Typography>
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                justifyContent: "center",
              }}
            >
              <Icon name="CheckCircle" sx={{ color: "#10b981", fontSize: 20 }} />
              <Typography variant="body2" sx={{ color: "#374151" }}>
                Historial de reservas
              </Typography>
            </Box>
          </Box>

          {/* Buttons */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              justifyContent: "space-between",
              flexWrap: "wrap",
            }}
          >
            <Button
              onClick={onContinueBrowsing}
              startIcon={<Icon name="Search" />}
              sx={getSecondaryButtonStyles()}
            >
              Seguir buscando
            </Button>
            
            <Button
              onClick={onLogin}
              startIcon={<Icon name="Person" />}
              sx={getPrimaryButtonStyles()}
            >
              Iniciar sesión
            </Button>
          </Box>

          {/* Footer note */}
          <Typography
            variant="caption"
            sx={{
              display: "block",
              mt: 3,
              color: "#94a3b8",
              fontSize: "0.85rem",
            }}
          >
            ¿No tienes cuenta?{" "}
            <Typography
              component="span"
              sx={{
                color: "#3b82f6",
                cursor: "pointer",
                "&:hover": { textDecoration: "underline" },
              }}
            >
              Regístrate gratis
            </Typography>
          </Typography>
        </ContentBox>
      </DialogContent>
    </StyledDialog>
  );
}