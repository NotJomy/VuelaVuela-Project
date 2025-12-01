"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header, Icon } from "../../src/components";
import { useAuth } from "../../src/contexts/AuthContext";
import BookingService from "../../src/services/bookingService";
import { cn } from "../../src/styles/tailwind-components";

export default function PagarReservasPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [reservas, setReservas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [canceling, setCanceling] = useState<number | null>(null);
  const [connectionError, setConnectionError] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const showNotification = (message: string, type: "success" | "error" | "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Cargar reservas activas del cliente
  useEffect(() => {
    const loadReservas = async () => {
      if (!user?.idcliente) return;

      try {
        setLoading(true);
        setConnectionError(false);
        
        console.log('🔍 Iniciando carga de reservas para cliente:', user.idcliente);
        
        // Verificar reservas vencidas primero
        try {
          await BookingService.verificarReservasVencidas(user.idcliente);
        } catch (verifyError) {
          console.warn('⚠️ Error verificando reservas vencidas:', verifyError);
          // Continuar aunque falle la verificación
        }
        
        // Cargar reservas del cliente
        const reservasData = await BookingService.getReservasByCliente(user.idcliente);
        console.log('📦 Datos de reservas recibidos:', reservasData);
        
        // Manejar diferentes formatos de respuesta
        let reservasArray = [];
        if (Array.isArray(reservasData)) {
          reservasArray = reservasData;
        } else if (reservasData?.data && Array.isArray(reservasData.data)) {
          reservasArray = reservasData.data;
        } else if (reservasData?.reservas && Array.isArray(reservasData.reservas)) {
          reservasArray = reservasData.reservas;
        }
        
        console.log('📋 Array de reservas procesado:', reservasArray.length);
        
        // Filtrar solo reservas activas
        const reservasActivas = reservasArray.filter((r: any) => r.estado === 'activa');
        console.log('✅ Reservas activas filtradas:', reservasActivas.length);
        
        setReservas(reservasActivas);
        
        if (reservasActivas.length === 0) {
          showNotification("No tienes reservas pendientes de pago", "info");
        }
        
      } catch (error) {
        console.error('❌ Error cargando reservas:', error);
        
        // Manejo específico de errores de conexión
        if (error instanceof TypeError && error.message.includes('fetch')) {
          setConnectionError(true);
          showNotification("No se pudo conectar al servidor. Verifique su conexión.", "error");
        } else if (error instanceof SyntaxError && error.message.includes('JSON')) {
          setConnectionError(true);
          showNotification("Error de comunicación con el servidor. Intente más tarde.", "error");
        } else {
          showNotification("Error cargando sus reservas. Por favor, intente más tarde.", "error");
        }
        
        // Establecer reservas vacías para que la página no falle
        setReservas([]);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading && isAuthenticated && user?.idcliente) {
      loadReservas();
    } else if (!authLoading && !isAuthenticated) {
      setLoading(false);
    }
  }, [user, authLoading, isAuthenticated]);

  // Calcular tiempo restante para una reserva
  const calcularTiempoRestante = (fechaReserva: string) => {
    const ahora = new Date();
    const fechaCreacion = new Date(fechaReserva);
    const fechaVencimiento = new Date(fechaCreacion.getTime() + 24 * 60 * 60 * 1000);
    
    const tiempoRestante = fechaVencimiento.getTime() - ahora.getTime();
    
    if (tiempoRestante <= 0) {
      return { vencida: true, texto: 'Vencida', color: 'text-red-600' };
    }
    
    const horas = Math.floor(tiempoRestante / (1000 * 60 * 60));
    const minutos = Math.floor((tiempoRestante % (1000 * 60 * 60)) / (1000 * 60));
    
    if (horas > 6) {
      return { vencida: false, texto: `${horas}h ${minutos}m restantes`, color: 'text-green-600' };
    } else if (horas > 2) {
      return { vencida: false, texto: `${horas}h ${minutos}m restantes`, color: 'text-yellow-600' };
    } else {
      return { vencida: false, texto: `${horas}h ${minutos}m restantes`, color: 'text-red-600' };
    }
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Confirmar/pagar una reserva
  const handlePagar = (idreserva: number) => {
    router.push(`/confirmar-reserva?id=${idreserva}`);
  };

  // Estado para el diálogo de confirmación
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [reservaToCancel, setReservaToCancel] = useState<{id: number, codigo: string, origen: string, destino: string} | null>(null);

  // Abrir diálogo de confirmación de cancelación
  const handleOpenCancelDialog = (reserva: any) => {
    setReservaToCancel({
      id: reserva.idreserva,
      codigo: reserva.codigoreserva,
      origen: reserva.vuelo?.origen || '',
      destino: reserva.vuelo?.destino || ''
    });
    setCancelDialogOpen(true);
  };

  // Cerrar diálogo de confirmación
  const handleCloseCancelDialog = () => {
    setCancelDialogOpen(false);
    setReservaToCancel(null);
  };

  // Cancelar una reserva
  const handleCancelar = async () => {
    if (!reservaToCancel) return;

    try {
      setCanceling(reservaToCancel.id);
      
      console.log('🚫 Intentando cancelar reserva:', reservaToCancel.id);
      await BookingService.cancelarReserva(reservaToCancel.id);
      
      // Remover la reserva de la lista
      setReservas(prev => prev.filter(r => r.idreserva !== reservaToCancel.id));
      
      showNotification("Reserva cancelada exitosamente", "success");
      handleCloseCancelDialog();
    } catch (error: any) {
      console.error('❌ Error cancelando reserva:', error);
      
      // Manejo específico de errores
      if (error instanceof TypeError && error.message.includes('fetch')) {
        showNotification("No se pudo conectar al servidor", "error");
      } else if (error instanceof SyntaxError && error.message.includes('JSON')) {
        showNotification("Error de comunicación con el servidor", "error");
      } else {
        showNotification(error.message || "Error al cancelar la reserva", "error");
      }
    } finally {
      setCanceling(null);
    }
  };

  if (authLoading || loading) {
    return (
      <>
        <Header showCartButton={false} />
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center pt-28">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-slate-600 font-medium">Cargando reservas...</p>
          </div>
        </div>
      </>
    );
  }

  if (!isAuthenticated || !user) {
    router.push('/password/login');
    return null;
  }

  return (
    <>
      <Header showCartButton={false} />

      {/* Notificaciones */}
      {notification && (
        <div
          className={cn(
            "fixed top-20 right-6 z-50 px-6 py-4 rounded-xl shadow-2xl",
            "flex items-center gap-3 animate-slide-in-right backdrop-blur-xl border-2",
            notification.type === "success" && "bg-green-500/95 border-green-300 text-white",
            notification.type === "error" && "bg-red-500/95 border-red-300 text-white",
            notification.type === "info" && "bg-blue-500/95 border-blue-300 text-white"
          )}
        >
          <Icon
            name={notification.type === "success" ? "CheckCircle" : notification.type === "error" ? "Alert" : "Info"}
            className="w-6 h-6"
          />
          <span className="font-semibold">{notification.message}</span>
        </div>
      )}

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 pt-28 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header con botón de volver */}
          <div className="mb-8">
            {/* Botón de volver atrás */}
            <div className="mb-6">
              <button
                onClick={() => router.back()}
                className={cn(
                  "flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4",
                  "py-2 px-3 rounded-lg hover:bg-blue-50",
                  "transition-all duration-300 font-medium",
                  "hover:scale-105 active:scale-95"
                )}
              >
                <Icon name="ArrowBack" className="w-5 h-5" />
                Volver atrás
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-800">Pagar Reservas</h1>
                <p className="text-slate-600 mt-2">
                  Gestiona y confirma tus reservas pendientes
                </p>
              </div>
            </div>
          </div>

          {/* Mostrar error de conexión si existe */}
          {connectionError && (
            <div className="mb-8 p-6 bg-orange-50/80 backdrop-blur-xl border border-orange-200 rounded-2xl">
              <div className="flex items-start gap-4">
                <Icon name="Alert" className="w-7 h-7 text-orange-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold text-orange-800 mb-2">
                    ⚠️ Problema de conexión
                  </p>
                  <p className="text-sm text-orange-700 leading-relaxed mb-4">
                    No se pudieron cargar las reservas. Por favor, verifica que el servidor esté funcionando 
                    e intenta recargar la página.
                  </p>
                  <button
                    onClick={() => window.location.reload()}
                    className={cn(
                      "px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-700",
                      "hover:from-orange-700 hover:to-orange-800 text-white",
                      "rounded-xl font-bold transition-all duration-300",
                      "shadow-lg hover:shadow-xl hover:scale-105 active:scale-95",
                      "flex items-center gap-2"
                    )}
                  >
                    <Icon name="CompareArrows" className="w-4 h-4" />
                    Reintentar
                  </button>
                </div>
              </div>
            </div>
          )}

          {reservas.length > 0 ? (
            <>
              {/* Información importante */}
              <div className="mb-8 p-6 bg-yellow-50/80 backdrop-blur-xl border border-yellow-200 rounded-2xl">
                <div className="flex items-start gap-4">
                  <Icon name="Clock" className="w-7 h-7 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-yellow-800 mb-2">
                      ⚠️ Recordatorio importante
                    </p>
                    <p className="text-sm text-yellow-700 leading-relaxed">
                      Las reservas expiran automáticamente después de 24 horas. 
                      Confirma tu pago antes de que expire el tiempo límite.
                    </p>
                  </div>
                </div>
              </div>

              {/* Lista de reservas */}
              <div className="grid gap-6">
                {reservas.map((reserva) => {
                  const tiempoRestante = calcularTiempoRestante(reserva.fechareserva);
                  
                  return (
                    <div key={reserva.idreserva} className="bg-white/80 backdrop-blur-xl rounded-2xl border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.01]">
                      <div className="p-8">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                          {/* Información de la reserva */}
                          <div className="flex-1">
                            <div className="flex items-center gap-4 mb-4">
                              <div className="p-3 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-xl">
                                <Icon name="Flight" className="w-7 h-7 text-blue-600" />
                              </div>
                              <div>
                                <h3 className="text-2xl font-bold text-slate-800">
                                  {reserva.vuelo?.origen} → {reserva.vuelo?.destino}
                                </h3>
                                <p className="text-sm text-slate-500">
                                  Código: <span className="font-mono font-semibold text-blue-600">{reserva.codigoreserva}</span>
                                </p>
                              </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-slate-600">Fecha del vuelo</p>
                                <p className="font-medium text-slate-800">
                                  {reserva.vuelo?.fechasalida && formatDate(reserva.vuelo.fechasalida)}
                                </p>
                              </div>
                              <div>
                                <p className="text-slate-600">Fecha de reserva</p>
                                <p className="font-medium text-slate-800">
                                  {formatDate(reserva.fechareserva)}
                                </p>
                              </div>
                              <div>
                                <p className="text-slate-600">Tiempo restante</p>
                                <p className={cn("font-medium", tiempoRestante.color)}>
                                  ⏰ {tiempoRestante.texto}
                                </p>
                              </div>
                              <div>
                                <p className="text-slate-600">Total a pagar</p>
                                <p className="text-xl font-bold text-blue-600">
                                  ${reserva.totalreserva?.toLocaleString('es-CO')} COP
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Acciones */}
                          <div className="flex flex-col sm:flex-row gap-3 lg:flex-col lg:w-52">
                            <button
                              onClick={() => handlePagar(reserva.idreserva)}
                              disabled={tiempoRestante.vencida}
                              className={cn(
                                "flex-1 px-6 py-4 rounded-xl font-bold transition-all duration-300",
                                "flex items-center justify-center gap-2 shadow-lg hover:shadow-xl",
                                "hover:scale-105 active:scale-95",
                                tiempoRestante.vencida
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed hover:scale-100"
                                  : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                              )}
                            >
                              <Icon name="CreditCard" className="w-5 h-5" />
                              {tiempoRestante.vencida ? "Vencida" : "Pagar Ahora"}
                            </button>

                            <button
                              onClick={() => handleOpenCancelDialog(reserva)}
                              disabled={canceling === reserva.idreserva || tiempoRestante.vencida}
                              className={cn(
                                "flex-1 px-6 py-4 rounded-xl font-bold transition-all duration-300",
                                "flex items-center justify-center gap-2 shadow-lg hover:shadow-xl",
                                "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800",
                                "text-white border border-red-600 hover:border-red-700",
                                "hover:scale-105 active:scale-95",
                                "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                              )}
                            >
                              {canceling === reserva.idreserva ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                                  Cancelando...
                                </>
                              ) : (
                                <>
                                  <Icon name="Close" className="w-5 h-5" />
                                  Cancelar
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* Estado vacío */
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <div className="p-4 bg-blue-100 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                  <Icon name="Flight" className="w-10 h-10 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-3">
                  No hay reservas pendientes
                </h2>
                <p className="text-slate-600 mb-8">
                  Todas tus reservas han sido confirmadas o han expirado.
                  ¿Quieres buscar nuevos vuelos?
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => router.push('/busqueda')}
                    className={cn(
                      "px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700",
                      "hover:from-blue-700 hover:to-blue-800 text-white",
                      "rounded-xl font-bold transition-all duration-300",
                      "shadow-lg hover:shadow-xl hover:scale-105 active:scale-95",
                      "flex items-center justify-center gap-2"
                    )}
                  >
                    <Icon name="Search" className="w-5 h-5" />
                    Buscar Vuelos
                  </button>
                  <button
                    onClick={() => router.push('/historial-vuelos')}
                    className={cn(
                      "px-8 py-4 bg-gradient-to-r from-gray-100 to-gray-200",
                      "hover:from-gray-200 hover:to-gray-300 text-gray-700",
                      "rounded-xl font-bold transition-all duration-300",
                      "shadow-lg hover:shadow-xl hover:scale-105 active:scale-95",
                      "flex items-center justify-center gap-2",
                      "border border-gray-300 hover:border-gray-400"
                    )}
                  >
                    <Icon name="List" className="w-5 h-5" />
                    Historial de Viajes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Diálogo de confirmación de cancelación */}
      {cancelDialogOpen && reservaToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-scale-in">
            {/* Header del diálogo */}
            <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-full">
                  <Icon name="Alert" className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">Confirmar Cancelación</h3>
              </div>
            </div>

            {/* Contenido */}
            <div className="p-6">
              <p className="text-slate-700 mb-4">
                ¿Estás seguro de que deseas cancelar esta <strong>reserva</strong>?
              </p>
              
              {/* Información de la reserva */}
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-4 mb-4 border border-slate-200">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Icon name="Flight" className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-semibold text-slate-600">Código:</span>
                    <span className="text-sm font-mono font-bold text-blue-600">{reservaToCancel.codigo}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icon name="Place" className="w-4 h-4 text-slate-600" />
                    <span className="text-sm font-semibold text-slate-600">Ruta:</span>
                    <span className="text-sm font-medium text-slate-800">
                      {reservaToCancel.origen} → {reservaToCancel.destino}
                    </span>
                  </div>
                </div>
              </div>

              {/* Advertencia */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                <div className="flex gap-3">
                  <Icon name="Info" className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-yellow-800 font-medium mb-1">
                      Esta acción no se puede deshacer
                    </p>
                    <p className="text-xs text-yellow-700">
                      Los asientos serán liberados automáticamente.
                    </p>
                  </div>
                </div>
              </div>

              {/* Botones */}
              <div className="flex gap-3">
                <button
                  onClick={handleCloseCancelDialog}
                  disabled={canceling === reservaToCancel.id}
                  className={cn(
                    "flex-1 px-6 py-3 rounded-xl font-bold transition-all duration-300",
                    "bg-gradient-to-r from-slate-100 to-slate-200",
                    "hover:from-slate-200 hover:to-slate-300 text-slate-700",
                    "border border-slate-300 hover:border-slate-400",
                    "hover:scale-105 active:scale-95",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  )}
                >
                  No, mantener
                </button>
                <button
                  onClick={handleCancelar}
                  disabled={canceling === reservaToCancel.id}
                  className={cn(
                    "flex-1 px-6 py-3 rounded-xl font-bold transition-all duration-300",
                    "bg-gradient-to-r from-red-600 to-red-700",
                    "hover:from-red-700 hover:to-red-800 text-white",
                    "shadow-lg hover:shadow-xl",
                    "hover:scale-105 active:scale-95",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
                    "flex items-center justify-center gap-2"
                  )}
                >
                  {canceling === reservaToCancel.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Cancelando...
                    </>
                  ) : (
                    <>
                      <Icon name="Close" className="w-5 h-5" />
                      Sí, cancelar
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}