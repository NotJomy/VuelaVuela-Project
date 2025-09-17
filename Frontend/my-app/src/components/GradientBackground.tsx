"use client";

import React from "react";
import Box from "@mui/material/Box";
import { styled } from "@mui/material/styles";

interface GradientBackgroundProps {
  children: React.ReactNode;
}

// Styled component for gradient background
const StyledGradientBackground = styled(Box)({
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

export default function GradientBackground({ children }: GradientBackgroundProps) {
  return (
    <StyledGradientBackground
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
      {children}
    </StyledGradientBackground>
  );
}