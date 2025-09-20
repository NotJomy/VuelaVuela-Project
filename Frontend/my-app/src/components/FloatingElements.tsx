"use client";

import React from "react";
import Box from "@mui/material/Box";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import PersonAddIcon from "@mui/icons-material/PersonAdd";

interface FloatingElementsProps {
  currentPage: "login" | "signup" | "admin-signup" | "admin-delete" | "forgot-password";
}

export default function FloatingElements({ currentPage }: FloatingElementsProps) {
  return (
    <>
      {/* First floating element */}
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
      
      {/* Second floating element */}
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
    </>
  );
}