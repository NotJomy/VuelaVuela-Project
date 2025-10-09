"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TextField, Checkbox, InputAdornment } from "@mui/material";
import { Icon } from "../../../src/components";
import { ProtectedRoute, RootRouteGuard } from "../../../src/components";
import { useAuth } from "../../../src/contexts/AuthContext";
import { TailwindStyles, cn } from "../../../src/styles/tailwind-components";
import { apiService } from "../../../src/services/api";

interface Admin {
  idadmin: number;
  nombre: string;
  usuario: string;
}

export default function DeleteAdminPage() {
  const router = useRouter();
  const { user, isRoot, loading: authLoading } = useAuth();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAdmins, setSelectedAdmins] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Verificar acceso de root
  useEffect(() => {
    if (authLoading) return;
    
    if (!user) {
      router.push("/password/login");
      return;
    }
    
    if (!isRoot) {
      router.push("/");
      return;
    }
  }, [user, isRoot, authLoading, router]);

  useEffect(() => {
    loadAdmins();
  }, []);

  // Auto-hide notifications
  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => setShowSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  useEffect(() => {
    if (showError) {
      const timer = setTimeout(() => setShowError(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [showError]);

  const loadAdmins = async () => {
    try {
      setIsLoading(true);
      const response = await apiService.getAdmins();
      setAdmins(response);
    } catch (error) {
      setShowError(true);
      setErrorMessage("Error al cargar administradores");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      for (const id of selectedAdmins) {
        await apiService.deleteAdmin(id);
      }
      
      setShowSuccess(true);
      setErrorMessage("Administradores eliminados exitosamente");
      
      await loadAdmins();
      setSelectedAdmins([]);
      setOpenDialog(false);
    } catch (error) {
      setShowError(true);
      setErrorMessage("Error al eliminar administradores");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/panel-root");
  };

  const toggleAdmin = (id: number) => {
    setSelectedAdmins(prev =>
      prev.includes(id)
        ? prev.filter(adminId => adminId !== id)
        : [...prev, id]
    );
  };

  const filteredAdmins = admins.filter(admin => 
    admin.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.usuario.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (authLoading) {
    return (
      <div className={TailwindStyles.loadingContainer}>
        <div className="text-center">
          <div className={cn(TailwindStyles.loadingSpinner, "h-12 w-12 mx-auto")}></div>
          <p className="mt-4 text-white">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  if (!user || !isRoot) {
    return null;
  }

  return (
    <ProtectedRoute allowedRoles={['root']}>
      <RootRouteGuard>
        <div 
          className={cn("mobile-scroll-container")}
          style={{
            background: "linear-gradient(135deg, #fecaca 0%, #fca5a5 25%, #f87171 50%, #ef4444 75%, #dc2626 100%)",
            minHeight: "100vh",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            position: "relative",
            overflow: "auto"
          }}
        >
          {/* Main Content Container */}
          <div className={TailwindStyles.mainContainer}>
            <div className={cn(TailwindStyles.glassPaper, TailwindStyles.fadeIn)}>
              {/* Header with Back Button */}
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={handleBack}
                  className="p-2 hover:bg-red-100 rounded-full transition-colors duration-200"
                >
                  <Icon name="ArrowBack" sx={{ color: "#dc2626" }} />
                </button>
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-red-700 mb-1">
                    Eliminar Administradores
                  </h1>
                  <p className="text-gray-600 text-sm">
                    Gestión de administradores - Panel ROOT
                  </p>
                </div>
              </div>

              {/* Sección: Búsqueda */}
              <div className={TailwindStyles.formSection}>
                <h3 className="text-xl font-bold text-red-600 text-center mb-4">
                  <Icon name="Search" sx={{ mr: 1, verticalAlign: "middle", color: "#dc2626" }} />
                  Buscar Administrador
                </h3>
                
                <TextField
                  fullWidth
                  label="Buscar por nombre o usuario"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Ej: Juan Pérez o juanperez"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      '& fieldset': {
                        borderRadius: '12px',
                      },
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Icon name="Search" sx={{ color: "#64748b" }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </div>

              {/* Sección: Lista de Administradores */}
              <div className={TailwindStyles.formSection}>
                <h3 className="text-xl font-bold text-red-600 text-center mb-4">
                  <Icon name="People" sx={{ mr: 1, verticalAlign: "middle", color: "#dc2626" }} />
                  Administradores Disponibles
                </h3>

                {isLoading ? (
                  <div className="text-center py-8">
                    <div className={cn(TailwindStyles.loadingSpinner, "h-8 w-8 mx-auto")}></div>
                    <p className="mt-2 text-gray-600">Cargando administradores...</p>
                  </div>
                ) : filteredAdmins.length === 0 ? (
                  <div className="text-center py-8">
                    <Icon name="People" sx={{ fontSize: 48, color: "#cbd5e1", mb: 2 }} />
                    <p className="text-gray-500">No se encontraron administradores</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredAdmins.map((admin) => (
                      <div
                        key={admin.idadmin}
                        onClick={() => toggleAdmin(admin.idadmin)}
                        className={cn(
                          "p-4 rounded-xl border-2 cursor-pointer transition-all duration-200",
                          "flex items-center gap-3",
                          selectedAdmins.includes(admin.idadmin)
                            ? "border-red-500 bg-red-50 shadow-md"
                            : "border-gray-200 bg-white hover:border-red-300 hover:shadow-sm"
                        )}
                      >
                        <div onClick={(e) => e.stopPropagation()}>
                          <Checkbox
                            checked={selectedAdmins.includes(admin.idadmin)}
                            onChange={() => toggleAdmin(admin.idadmin)}
                            sx={{
                              color: '#dc2626',
                              '&.Mui-checked': {
                                color: '#dc2626',
                              },
                            }}
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-gray-900">{admin.nombre}</p>
                          <p className="text-sm text-gray-600">@{admin.usuario}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Info Badge */}
                {filteredAdmins.length > 0 && (
                  <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-3">
                    <div className="flex items-center gap-2">
                      <Icon name="Info" sx={{ color: "#3b82f6", fontSize: 20 }} />
                      <p className="text-sm text-blue-700">
                        Seleccionados: <strong>{selectedAdmins.length}</strong> de {filteredAdmins.length}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Botones de Acción */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isLoading}
                  className={cn(
                    "flex-1 px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700",
                    "font-semibold rounded-xl transition-all duration-200",
                    "disabled:opacity-50 disabled:cursor-not-allowed"
                  )}
                >
                  Volver
                </button>
                <button
                  type="button"
                  onClick={() => setOpenDialog(true)}
                  disabled={selectedAdmins.length === 0 || isLoading}
                  className={cn(
                    "flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700",
                    "hover:from-red-700 hover:to-red-800",
                    "disabled:from-gray-400 disabled:to-gray-500",
                    "text-white font-semibold rounded-xl",
                    "shadow-lg hover:shadow-xl",
                    "transform hover:-translate-y-1 transition-all duration-200",
                    "disabled:transform-none disabled:cursor-not-allowed",
                    "flex items-center justify-center gap-2"
                  )}
                >
                  {isLoading ? (
                    <>
                      <div className={cn(TailwindStyles.loadingSpinner, "h-5 w-5")}></div>
                      Eliminando...
                    </>
                  ) : (
                    <>
                      <Icon name="Delete" sx={{ fontSize: 20 }} />
                      Eliminar Seleccionados ({selectedAdmins.length})
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Delete Confirmation Dialog */}
          {openDialog && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-in">
                <div className="text-center mb-6">
                  <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                    <Icon name="Alert" sx={{ fontSize: 32, color: "#dc2626" }} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">¿Eliminar Administradores?</h3>
                  <p className="text-gray-600">
                    Estás a punto de eliminar <span className="font-bold text-red-600">{selectedAdmins.length}</span> administrador(es).
                  </p>
                  <p className="text-sm text-red-600 mt-2 font-semibold">Esta acción no se puede deshacer.</p>
                </div>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => setOpenDialog(false)}
                    disabled={isLoading}
                    className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-semibold transition-all duration-200"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isLoading}
                    className={cn(
                      "flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl",
                      "font-semibold transition-all duration-200 shadow-lg hover:shadow-xl",
                      "disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    )}
                  >
                    {isLoading ? (
                      <>
                        <div className={cn(TailwindStyles.loadingSpinner, "h-5 w-5")}></div>
                        Eliminando...
                      </>
                    ) : (
                      <>
                        <Icon name="Delete" sx={{ fontSize: 20 }} />
                        Confirmar Eliminación
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Success Notification */}
          {showSuccess && (
            <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg flex items-center animate-slide-in-right">
              <Icon name="CheckCircle" sx={{ mr: 1 }} />
              <span>{errorMessage || "¡Operación exitosa!"}</span>
              <button 
                onClick={() => setShowSuccess(false)}
                className={TailwindStyles.notificationCloseButton}
              >
                ✕
              </button>
            </div>
          )}

          {/* Error Notification */}
          {showError && (
            <div className={TailwindStyles.errorNotification}>
              <Icon name="Alert" sx={{ mr: 1 }} />
              <span>{errorMessage}</span>
              <button 
                onClick={() => setShowError(false)}
                className={TailwindStyles.notificationCloseButton}
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </RootRouteGuard>
    </ProtectedRoute>
  );
}
