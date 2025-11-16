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
import { styled } from "@mui/material/styles";
import { Header, Icon } from "../../../src/components";

// Import the check-in components
import { QuickCheckIn, OnlineCheckIn } from "../../../src/components";

// Styled Components
const GradientBackground = styled(Box)({
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #0369a1 50%, #1e40af 75%, #1e3a8a 100%)",
  display: "flex",
  flexDirection: "column",
});

const MainContainer = styled(Container)({
  flexGrow: 1,
  paddingTop: "32px",
  paddingBottom: "32px",
});

const HeaderSection = styled(Box)({
  backgroundColor: "rgba(255, 255, 255, 0.1)",
  backdropFilter: "blur(20px)",
  borderRadius: "20px",
  padding: "32px",
  marginBottom: "32px",
  color: "white",
  textAlign: "center",
});

const CheckInCard = styled(Paper)({
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  overflow: "hidden",
  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  minHeight: "600px",
});

const StyledTabs = styled(Tabs)({
  backgroundColor: "rgba(30, 58, 138, 0.05)",
  "& .MuiTabs-indicator": {
    backgroundColor: "#1e3a8a",
    height: "3px",
    borderRadius: "3px 3px 0 0",
  },
  "& .MuiTab-root": {
    textTransform: "none",
    fontSize: "1rem",
    fontWeight: "600",
    minWidth: "200px",
    padding: "16px 24px",
    color: "#64748b",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(30, 58, 138, 0.08)",
      color: "#1e3a8a",
    },
    "&.Mui-selected": {
      color: "#1e3a8a",
      backgroundColor: "rgba(30, 58, 138, 0.1)",
    },
  },
});

const TabContent = styled(Box)({
  padding: "32px",
  minHeight: "500px",
});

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
    <GradientBackground>
      {/* Header */}
      <Header showCartButton={false} showReserveButton={false} />
      
      <MainContainer maxWidth="lg">
        {/* Header Section */}
        <Fade in timeout={800}>
          <HeaderSection>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 3 }}>
              {/* Back Button */}
              <Box
                onClick={handleBackClick}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  cursor: "pointer",
                  padding: "8px 16px",
                  borderRadius: "12px",
                  backgroundColor: "rgba(255, 255, 255, 0.1)",
                  backdropFilter: "blur(10px)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.2)",
                    transform: "translateX(-2px)",
                  },
                }}
              >
                <Icon name="ArrowBack" sx={{ color: "white" }} />
                <Typography sx={{ color: "white", fontWeight: "500" }}>
                  Volver al inicio
                </Typography>
              </Box>

              {/* Title Section */}
              <Box sx={{ textAlign: "center", flex: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", mb: 2 }}>
                  <Box
                    sx={{
                      width: "64px",
                      height: "64px",
                      backgroundColor: "rgba(255, 255, 255, 0.15)",
                      borderRadius: "20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mr: 3,
                    }}
                  >
                    <Icon name="FlightTakeoff" sx={{ fontSize: "2.5rem", color: "white" }} />
                  </Box>
                  <Box>
                    <Typography variant="h3" sx={{ fontWeight: "bold", mb: 1 }}>
                      Check-In
                    </Typography>
                    <Typography variant="h6" sx={{ opacity: 0.9 }}>
                      Elige tu método preferido de check-in
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {/* Spacer for alignment */}
              <Box sx={{ width: "120px" }} />
            </Box>

            {/* Options Description */}
            <Box sx={{ 
              display: "grid", 
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, 
              gap: 3,
              mt: 4 
            }}>
              <Box sx={{ 
                textAlign: "center",
                padding: "16px",
                borderRadius: "12px",
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
              }}>
                <Icon name="FlightTakeoff" sx={{ fontSize: "2rem", mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: "600", mb: 1 }}>
                  Check-In Rápido
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Usa tu código de reserva o documento para hacer check-in rápidamente
                </Typography>
              </Box>

              <Box sx={{ 
                textAlign: "center",
                padding: "16px",
                borderRadius: "12px",
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
              }}>
                <Icon name="Dashboard" sx={{ fontSize: "2rem", mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: "600", mb: 1 }}>
                  Check-In Completo
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  Ve todos tus vuelos disponibles y gestiona tu check-in
                </Typography>
              </Box>
            </Box>
          </HeaderSection>
        </Fade>

        {/* Check-In Tabs */}
        <Fade in timeout={1000}>
          <CheckInCard>
            <StyledTabs
              value={tabValue}
              onChange={handleTabChange}
              aria-label="check-in options"
              variant="fullWidth"
            >
              <Tab
                icon={<Icon name="FlightTakeoff" sx={{ mr: 1 }} />}
                iconPosition="start"
                label="Check-In Rápido"
                {...a11yProps(0)}
              />
              <Tab
                icon={<Icon name="Dashboard" sx={{ mr: 1 }} />}
                iconPosition="start"
                label="Mis Vuelos"
                {...a11yProps(1)}
              />
            </StyledTabs>

            <TabContent>
              <TabPanel value={tabValue} index={0}>
                <QuickCheckIn />
              </TabPanel>
              <TabPanel value={tabValue} index={1}>
                <OnlineCheckIn />
              </TabPanel>
            </TabContent>
          </CheckInCard>
        </Fade>
      </MainContainer>
    </GradientBackground>
  );
}