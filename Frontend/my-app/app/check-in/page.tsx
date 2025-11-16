"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  RadioGroup,
  FormControlLabel,
  Radio,
  Paper,
  Fade,
  Alert,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { Header, Icon } from "../../src/components";
import { TailwindStyles, MuiStyles, getTextFieldStyles } from "../../src/styles/tailwind-components";

// Styled Components
const GradientBackground = styled(Box)({
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)",
  display: "flex",
  flexDirection: "column",
});

const CheckInCard = styled(Paper)({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  padding: "40px",
  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  maxWidth: "600px",
  width: "100%",
  margin: "0 auto",
  "@media (max-width: 600px)": {
    padding: "24px",
    borderRadius: "16px",
    margin: "16px",
  },
});

const CheckInTitle = styled(Typography)({
  fontSize: "2rem",
  fontWeight: "bold",
  color: "#1e3a8a",
  textAlign: "center",
  marginBottom: "8px",
  "@media (max-width: 600px)": {
    fontSize: "1.5rem",
  },
});

const CheckInSubtitle = styled(Typography)({
  fontSize: "1rem",
  color: "#64748b",
  textAlign: "center",
  marginBottom: "32px",
  "@media (max-width: 600px)": {
    fontSize: "0.9rem",
    marginBottom: "24px",
  },
});

const RadioOption = styled(Paper)({
  padding: "16px 20px",
  borderRadius: "12px",
  border: "2px solid #e2e8f0",
  marginBottom: "16px",
  cursor: "pointer",
  transition: "all 0.3s ease",
  "&:hover": {
    borderColor: "#3b82f6",
    backgroundColor: "#f8fafc",
    transform: "translateY(-1px)",
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.15)",
  },
  "&.selected": {
    borderColor: "#1e40af",
    backgroundColor: "#dbeafe",
    boxShadow: "0 4px 16px rgba(30, 64, 175, 0.2)",
  },
});

const InputSection = styled(Box)({
  marginTop: "24px",
  marginBottom: "32px",
});

const CheckInButton = styled(Button)({
  width: "100%",
  padding: "16px",
  fontSize: "1.1rem",
  fontWeight: "600",
  borderRadius: "12px",
  background: "linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)",
  color: "white",
  textTransform: "none",
  marginTop: "24px",
  boxShadow: "0 8px 20px rgba(30, 58, 138, 0.3)",
  transition: "all 0.3s ease",
  "&:hover": {
    background: "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
    transform: "translateY(-2px)",
    boxShadow: "0 12px 24px rgba(30, 58, 138, 0.4)",
  },
  "&:disabled": {
    background: "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)",
    transform: "none",
    boxShadow: "none",
  },
});

const HelpText = styled(Typography)({
  fontSize: "0.875rem",
  color: "#64748b",
  textAlign: "center",
  marginTop: "24px",
  lineHeight: 1.6,
});

export default function CheckInPage() {
  const router = useRouter();

  // Redirigir automáticamente a la página principal de check-in
  React.useEffect(() => {
    router.replace('/check-in/main');
  }, [router]);

  // Mostrar loading mientras redirije
  return (
    <GradientBackground>
      <Header showCartButton={false} showReserveButton={false} />
      <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
        <Box sx={{ 
          textAlign: "center", 
          width: "100%",
          color: "white"
        }}>
          <CircularProgress size={60} sx={{ color: "white", mb: 3 }} />
          <Typography variant="h6">Redirigiendo...</Typography>
        </Box>
      </Container>
    </GradientBackground>
  );

}