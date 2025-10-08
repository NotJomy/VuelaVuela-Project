"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Fade from "@mui/material/Fade";
import Grid from "@mui/material/Grid";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Checkbox from "@mui/material/Checkbox";
import { styled } from "@mui/material/styles";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import DeleteIcon from "@mui/icons-material/Delete";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { AuthLayout, ProtectedRoute } from "../../../src/components";
import { apiService } from "../../../src/services/api";

interface Admin {
  idadmin: number;
  nombre: string;
  usuario: string;
}

// Styled components matching your existing style
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  background: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(20px)",
  borderRadius: "24px",
  boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  position: "relative",
  overflow: "hidden",
  "&::before": {
    content: '""',
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "4px",
    background: "linear-gradient(90deg, #dc2626, #fbbf24, #dc2626)",
  },
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "rgba(248, 250, 252, 0.8)",
    borderRadius: "12px",
    transition: "all 0.3s ease",
    "&:hover": {
      backgroundColor: "rgba(248, 250, 252, 1)",
      transform: "translateY(-1px)",
      boxShadow: "0 4px 12px rgba(220, 38, 38, 0.15)",
    },
    "&.Mui-focused": {
      backgroundColor: "white",
      boxShadow: "0 6px 20px rgba(220, 38, 38, 0.25)",
    },
  },
}));

const AnimatedButton = styled(Button)(({ theme }) => ({
  borderRadius: "12px",
  padding: "12px 32px",
  textTransform: "none",
  fontSize: "1.1rem",
  fontWeight: "600",
  background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
  transition: "all 0.3s ease",
  "&:hover": {
    background: "linear-gradient(135deg, #b91c1c 0%, #991b1b 100%)",
    transform: "translateY(-2px)",
    boxShadow: "0 8px 25px rgba(220, 38, 38, 0.4)",
  },
  "&:disabled": {
    background: "linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)",
    transform: "none",
    boxShadow: "none",
  },
}));

const AdminCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(2),
  backgroundColor: "rgba(255, 255, 255, 0.8)",
  borderRadius: "12px",
  transition: "all 0.3s ease",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
  },
}));

export default function AdminDeletePage() {
  return (
    <ProtectedRoute allowedRoles={['root']}>
      <AdminDeleteContent />
    </ProtectedRoute>
  );
}

function AdminDeleteContent() {
  const router = useRouter();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAdmins, setSelectedAdmins] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"success" | "error">("success");

  useEffect(() => {
    loadAdmins();
  }, []);

  const loadAdmins = async () => {
    try {
      const response = await apiService.getAdmins();
      setAdmins(response);
    } catch (error) {
      handleError("Error al cargar administradores");
    }
  };

  const handleError = (message: string) => {
    setAlertMessage(message);
    setAlertSeverity("error");
    setShowAlert(true);
  };

  const handleSuccess = (message: string) => {
    setAlertMessage(message);
    setAlertSeverity("success");
    setShowAlert(true);
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      for (const id of selectedAdmins) {
        await apiService.deleteAdmin(id);
      }
      handleSuccess("Administradores eliminados exitosamente");
      loadAdmins();
      setSelectedAdmins([]);
      setOpenDialog(false);
    } catch (error) {
      handleError("Error al eliminar administradores");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredAdmins = admins.filter(admin => 
    admin.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.usuario.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AuthLayout currentPage="admin-delete">
      <Container maxWidth="lg" sx={{ mt: 8, zIndex: 1 }}>
        <Fade in timeout={1500}>
          <StyledPaper elevation={0}>
            {/* Header Section */}
            <Box sx={{ mb: 4, textAlign: "center" }}>
              <AdminPanelSettingsIcon 
                sx={{ 
                  fontSize: 60, 
                  color: "#dc2626",
                  mb: 2 
                }} 
              />
              <Typography variant="h4" sx={{ mb: 2, fontWeight: "bold" }}>
                Eliminar Administradores
              </Typography>
            </Box>

            {/* Search Bar */}
            <StyledTextField
              fullWidth
              label="Buscar administrador"
              variant="outlined"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ mb: 4 }}
            />

            {/* Admins Grid */}
            <Grid container spacing={2} sx={{ mb: 4 }}>
              {filteredAdmins.map((admin) => (
                <Grid size={{ xs: 12, sm: 4 }} key={admin.idadmin}>
                  <AdminCard>
                    <Checkbox
                      checked={selectedAdmins.includes(admin.idadmin)}
                      onChange={(e) => {
                        setSelectedAdmins(
                          e.target.checked
                            ? [...selectedAdmins, admin.idadmin]
                            : selectedAdmins.filter(id => id !== admin.idadmin)
                        );
                      }}
                    />
                    <Box>
                      <Typography variant="h6">{admin.nombre}</Typography>
                      <Typography variant="body2" color="textSecondary">
                        {admin.usuario}
                      </Typography>
                    </Box>
                  </AdminCard>
                </Grid>
              ))}
            </Grid>

            {/* Action Buttons */}
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <AnimatedButton
                variant="contained"
                startIcon={<DeleteIcon />}
                disabled={selectedAdmins.length === 0 || isLoading}
                onClick={() => setOpenDialog(true)}
              >
                Eliminar Seleccionados
              </AnimatedButton>
              
              <Button
                variant="contained"
                startIcon={<ArrowBackIcon />}
                onClick={() => router.push("/panel-root")}
                sx={{
                  borderRadius: "12px",
                  padding: "8px 24px",
                  textTransform: "none",
                  fontSize: "1rem",
                  fontWeight: "500",
                  background: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",
                  color: "white",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)",
                    transform: "translateY(-1px)",
                    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.4)",
                  },
                }}
              >
                Volver al Panel Root
              </Button>
            </Box>
          </StyledPaper>
        </Fade>
      </Container>

      {/* Confirmation Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Confirmar Eliminación</DialogTitle>
        <DialogContent>
          ¿Está seguro de que desea eliminar los administradores seleccionados?
          Esta acción no se puede deshacer.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
          <Button 
            onClick={handleDelete} 
            color="error" 
            disabled={isLoading}
          >
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Alert Snackbar */}
      <Snackbar
        open={showAlert}
        autoHideDuration={6000}
        onClose={() => setShowAlert(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={() => setShowAlert(false)}
          severity={alertSeverity}
          sx={{ width: "100%" }}
        >
          {alertMessage}
        </Alert>
      </Snackbar>
    </AuthLayout>
  );
}