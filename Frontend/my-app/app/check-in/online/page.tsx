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
    <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 flex flex-col items-center justify-center">
      <CircularProgress size={60} sx={{ color: "white", marginBottom: 2 }} />
      <Typography variant="h6" color="white">
        Redirigiendo...
      </Typography>
    </div>
  );
}