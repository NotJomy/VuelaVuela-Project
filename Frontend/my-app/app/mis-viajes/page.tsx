"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header, Icon } from "../../src/components";
import { useAuth } from "../../src/contexts/AuthContext";
import BookingService from "../../src/services/bookingService";
import { cn } from "../../src/styles/tailwind-components";

type Tab = 'compras' | 'reservas';

export default function MisViajesPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<Tab>('compras');
  const [compras, setCompras] = useState<any[]>([]);
  const [reservas, setReservas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [canceling, setCanceling] = useState<number | null>(null);
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const showNotification = (message: string, type: "success" | "error" | "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Calcular tiempo restante para una reserva
  const calcularTiempoRestante = (fechaReserva: string) => {
    const ahora = new Date();
    const fechaCreacion = new Date(fechaReserva);
    const fechaVencimiento = new Date(fechaCreacion.getTime() + 24 * 60 * 60 * 1000); // +24 horas
    
    const tiempoRestante = fechaVencimiento.getTime() - ahora.getTime();
    
    if (tiempoRestante <= 0) {
      return { vencida: true, texto: 'Vencida' };
    }
    
    const horas = Math.floor(tiempoRestante / (1000 * 60 * 60));
    const minutos = Math.floor((tiempoRestante % (1000 * 60 * 60)) / (1000 * 60));
    
    if (horas > 0) {
      return { vencida: false, texto: `${horas}h ${minutos}m restantes` };
    } else {
      return { vencida: false, texto: `${minutos}m restantes` };
    }
  };

  // Cargar compras y reservas
  useEffect(() => {
    const loadData = async () => {
      if (!user?.idcliente) return;

      try {
        setLoading(true);
        
        // Primero verificar y actualizar reservas vencidas
        console.log('🕐 Verificando reservas vencidas...');
        await BookingService.verificarReservasVencidas(user.idcliente);
        
        // Luego cargar los datos actualizados
        const [comprasData, reservasData] = await Promise.all([
          BookingService.getComprasByCliente(user.idcliente),
          BookingService.getReservasByCliente(user.idcliente)
        ]);

        setCompras(comprasData.data || []);
        setReservas(reservasData.data || []);
      } catch (error) {
        console.error('Error cargando datos:', error);
        showNotification("Error cargando su historial", "error");
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading && isAuthenticated) {
      loadData();
    }
  }, [user, authLoading, isAuthenticated]);

  // Actualizar tiempo restante cada minuto
  useEffect(() => {
    if (activeTab === 'reservas' && reservas.length > 0) {
      const interval = setInterval(() => {
        // Forzar re-render para actualizar tiempos restantes
        setReservas(prev => [...prev]);
      }, 60000); // Cada 60 segundos

      return () => clearInterval(interval);
    }
  }, [activeTab, reservas.length]);

  // Cancelar una compra
  const handleCancelCompra = async (idcompra: number, fechaVuelo: string) => {
    // Verificar que falte más de 1 hora para el vuelo
    const horasHastaVuelo = (new Date(fechaVuelo).getTime() - Date.now()) / (1000 * 60 * 60);
    
    if (horasHastaVuelo < 1) {
      showNotification("No se puede cancelar. Debe ser al menos 1 hora antes del vuelo", "error");
      return;
    }

    if (!confirm("¿Está seguro que desea cancelar esta compra? Se le reembolsará el monto pagado.")) {
      return;
    }

    try {
      setCanceling(idcompra);
      await BookingService.cancelCompra(idcompra);
      showNotification("Compra cancelada exitosamente. Se procesará el reembolso", "success");
      
      // Recargar datos
      if (user?.idcliente) {
        const comprasData = await BookingService.getComprasByCliente(user.idcliente);
        setCompras(comprasData.data || []);
      }
    } catch (error: any) {
      console.error('Error cancelando compra:', error);
      showNotification(error.message || "Error cancelando la compra", "error");
    } finally {
      setCanceling(null);
    }
  };

  // Cancelar una reserva
  const handleCancelReserva = async (idreserva: number) => {
    if (!confirm("¿Está seguro que desea cancelar esta reserva?")) {
      return;
    }

    try {
      setCanceling(idreserva);
      await BookingService.cancelReserva(idreserva);
      showNotification("Reserva cancelada exitosamente", "success");
      
      // Recargar datos
      if (user?.idcliente) {
        const reservasData = await BookingService.getReservasByCliente(user.idcliente);
        setReservas(reservasData.data || []);
      }
    } catch (error: any) {
      console.error('Error cancelando reserva:', error);
      showNotification(error.message || "Error cancelando la reserva", "error");
    } finally {
      setCanceling(null);
    }
  };

  // Confirmar una reserva (convertir a compra)
  const handleConfirmarReserva = async (idreserva: number) => {
    router.push(`/confirmar-reserva?id=${idreserva}`);
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Verificar si una reserva está expirada
  const isReservaExpired = (fechareserva: string, vigencia: number) => {
    const expirationTime = new Date(fechareserva).getTime() + (vigencia * 60 * 60 * 1000);
    return Date.now() > expirationTime;
  };

  // Calcular tiempo restante de una reserva
  const getTimeRemaining = (fechareserva: string, vigencia: number) => {
    const expirationTime = new Date(fechareserva).getTime() + (vigencia * 60 * 60 * 1000);
    const remaining = expirationTime - Date.now();
    
    if (remaining <= 0) return "Expirada";
    
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m restantes`;
  };

  if (authLoading || loading) {
    return (
      <>
        <Header showCartButton={true} />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-slate-600 font-medium">Cargando...</p>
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
      <Header showCartButton={true} />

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

      <div className="min-h-screen bg-gray-50 pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
            >
              <Icon name="ArrowBack" className="w-5 h-5" />
              Volver
            </button>
            <h1 className="text-3xl font-bold text-slate-800">Mis Viajes</h1>
            <p className="text-slate-600 mt-2">
              Gestiona tus compras y reservas de vuelos
            </p>
          </div>

          {/* Tabs */}
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8">
                <button
                  onClick={() => setActiveTab('compras')}
                  className={cn(
                    "py-4 px-1 border-b-2 font-medium text-sm transition-colors",
                    activeTab === 'compras'
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  )}
                >
                  Compras ({compras.length})
                </button>
                <button
                  onClick={() => setActiveTab('reservas')}
                  className={cn(
                    "py-4 px-1 border-b-2 font-medium text-sm transition-colors",
                    activeTab === 'reservas'
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  )}
                >
                  Reservas ({reservas.length})
                </button>
              </nav>
            </div>
          </div>

          {/* Contenido de Compras */}
          {activeTab === 'compras' && (
            <div className="space-y-4">
              {compras.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
                  <Icon name="Flight" className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-slate-600 text-lg">No tienes compras registradas</p>
                  <button
                    onClick={() => router.push('/busqueda')}
                    className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Buscar vuelos
                  </button>
                </div>
              ) : (
                compras.map((compra) => (
                  <div key={compra.idcompra} className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-slate-800">
                          {compra.vuelo?.origen} → {compra.vuelo?.destino}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">
                          Código de compra: <span className="font-mono font-medium">{compra.codigocompra}</span>
                        </p>
                        <p className="text-sm text-slate-600">
                          Fecha de compra: {formatDate(compra.fechacompra)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "px-4 py-2 rounded-full text-sm font-medium",
                          compra.estado === 'confirmada'
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        )}
                      >
                        {compra.estado.charAt(0).toUpperCase() + compra.estado.slice(1)}
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-slate-600">Fecha del vuelo</p>
                        <p className="font-medium text-slate-800">
                          {compra.vuelo?.fechasalida && formatDate(compra.vuelo.fechasalida)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-600">Total pagado</p>
                        <p className="font-bold text-lg text-blue-600">
                          ${compra.totalpagado?.toLocaleString('es-CO')} COP
                        </p>
                      </div>
                    </div>

                    {compra.estado === 'confirmada' && (
                      <button
                        onClick={() => handleCancelCompra(compra.idcompra, compra.vuelo?.fechasalida)}
                        disabled={canceling === compra.idcompra}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {canceling === compra.idcompra ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            Cancelando...
                          </>
                        ) : (
                          <>
                            <Icon name="X" className="w-4 h-4" />
                            Cancelar compra
                          </>
                        )}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* Contenido de Reservas */}
          {activeTab === 'reservas' && (
            <div className="space-y-4">
              {reservas.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
                  <Icon name="BookmarkAdd" className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-slate-600 text-lg">No tienes reservas activas</p>
                  <button
                    onClick={() => router.push('/busqueda')}
                    className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Buscar vuelos
                  </button>
                </div>
              ) : (
                reservas.map((reserva) => {
                  const expired = isReservaExpired(reserva.fechareserva, reserva.vigencia);
                  const tiempoRestante = calcularTiempoRestante(reserva.fechareserva);
                  
                  return (
                    <div key={reserva.idreserva} className="bg-white rounded-2xl shadow-lg p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-slate-800">
                            {reserva.vuelo?.origen} → {reserva.vuelo?.destino}
                          </h3>
                          <p className="text-sm text-slate-600 mt-1">
                            Código de reserva: <span className="font-mono font-medium">{reserva.codigoreserva}</span>
                          </p>
                          <p className="text-sm text-slate-600">
                            Fecha de reserva: {formatDate(reserva.fechareserva)}
                          </p>
                          {/* Mostrar tiempo restante para reservas activas */}
                          {reserva.estado === 'activa' && (
                            <p className={cn(
                              "text-sm font-medium mt-1",
                              tiempoRestante.vencida ? "text-red-600" : "text-orange-600"
                            )}>
                              ⏰ {tiempoRestante.texto}
                            </p>
                          )}
                        </div>
                        <span
                          className={cn(
                            "px-4 py-2 rounded-full text-sm font-medium",
                            reserva.estado === 'activa' && !expired && !tiempoRestante.vencida
                              ? "bg-green-100 text-green-800"
                              : reserva.estado === 'confirmada'
                              ? "bg-blue-100 text-blue-800"
                              : reserva.estado === 'vencida' || tiempoRestante.vencida
                              ? "bg-red-100 text-red-800"
                              : "bg-gray-100 text-gray-800"
                          )}
                        >
                          {(expired || tiempoRestante.vencida) && reserva.estado === 'activa' 
                            ? 'Vencida' 
                            : reserva.estado.charAt(0).toUpperCase() + reserva.estado.slice(1)
                          }
                        </span>
                      </div>

                      {!expired && reserva.estado === 'activa' && (
                        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
                          <div className="flex items-center gap-2">
                            <Icon name="Clock" className="w-5 h-5 text-yellow-600" />
                            <p className="text-sm font-medium text-yellow-800">
                              {getTimeRemaining(reserva.fechareserva, reserva.vigencia)}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-slate-600">Fecha del vuelo</p>
                          <p className="font-medium text-slate-800">
                            {reserva.vuelo?.fechasalida && formatDate(reserva.vuelo.fechasalida)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600">Total</p>
                          <p className="font-bold text-lg text-blue-600">
                            ${reserva.totalreserva?.toLocaleString('es-CO')} COP
                          </p>
                        </div>
                      </div>

                      {!expired && reserva.estado === 'activa' && (
                        <div className="flex gap-3">
                          <button
                            onClick={() => handleConfirmarReserva(reserva.idreserva)}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                          >
                            <Icon name="CheckCircle" className="w-4 h-4" />
                            Confirmar y pagar
                          </button>
                          <button
                            onClick={() => handleCancelReserva(reserva.idreserva)}
                            disabled={canceling === reserva.idreserva}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            {canceling === reserva.idreserva ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Cancelando...
                              </>
                            ) : (
                              <>
                                <Icon name="X" className="w-4 h-4" />
                                Cancelar
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
