"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Fade from "@mui/material/Fade";
import { styled } from "@mui/material/styles";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import Link from "next/link";

const loginSchema = z.object({
  username: z.string().min(1, "El usuario es requerido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

type LoginFormData = z.infer<typeof loginSchema>;

// Styled components for better visual appeal
const GradientBackground = styled(Box)({
  background: "linear-gradient(135deg, #058ED0 0%, #0369a1 50%, #1e40af 100%)",
  position: "relative",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\"><defs><pattern id=\"grain\" width=\"100\" height=\"100\" patternUnits=\"userSpaceOnUse\"><circle cx=\"50\" cy=\"50\" r=\"0.5\" fill=\"%23ffffff\" opacity=\"0.1\"/></pattern></defs><rect width=\"100\" height=\"100\" fill=\"url(%23grain)\"/></svg>') repeat",
    pointerEvents: "none",
  },
});

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(5),
  background: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  position: "relative",
  overflow: "hidden",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "4px",
    background: "linear-gradient(90deg, #058ED0, #fbbf24, #058ED0)",
  },
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(248, 250, 252, 0.8)",
    borderRadius: "12px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(248, 250, 252, 1)",
      transform: "translateY(-2px)",
      boxShadow: "0 4px 12px rgba(5, 142, 208, 0.2)",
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

const AnimatedButton = styled(Button)(({ theme }) => ({
  borderRadius: "12px",
  padding: "12px 24px",
  textTransform: "none",
  fontSize: "1.1rem",
  fontWeight: "600",
  background: "linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)",
  transition: "all 0.3s ease",
  "&:hover": {
    background: "linear-gradient(135deg, #1e40af 0%, #2563eb 100%)",
    transform: "translateY(-2px)",
    boxShadow: "0 8px 25px rgba(30, 58, 138, 0.4)",
  },
  "&:disabled": {
    background: "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)",
    transform: "none",
    boxShadow: "none",
  },
}));

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    reValidateMode: "onBlur",
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    console.log("Login data:", data);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsLoading(false);
    
    // Aquí puedes manejar el login real
  };

  const username = watch("username");
  const password = watch("password");
  const isFormFilled = username?.trim().length > 0 && password?.trim().length > 0;

  return (
    <GradientBackground
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {/* Floating elements for visual interest */}
      <Box
        sx={{
          position: "absolute",
          top: "10%",
          left: "10%",
          opacity: 0.1,
          animation: "float 6s ease-in-out infinite",
        }}
      >
        <FlightTakeoffIcon sx={{ fontSize: 60, color: "white" }} />
      </Box>
      <Box
        sx={{
          position: "absolute",
          top: "70%",
          right: "15%",
          opacity: 0.1,
          animation: "float 8s ease-in-out infinite reverse",
        }}
      >
        <FlightTakeoffIcon sx={{ fontSize: 40, color: "white" }} />
      </Box>

      {/* Enhanced Header */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          background: "linear-gradient(135deg, rgba(30, 58, 138, 0.95) 0%, rgba(30, 64, 175, 0.95) 100%)",
          backdropFilter: "blur(10px)",
          py: 2.5,
          px: 4,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <Fade in timeout={1000}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                backgroundColor: "#fbbf24",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 12px rgba(251, 191, 36, 0.3)",
              }}
            >
              <FlightTakeoffIcon sx={{ color: "#1e3a8a", fontSize: 24 }} />
            </Box>
            <Typography
              variant="h5"
              sx={{
                color: "white",
                fontWeight: "bold",
                letterSpacing: "0.05em",
                textShadow: "0 2px 4px rgba(0, 0, 0, 0.3)",
              }}
            >
              VUELAVUELA
            </Typography>
          </Box>
        </Fade>
        <Fade in timeout={1200}>
          <Box sx={{ display: "flex", gap: 3 }}>
            <Typography
              sx={{
                color: "#fbbf24",
                fontSize: "1.125rem",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.3s ease",
                "&:hover": {
                  textShadow: "0 0 8px rgba(251, 191, 36, 0.8)",
                },
              }}
            >
              Iniciar Sesión
            </Typography>
            <Link href="/password/signup" passHref>
            <Typography
              sx={{
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "1.125rem",
                cursor: "pointer",
                transition: "all 0.3s ease",
                "&:hover": {
                  color: "white",
                  textShadow: "0 2px 4px rgba(0, 0, 0, 0.3)",
                },
              }}
            >
              Registrarse
            </Typography>
            </Link>
          </Box>
        </Fade>
      </Box>

      {/* Main Content */}
      <Container maxWidth="sm" sx={{ mt: 8, zIndex: 1 }}>
        <Fade in timeout={1500}>
          <StyledPaper elevation={0}>
            {/* Logo Section */}
            <Box
              sx={{
                mb: 4,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  background: "linear-gradient(135deg, #058ED0 0%, #0369a1 100%)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 25px rgba(5, 142, 208, 0.3)",
                  animation: "pulse 2s ease-in-out infinite",
                }}
              >
                <FlightTakeoffIcon sx={{ fontSize: 40, color: "white" }} />
              </Box>
              <Typography
                variant="h4"
                sx={{
                  color: "#1f2937",
                  fontWeight: "bold",
                  letterSpacing: "0.05em",
                  textAlign: "center",
                  background: "linear-gradient(135deg, #1f2937 0%, #374151 100%)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                VUELAVUELA
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: "#64748b",
                  textAlign: "center",
                  fontSize: "1.1rem",
                }}
              >
                Bienvenido de nuevo
              </Typography>
            </Box>

            {/* Login Form */}
            <Box
              component="form"
              onSubmit={handleSubmit(onSubmit)}
              sx={{
                width: "100%",
                maxWidth: 400,
                mx: "auto",
              }}
            >
              <StyledTextField
                fullWidth
                label="Usuario"
                variant="outlined"
                margin="normal"
                {...register("username")}
                error={!!errors.username}
                helperText={errors.username?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />

              <StyledTextField
                fullWidth
                label="Contraseña"
                type={showPassword ? "text" : "password"}
                variant="outlined"
                margin="normal"
                {...register("password")}
                error={!!errors.password}
                helperText={errors.password?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: "#64748b" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        sx={{ color: "#64748b" }}
                      >
                        {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3 }}
              />

              <AnimatedButton
                type="submit"
                fullWidth
                variant="contained"
                disabled={!isFormFilled || isLoading}
                sx={{
                  mb: 2,
                }}
              >
                {isLoading ? (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                      sx={{
                        width: 20,
                        height: 20,
                        border: "2px solid transparent",
                        borderTop: "2px solid white",
                        borderRadius: "50%",
                        animation: "spin 1s linear infinite",
                      }}
                    />
                    Iniciando sesión...
                  </Box>
                ) : (
                  "Iniciar sesión"
                )}
              </AnimatedButton>

              <Typography
                variant="body2"
                sx={{
                  textAlign: "center",
                  color: "#64748b",
                  cursor: "pointer",
                  transition: "color 0.3s ease",
                  "&:hover": {
                    color: "#058ED0",
                  },
                }}
              >
                ¿Olvidaste tu contraseña?
              </Typography>
            </Box>
          </StyledPaper>
        </Fade>
      </Container>

      {/* CSS Animations */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </GradientBackground>
  );
}
