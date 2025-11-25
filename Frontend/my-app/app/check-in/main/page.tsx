"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Paper,
  Tabs,
  Tab,
  Fade,
} from "@mui/material";
import { Header, Icon } from "../../../src/components";

// Import the check-in components
import { QuickCheckIn, OnlineCheckIn } from "../../../src/components";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`check-in-tabpanel-${index}`}
      aria-labelledby={`check-in-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Fade in timeout={500}>
          <Box>{children}</Box>
        </Fade>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `check-in-tab-${index}`,
    'aria-controls': `check-in-tabpanel-${index}`,
  };
}

export default function CheckInMainPage() {
  const router = useRouter();
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleBackClick = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <Header showCartButton={false} />
      
      <Container maxWidth="xl" className="py-6 px-4">
        {/* Back Button */}
        <Fade in timeout={600}>
          <button
            onClick={handleBackClick}
            className="flex items-center gap-2 mb-6 py-2.5 px-4 rounded-xl bg-white shadow-sm border border-gray-200 transition-all duration-300 hover:shadow-md hover:-translate-x-1 group"
          >
            <Icon name="ArrowBack" sx={{ fontSize: '1.25rem', color: '#2563eb' }} className="group-hover:scale-110 transition-transform" />
            <span className="text-blue-600 font-medium text-sm">Volver a inicio</span>
          </button>
        </Fade>

        {/* Main Layout - Two Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Check-In Form Card */}
            <Fade in timeout={800}>
              <Paper 
                elevation={3}
                sx={{
                  borderRadius: '16px',
                  background: '#ffffff',
                  border: '1px solid #e5e7eb',
                  overflow: 'hidden',
                }}
              >
                {/* Header with tabs */}
                <div className="border-b border-gray-200 bg-white">
                  <div className="px-6 pt-5 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 bg-blue-600 rounded-xl flex items-center justify-center">
                        <Icon name="FlightTakeoff" sx={{ fontSize: '1.375rem', color: 'white' }} />
                      </div>
                      <Typography 
                        sx={{
                          fontSize: '1.25rem',
                          fontWeight: '700',
                          color: '#1f2937',
                          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        }}
                      >
                        Check-In de Vuelo
                      </Typography>
                    </div>
                  </div>

                  <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    aria-label="check-in options"
                    variant="fullWidth"
                    TabIndicatorProps={{
                      style: {
                        backgroundColor: '#2563eb',
                        height: '3px',
                      }
                    }}
                    sx={{
                      minHeight: '56px',
                      backgroundColor: '#ffffff',
                      '& .MuiTab-root': {
                        textTransform: 'none',
                        fontSize: '0.9375rem',
                        fontWeight: '600',
                        minHeight: '56px',
                        padding: '12px 24px',
                        color: '#6b7280',
                        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          backgroundColor: '#f9fafb',
                          color: '#2563eb',
                        },
                        '&.Mui-selected': {
                          color: '#2563eb',
                          fontWeight: '700',
                        },
                      },
                    }}
                  >
                    <Tab
                      icon={<Icon name="CheckCircle" sx={{ mr: 1, fontSize: '1.25rem' }} />}
                      iconPosition="start"
                      label="Check-In Rápido"
                      {...a11yProps(0)}
                    />
                    <Tab
                      icon={<Icon name="Dashboard" sx={{ mr: 1, fontSize: '1.25rem' }} />}
                      iconPosition="start"
                      label="Mis Vuelos"
                      {...a11yProps(1)}
                    />
                  </Tabs>
                </div>

                {/* Tab Content */}
                <div className="p-6" style={{ background: '#ffffff' }}>
                  <TabPanel value={tabValue} index={0}>
                    <QuickCheckIn />
                  </TabPanel>
                  <TabPanel value={tabValue} index={1}>
                    <OnlineCheckIn />
                  </TabPanel>
                </div>
              </Paper>
            </Fade>
          </div>

          {/* Right Column - Info Panel */}
          <div className="lg:col-span-1">
            <Fade in timeout={1000}>
              <Paper 
                elevation={3}
                sx={{
                  borderRadius: '16px',
                  background: '#ffffff',
                  border: '1px solid #e5e7eb',
                  p: 3,
                  position: 'sticky',
                  top: '1.5rem',
                }}
              >
                {/* Title */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
                  <Icon name="Info" sx={{ fontSize: '1.25rem', color: '#2563eb' }} />
                  <Typography 
                    sx={{
                      fontSize: '1.0625rem',
                      fontWeight: '700',
                      color: '#1f2937',
                      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    }}
                  >
                    Información del Check-In
                  </Typography>
                </Box>

                {/* Info Items */}
                <div className="space-y-2.5">
                  {/* Item 1 */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: '12px',
                      background: '#eff6ff',
                      border: '1px solid #dbeafe',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.15)',
                      },
                    }}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon name="CheckCircle" sx={{ fontSize: '1.0625rem', color: 'white' }} />
                      </div>
                      <div className="flex-1">
                        <Typography 
                          sx={{
                            fontWeight: '600',
                            color: '#1f2937',
                            fontSize: '0.875rem',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            mb: 0.25,
                            lineHeight: 1.4,
                          }}
                        >
                          Check-In Anticipado
                        </Typography>
                        <Typography 
                          sx={{
                            color: '#6b7280',
                            fontSize: '0.8125rem',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            lineHeight: 1.4,
                          }}
                        >
                          Realiza tu check-in hasta 24 horas antes de tu vuelo y evita filas en el aeropuerto
                        </Typography>
                      </div>
                    </div>
                  </Paper>

                  {/* Item 2 */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: '12px',
                      background: '#f0fdf4',
                      border: '1px solid #dcfce7',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        boxShadow: '0 4px 12px rgba(34, 197, 94, 0.15)',
                      },
                    }}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-9 h-9 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon name="CheckCircle" sx={{ fontSize: '1.0625rem', color: 'white' }} />
                      </div>
                      <div className="flex-1">
                        <Typography 
                          sx={{
                            fontWeight: '600',
                            color: '#1f2937',
                            fontSize: '0.875rem',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            mb: 0.25,
                            lineHeight: 1.4,
                          }}
                        >
                          Selección de Asiento
                        </Typography>
                        <Typography 
                          sx={{
                            color: '#6b7280',
                            fontSize: '0.8125rem',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            lineHeight: 1.4,
                          }}
                        >
                          Elige tu asiento preferido según disponibilidad al momento del check-in
                        </Typography>
                      </div>
                    </div>
                  </Paper>

                  {/* Item 3 */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: '12px',
                      background: '#faf5ff',
                      border: '1px solid #f3e8ff',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        boxShadow: '0 4px 12px rgba(168, 85, 247, 0.15)',
                      },
                    }}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-9 h-9 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon name="Download" sx={{ fontSize: '1.0625rem', color: 'white' }} />
                      </div>
                      <div className="flex-1">
                        <Typography 
                          sx={{
                            fontWeight: '600',
                            color: '#1f2937',
                            fontSize: '0.875rem',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            mb: 0.25,
                            lineHeight: 1.4,
                          }}
                        >
                          Pase de Abordar
                        </Typography>
                        <Typography 
                          sx={{
                            color: '#6b7280',
                            fontSize: '0.8125rem',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            lineHeight: 1.4,
                          }}
                        >
                          Recibe tu pase de abordar digital por email o descárgalo directamente
                        </Typography>
                      </div>
                    </div>
                  </Paper>

                  {/* Item 4 */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: '12px',
                      background: '#fffbeb',
                      border: '1px solid #fef3c7',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        boxShadow: '0 4px 12px rgba(245, 158, 11, 0.15)',
                      },
                    }}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-9 h-9 bg-amber-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon name="Clock" sx={{ fontSize: '1.0625rem', color: 'white' }} />
                      </div>
                      <div className="flex-1">
                        <Typography 
                          sx={{
                            fontWeight: '600',
                            color: '#1f2937',
                            fontSize: '0.875rem',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            mb: 0.25,
                            lineHeight: 1.4,
                          }}
                        >
                          Requisitos de Llegada
                        </Typography>
                        <Typography 
                          sx={{
                            color: '#6b7280',
                            fontSize: '0.8125rem',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                            lineHeight: 1.4,
                          }}
                        >
                          <span className="font-semibold">Vuelos nacionales:</span> 1 hora antes<br />
                          <span className="font-semibold">Vuelos internacionales:</span> 2 horas antes
                        </Typography>
                      </div>
                    </div>
                  </Paper>
                </div>

                {/* Help Section */}
                <Paper
                  elevation={0}
                  sx={{
                    mt: 2.5,
                    pt: 2.5,
                    borderTop: '1px solid #e5e7eb',
                    background: 'transparent',
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon name="Info" sx={{ fontSize: '1.125rem', color: '#2563eb' }} />
                    <Typography 
                      sx={{
                        fontWeight: '600',
                        color: '#374151',
                        fontSize: '0.875rem',
                        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                      }}
                    >
                      ¿Necesitas ayuda?
                    </Typography>
                  </div>
                  <Typography 
                    sx={{
                      fontSize: '0.8125rem',
                      color: '#6b7280',
                      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                      lineHeight: 1.5,
                    }}
                  >
                    Si tienes problemas con tu check-in, contacta a nuestro equipo de soporte disponible 24/7
                  </Typography>
                </Paper>
              </Paper>
            </Fade>
          </div>
        </div>
      </Container>
    </div>
  );
}