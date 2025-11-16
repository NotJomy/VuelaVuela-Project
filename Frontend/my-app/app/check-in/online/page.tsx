"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Box, CircularProgress, Typography } from "@mui/material";

export default function OnlineCheckInRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Redirigir a la página principal de check-in con la pestaña "Mis Vuelos" activa
    router.replace("/check-in/main?tab=1");
  }, [router]);

  return (
    <Box 
      display="flex" 
      flexDirection="column" 
      alignItems="center" 
      justifyContent="center" 
      minHeight="100vh"
      sx={{
        background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)",
      }}
    >
      <CircularProgress size={60} sx={{ color: "white", marginBottom: 2 }} />
      <Typography variant="h6" color="white">
        Redirigiendo...
      </Typography>
    </Box>
  );
}