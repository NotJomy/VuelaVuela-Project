"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  CircularProgress,
} from "@mui/material";
import { Header } from "../../src/components";

export default function CheckInPage() {
  const router = useRouter();

  // Redirigir automáticamente a la página principal de check-in
  React.useEffect(() => {
    router.replace('/check-in/main');
  }, [router]);

  // Mostrar loading mientras redirije
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 flex flex-col">
      <Header showCartButton={false} />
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
    </div>
  );

}