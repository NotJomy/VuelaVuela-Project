"use client";

import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Fade from "@mui/material/Fade";
import { styled } from "@mui/material/styles";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import PersonAddIcon from "@mui/icons-material/PersonAdd";

interface AuthLayoutProps {
  children: React.ReactNode;
  currentPage: "login" | "signup" | "admin-signup";
}

// Styled component for gradient background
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

export default function AuthLayout({ children, currentPage }: AuthLayoutProps) {
  return (
    <GradientBackground
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        py: 4,
      }}
    >
      {/* Floating elements for visual interest */}
      <Box
        sx={{
          position: "absolute",
          top: currentPage === "login" ? "10%" : "8%",
          left: currentPage === "login" ? "10%" : "8%",
          opacity: 0.1,
          animation: "float 6s ease-in-out infinite",
        }}
      >
        <FlightTakeoffIcon sx={{ fontSize: 60, color: "white" }} />
      </Box>
      <Box
        sx={{
          position: "absolute",
          top: currentPage === "login" ? "70%" : "75%",
          right: currentPage === "login" ? "15%" : "10%",
          opacity: 0.1,
          animation: "float 8s ease-in-out infinite reverse",
        }}
      >
        {currentPage === "signup" || currentPage === "admin-signup" ? (
          <PersonAddIcon sx={{ fontSize: 50, color: "white" }} />
        ) : (
          <FlightTakeoffIcon sx={{ fontSize: 40, color: "white" }} />
        )}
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
              component={currentPage === "login" ? "span" : "a"}
              href={currentPage === "login" ? undefined : "/password/login"}
              sx={{
                color: currentPage === "login" ? "#fbbf24" : "rgba(255, 255, 255, 0.8)",
                fontSize: "1.125rem",
                fontWeight: currentPage === "login" ? "600" : "400",
                cursor: currentPage === "login" ? "default" : "pointer",
                textDecoration: "none",
                transition: "all 0.3s ease",
                opacity: currentPage === "login" ? 0.9 : 1,
                "&:hover": {
                  color: currentPage === "login" ? "#fbbf24" : "white",
                  textShadow: currentPage === "login" 
                    ? "0 0 8px rgba(251, 191, 36, 0.8)" 
                    : "0 2px 4px rgba(0, 0, 0, 0.3)",
                },
              }}
              onClick={currentPage === "login" ? (e: React.MouseEvent) => e.preventDefault() : undefined}
            >
              Iniciar Sesión
            </Typography>
            <Typography
              component={currentPage === "signup" ? "span" : "a"}
              href={currentPage === "signup" ? undefined : "/password/signup"}
              sx={{
                color: currentPage === "signup" ? "#fbbf24" : "rgba(255, 255, 255, 0.8)",
                fontSize: "1.125rem",
                fontWeight: currentPage === "signup" ? "600" : "400",
                cursor: currentPage === "signup" ? "default" : "pointer",
                textDecoration: "none",
                transition: "all 0.3s ease",
                opacity: currentPage === "signup" ? 0.9 : 1,
                "&:hover": {
                  color: currentPage === "signup" ? "#fbbf24" : "white",
                  textShadow: currentPage === "signup" 
                    ? "0 0 8px rgba(251, 191, 36, 0.8)" 
                    : "0 2px 4px rgba(0, 0, 0, 0.3)",
                },
              }}
              onClick={currentPage === "signup" ? (e: React.MouseEvent) => e.preventDefault() : undefined}
            >
              Registrarse
            </Typography>
            <Typography
              component={currentPage === "admin-signup" ? "span" : "a"}
              href={currentPage === "admin-signup" ? undefined : "/password/admin-signup"}
              sx={{
                color: currentPage === "admin-signup" ? "#dc2626" : "rgba(255, 255, 255, 0.8)",
                fontSize: "1.125rem",
                fontWeight: currentPage === "admin-signup" ? "600" : "400",
                cursor: currentPage === "admin-signup" ? "default" : "pointer",
                textDecoration: "none",
                transition: "all 0.3s ease",
                opacity: currentPage === "admin-signup" ? 0.9 : 1,
                "&:hover": {
                  color: currentPage === "admin-signup" ? "#dc2626" : "white",
                  textShadow: currentPage === "admin-signup" 
                    ? "0 0 8px rgba(220, 38, 38, 0.8)" 
                    : "0 2px 4px rgba(0, 0, 0, 0.3)",
                },
              }}
              onClick={currentPage === "admin-signup" ? (e: React.MouseEvent) => e.preventDefault() : undefined}
            >
              Admin
            </Typography>
          </Box>
        </Fade>
      </Box>

      {/* Main Content */}
      {children}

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
