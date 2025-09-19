"use client";

import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Fade from "@mui/material/Fade";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";

interface AuthHeaderProps {
  currentPage: "login" | "signup" | "admin-signup" | "admin-delete";
}

export default function AuthHeader({ currentPage }: AuthHeaderProps) {
  return (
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
      {/* Logo Section */}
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

      {/* Navigation Section */}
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
              color: currentPage === "admin-signup" ? "#16a34a" : "rgba(255, 255, 255, 0.8)",
              fontSize: "1.125rem",
              fontWeight: currentPage === "admin-signup" ? "600" : "400",
              cursor: currentPage === "admin-signup" ? "default" : "pointer",
              textDecoration: "none",
              transition: "all 0.3s ease",
              opacity: currentPage === "admin-signup" ? 0.9 : 1,
              "&:hover": {
                color: currentPage === "admin-signup" ? "#16a34a" : "white",
                textShadow: currentPage === "admin-signup" 
                  ? "0 0 8px rgba(22, 163, 74, 0.8)" 
                  : "0 2px 4px rgba(0, 0, 0, 0.3)",
              },
            }}
            onClick={currentPage === "admin-signup" ? (e: React.MouseEvent) => e.preventDefault() : undefined}
          >
            Crear Admin
          </Typography>
          <Typography
            component={currentPage === "admin-delete" ? "span" : "a"}
            href={currentPage === "admin-delete" ? undefined : "/password/admin-delete"}
            sx={{
              color: currentPage === "admin-delete" ? "#dc2626" : "rgba(255, 255, 255, 0.8)",
              fontSize: "1.125rem",
              fontWeight: currentPage === "admin-delete" ? "600" : "400",
              cursor: currentPage === "admin-delete" ? "default" : "pointer",
              textDecoration: "none",
              transition: "all 0.3s ease",
              opacity: currentPage === "admin-delete" ? 0.9 : 1,
              "&:hover": {
                color: currentPage === "admin-delete" ? "#dc2626" : "white",
                textShadow: currentPage === "admin-delete" 
                  ? "0 0 8px rgba(220, 38, 38, 0.8)" 
                  : "0 2px 4px rgba(0, 0, 0, 0.3)",
              },
            }}
            onClick={currentPage === "admin-delete" ? (e: React.MouseEvent) => e.preventDefault() : undefined}
          >
            Eliminar Admin
          </Typography>
        </Box>
      </Fade>
    </Box>
  );
}