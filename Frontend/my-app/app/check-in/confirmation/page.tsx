"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Card,
  CardContent,
  Fade,
  CircularProgress,
} from "@mui/material";
import { Header, Icon } from "../../../src/components";

function CheckInConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [flightData, setFlightData] = useState<any>(null);

  const flightId = searchParams.get("flightId");

  useEffect(() => {
    const loadConfirmationData = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const mockData = {
          flightNumber: "VV-4521",
          route: "Pereira → Frankfurt",
          date: "05 de Septiembre de 2024",
          departureTime: "13:10",
          gate: "A12",
          terminal: "T2",
          seat: "12A",
          passenger: "Juan Pérez García",
          boardingTime: "12:30",
          checkInTime: new Date().toLocaleString('es-ES'),
          confirmationCode: "ABC123XYZ",
        };

        setFlightData(mockData);
      } catch (err) {
        console.error("Error loading confirmation data:", err);
      } finally {
        setLoading(false);
      }
    };

    if (flightId) {
      loadConfirmationData();
    } else {
      router.push("/check-in/online");
    }
  }, [flightId, router]);

  const handleDownloadBoardingPass = () => {
    // Aquí iría la lógica para generar y descargar el pase de abordar
    alert("Descarga del pase de abordar - Funcionalidad próximamente disponible");
  };

  const handleBackToFlights = () => {
    router.push("/check-in/online");
  };

  const handleBackToHome = () => {
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 flex flex-col">
        <Header showCartButton={false} />
        <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
          <Box sx={{ textAlign: "center", width: "100%" }}>
            <CircularProgress size={60} sx={{ color: "white", mb: 3 }} />
            <Typography variant="h6" sx={{ color: "white" }}>
              Completando tu check-in...
            </Typography>
            <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.8)", mt: 1 }}>
              Estamos generando tu pase de abordar
            </Typography>
          </Box>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 flex flex-col">
      <Header showCartButton={false} />
      
      <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: 4 }}>
        <Fade in timeout={800}>
          <Paper className="bg-white/98 backdrop-blur-xl rounded-3xl p-8 text-center max-w-2xl w-full mx-auto border border-white/20 shadow-2xl">
            {/* Success Icon */}
            <div className="mb-6">
              <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Icon name="CheckCircle" sx={{ fontSize: "3rem", color: "#22c55e" }} />
              </div>
              
              <Typography variant="h4" sx={{ fontWeight: "bold", color: "#22c55e", mb: 1 }}>
                ¡Check-in Completado!
              </Typography>
              
              <Typography variant="body1" sx={{ color: "#64748b", lineHeight: 1.6 }}>
                Tu check-in ha sido procesado exitosamente. Ya puedes dirigirte al aeropuerto.
              </Typography>
            </div>

            {/* Flight Details */}
            <Card className="bg-slate-50 rounded-xl mt-6 mb-6 border border-slate-200">
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: "bold", color: "#1f2937", mb: 2 }}>
                  Detalles del Vuelo
                </Typography>
                
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 2 }}>
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Vuelo
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1f2937" }}>
                      {flightData?.flightNumber}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Ruta
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1f2937" }}>
                      {flightData?.route}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Fecha
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1f2937" }}>
                      {flightData?.date}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Hora de Salida
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1f2937" }}>
                      {flightData?.departureTime}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Asiento
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1e40af" }}>
                      {flightData?.seat}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ textAlign: "left" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", display: "block" }}>
                      Puerta
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "600", color: "#1e40af" }}>
                      {flightData?.gate}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ 
                  backgroundColor: "#dbeafe", 
                  borderRadius: "8px", 
                  p: 2, 
                  mt: 2,
                  textAlign: "center"
                }}>
                  <Typography variant="body2" sx={{ color: "#1e40af", fontWeight: "600" }}>
                    <Icon name="Clock" sx={{ fontSize: "1rem", mr: 0.5, verticalAlign: "middle" }} />
                    Abordaje: {flightData?.boardingTime} | Terminal: {flightData?.terminal}
                  </Typography>
                </Box>
              </CardContent>
            </Card>

            {/* Important Information */}
            <div className="bg-amber-50 rounded-xl p-4 mb-6 text-left">
              <Typography variant="body2" sx={{ color: "#92400e", fontWeight: "600", mb: 1 }}>
                <Icon name="Info" sx={{ fontSize: "1rem", mr: 0.5, verticalAlign: "middle" }} />
                Información Importante:
              </Typography>
              <Typography variant="body2" sx={{ color: "#92400e", fontSize: "0.875rem", lineHeight: 1.5 }}>
                • Presentarse 2 horas antes del vuelo internacional<br/>
                • Llevar documento de identidad válido<br/>
                • Revisar restricciones de equipaje<br/>
                • El pase de abordar ha sido enviado a tu email
              </Typography>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-center flex-wrap">
              <Button
                onClick={handleDownloadBoardingPass}
                startIcon={<Icon name="Download" />}
                className="rounded-xl normal-case font-semibold py-3 px-6 text-base bg-green-500 text-white shadow-lg hover:bg-green-600 hover:shadow-xl transition-all"
              >
                Descargar Pase de Abordar
              </Button>
              
              <Button
                onClick={handleBackToFlights}
                startIcon={<Icon name="FlightTakeoff" />}
                className="rounded-xl normal-case font-semibold py-3 px-6 text-base bg-transparent text-blue-900 border-2 border-blue-900 hover:bg-blue-900/10 transition-all"
              >
                Ver Mis Vuelos
              </Button>
              
              <Button
                onClick={handleBackToHome}
                startIcon={<Icon name="Home" />}
                className="rounded-xl normal-case font-semibold py-3 px-6 text-base bg-transparent text-blue-900 border-2 border-blue-900 hover:bg-blue-900/10 transition-all"
              >
                Ir al Inicio
              </Button>
            </div>

            {/* Confirmation Details */}
            <div className="mt-8 p-4 bg-slate-50 rounded-xl">
              <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 1 }}>
                Detalles de Confirmación
              </Typography>
              <Typography variant="body2" sx={{ color: "#374151", mb: 0.5 }}>
                Código de Confirmación: <strong>{flightData?.confirmationCode}</strong>
              </Typography>
              <Typography variant="body2" sx={{ color: "#374151", mb: 0.5 }}>
                Pasajero: <strong>{flightData?.passenger}</strong>
              </Typography>
              <Typography variant="body2" sx={{ color: "#374151" }}>
                Check-in realizado: <strong>{flightData?.checkInTime}</strong>
              </Typography>
            </div>
          </Paper>
        </Fade>
      </Container>
    </div>
  );
}

export default function CheckInConfirmationPage() {
  return (
    <Suspense fallback={
      <div className="fixed inset-0 bg-gradient-to-br from-sky-500 via-blue-600 to-blue-900 z-[9999] flex flex-col items-center justify-center overflow-hidden">
        <CircularProgress size={60} sx={{ color: "white", mb: 3 }} />
        <Typography variant="h6" sx={{ color: "white", textAlign: "center" }}>
          Generando confirmación...
        </Typography>
      </div>
    }>
      <CheckInConfirmationContent />
    </Suspense>
  );
}