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
        
        // Filtrar solo reservas activas
        const reservasActivas = reservasData.data?.filter((r: any) => r.estado === 'activa') || [];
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

  // Cancelar una reserva
  const handleCancelar = async (idreserva: number, codigoreserva: string) => {
    const confirmCancel = confirm(`¿Está seguro de que desea cancelar la reserva ${codigoreserva}?\\n\\nEsta acción no se puede deshacer.`);
    
    if (!confirmCancel) return;

    try {
      setCanceling(idreserva);
      
      console.log('🚫 Intentando cancelar reserva:', idreserva);
      await BookingService.cancelarReserva(idreserva);
      
      // Remover la reserva de la lista
      setReservas(prev => prev.filter(r => r.idreserva !== idreserva));
      
      showNotification("Reserva cancelada exitosamente", "success");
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
        <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-24">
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

      <div className="min-h-screen bg-gray-50 pt-24 pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header con botón de volver */}
          <div className="mb-8">
            {/* Botón de volver atrás */}
            <div className="mb-4">
              <button
                onClick={() => router.back()}
                className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 
                         transition-colors duration-200 group"
              >
                <Icon name="ArrowBack" className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-200" />
                <span className="font-medium">Volver atrás</span>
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
            <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl">
              <div className="flex items-start gap-3">
                <Icon name="Alert" className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-orange-800 mb-1">
                    ⚠️ Problema de conexión
                  </p>
                  <p className="text-sm text-orange-700">
                    No se pudieron cargar las reservas. Por favor, verifica que el servidor esté funcionando 
                    e intenta recargar la página.
                  </p>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-3 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 
                             transition-colors text-sm font-medium"
                  >
                    Reintentar
                  </button>
                </div>
              </div>
            </div>
          )}

          {reservas.length > 0 ? (
            <>
              {/* Información importante */}
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <Icon name="Clock" className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-yellow-800 mb-1">
                      ⚠️ Recordatorio importante
                    </p>
                    <p className="text-sm text-yellow-700">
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
                    <div key={reserva.idreserva} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300">
                      <div className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                          {/* Información de la reserva */}
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <div className="p-2 bg-blue-100 rounded-lg">
                                <Icon name="Flight" className="w-6 h-6 text-blue-600" />
                              </div>
                              <div>
                                <h3 className="text-xl font-bold text-slate-800">
                                  {reserva.vuelo?.origen} → {reserva.vuelo?.destino}
                                </h3>
                                <p className="text-sm text-slate-600">
                                  Código: <span className="font-mono font-medium">{reserva.codigoreserva}</span>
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
                          <div className="flex flex-col sm:flex-row gap-3 lg:flex-col lg:w-48">
                            <button
                              onClick={() => handlePagar(reserva.idreserva)}
                              disabled={tiempoRestante.vencida}
                              className={cn(
                                "flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-200",
                                "flex items-center justify-center gap-2",
                                tiempoRestante.vencida
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                  : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl"
                              )}
                            >
                              <Icon name="CreditCard" className="w-5 h-5" />
                              {tiempoRestante.vencida ? "Vencida" : "Pagar Ahora"}
                            </button>

                            <button
                              onClick={() => handleCancelar(reserva.idreserva, reserva.codigoreserva)}
                              disabled={canceling === reserva.idreserva || tiempoRestante.vencida}
                              className="flex-1 px-6 py-3 bg-red-50 hover:bg-red-100 text-red-600 
                                       rounded-xl font-semibold transition-all duration-200
                                       border border-red-200 hover:border-red-300
                                       flex items-center justify-center gap-2
                                       disabled:opacity-50 disabled:cursor-not-allowed"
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
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={() => router.push('/busqueda')}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 
                             hover:from-blue-700 hover:to-blue-800 text-white 
                             rounded-xl font-semibold transition-all duration-200 
                             shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                  >
                    <Icon name="Search" className="w-5 h-5" />
                    Buscar Vuelos
                  </button>
                  <button
                    onClick={() => router.push('/historial-vuelos')}
                    className="px-6 py-3 bg-white hover:bg-gray-50 text-slate-700 
                             rounded-xl font-semibold transition-all duration-200 
                             border border-gray-300 hover:border-gray-400
                             flex items-center justify-center gap-2"
                  >
                    <Icon name="List" className="w-5 h-5" />
                    Ver Historial de Viajes
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}