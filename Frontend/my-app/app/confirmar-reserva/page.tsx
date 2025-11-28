"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Header, Icon } from "../../src/components";
import { useAuth } from "../../src/contexts/AuthContext";
import BookingService from "../../src/services/bookingService";
import TarjetasService from "../../src/services/TarjetasService";
import { cn } from "../../src/styles/tailwind-components";

function ConfirmarReservaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const reservaId = searchParams.get('id');

  const [reserva, setReserva] = useState<any>(null);
  const [cards, setCards] = useState<any[]>([]);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const showNotification = (message: string, type: "success" | "error" | "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Cargar datos de la reserva y tarjetas
  useEffect(() => {
    const loadData = async () => {
      if (!user?.idcliente || !reservaId) return;

      try {
        setLoading(true);

        // Cargar reservas del cliente y buscar la específica
        const reservasData = await BookingService.getReservasByCliente(user.idcliente);
        const foundReserva = reservasData.data?.find((r: any) => r.idreserva === parseInt(reservaId));

        if (!foundReserva) {
          showNotification("Reserva no encontrada", "error");
          router.push('/mis-viajes');
          return;
        }

        // Verificar que la reserva esté activa
        if (foundReserva.estado !== 'activa') {
          showNotification("Esta reserva ya no está disponible para confirmar", "error");
          router.push('/mis-viajes');
          return;
        }

        setReserva(foundReserva);

        // Cargar tarjetas
        const cardsData = await TarjetasService.obtenerTarjetas(user.idcliente);
        if (cardsData.success && cardsData.data) {
          setCards(cardsData.data);
        }
      } catch (error) {
        console.error('Error cargando datos:', error);
        showNotification("Error cargando información", "error");
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading && isAuthenticated) {
      loadData();
    }
  }, [user, reservaId, authLoading, isAuthenticated, router]);

  // Confirmar la reserva
  const handleConfirmar = async () => {
    if (!selectedCard) {
      showNotification("Seleccione un método de pago", "error");
      return;
    }

    if (!reserva) {
      showNotification("Error: Datos de reserva no disponibles", "error");
      return;
    }

    // Validar saldo
    const selectedCardData = cards.find(c => c.idmetodo === selectedCard);
    if (!selectedCardData) {
      showNotification("Error: Tarjeta no encontrada", "error");
      return;
    }

    if (selectedCardData.saldo < reserva.totalreserva) {
      showNotification("Saldo insuficiente en la tarjeta seleccionada", "error");
      return;
    }

    if (!confirm(`¿Confirmar reserva y procesar pago de $${reserva.totalreserva?.toLocaleString('es-CO')} COP?`)) {
      return;
    }

    try {
      setProcessing(true);
      
      console.log('🔄 Confirmando reserva con datos:', {
        idreserva: reserva.idreserva,
        idmetodopago: selectedCard
      });
      
      await BookingService.confirmarReserva(reserva.idreserva, selectedCard);
      
      showNotification("¡Reserva confirmada y pago procesado exitosamente!", "success");
      
      // Redirigir después de 2 segundos
      setTimeout(() => {
        router.push('/mis-viajes');
      }, 2000);
    } catch (error: any) {
      console.error('Error confirmando reserva:', error);
      
      // Extraer mensaje de error más específico
      let errorMessage = "Error procesando el pago";
      if (error.message) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      showNotification(errorMessage, "error");
    } finally {
      setProcessing(false);
    }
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

  // Calcular tiempo restante
  const getTimeRemaining = () => {
    if (!reserva) return "";
    
    const expirationTime = new Date(reserva.fechareserva).getTime() + (reserva.vigencia * 60 * 60 * 1000);
    const remaining = expirationTime - Date.now();
    
    if (remaining <= 0) return "Expirada";
    
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m restantes`;
  };

  if (authLoading || loading) {
    return (
      <>
        <Header showCartButton={false} />
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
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

  if (!reserva) {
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => router.push('/mis-viajes')}
              className={cn(
                "flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4",
                "py-2 px-3 rounded-lg hover:bg-blue-50",
                "transition-all duration-300 font-medium",
                "hover:scale-105 active:scale-95"
              )}
            >
              <Icon name="ArrowBack" className="w-5 h-5" />
              Volver a Mis Viajes
            </button>
            <h1 className="text-3xl font-bold text-slate-800">Confirmar Reserva</h1>
            <p className="text-slate-600 mt-2">
              Complete el pago para confirmar su reserva
            </p>
          </div>

          {/* Alerta de tiempo restante */}
          <div className="mb-8 p-6 bg-yellow-50/80 backdrop-blur-xl border border-yellow-200 rounded-2xl">
            <div className="flex items-center gap-4">
              <Icon name="Clock" className="w-7 h-7 text-yellow-600 flex-shrink-0" />
              <div>
                <p className="font-bold text-yellow-800">
                  Tiempo restante para confirmar: {getTimeRemaining()}
                </p>
                <p className="text-sm text-yellow-700 mt-1 leading-relaxed">
                  Esta reserva expirará si no se confirma dentro del tiempo límite
                </p>
              </div>
            </div>
          </div>

          <div className="grid xl:grid-cols-4 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Información de la reserva */}
            <div className="xl:col-span-3 lg:col-span-2">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-white/20 shadow-xl p-8 mb-8">
                <h2 className="text-2xl font-bold text-slate-800 mb-6">Detalles de la Reserva</h2>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-slate-600">Código de Reserva</p>
                    <p className="text-lg font-mono font-bold text-blue-600">{reserva.codigoreserva}</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-slate-600">Vuelo</p>
                      <p className="font-semibold text-slate-800">
                        {reserva.vuelo?.origen} → {reserva.vuelo?.destino}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-600">Fecha del Vuelo</p>
                      <p className="font-semibold text-slate-800">
                        {reserva.vuelo?.fechasalida && formatDate(reserva.vuelo.fechasalida)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-slate-600">Fecha de Reserva</p>
                    <p className="font-medium text-slate-800">{formatDate(reserva.fechareserva)}</p>
                  </div>
                </div>
              </div>

              {/* Selección de método de pago */}
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-white/20 shadow-xl p-8">
                <h2 className="text-2xl font-bold text-slate-800 mb-6">Método de Pago</h2>

                {cards.length > 0 ? (
                  <div className="space-y-3">
                    {cards.map((card) => (
                      <button
                        key={card.idmetodo}
                        onClick={() => setSelectedCard(card.idmetodo)}
                        className={cn(
                          "w-full p-4 border-2 rounded-xl text-left transition-all duration-200",
                          selectedCard === card.idmetodo
                            ? "border-blue-600 bg-blue-50"
                            : "border-gray-300 hover:border-gray-400"
                        )}
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-bold text-slate-800">{card.nombre_tarjeta}</p>
                            <p className="text-sm text-slate-600">•••• {card.numerotarjeta.slice(-4)}</p>
                            <p className={cn(
                              "text-sm font-medium mt-1",
                              card.saldo >= reserva.totalreserva ? "text-green-600" : "text-red-600"
                            )}>
                              Saldo: ${card.saldo?.toLocaleString('es-CO')} COP
                              {card.saldo < reserva.totalreserva && " (Insuficiente)"}
                            </p>
                          </div>
                          {selectedCard === card.idmetodo && (
                            <Icon name="CheckCircle" className="text-blue-600 w-6 h-6" />
                          )}
                        </div>
                      </button>
                    ))}

                    <button
                      onClick={() => router.push('/tarjetas')}
                      className={cn(
                        "w-full p-6 border-2 border-dashed border-gray-300 rounded-xl text-center",
                        "hover:border-blue-600 hover:bg-blue-50 transition-all duration-300",
                        "hover:scale-105 active:scale-95"
                      )}
                    >
                      <Icon name="Add" className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                      <span className="text-blue-600 font-medium">Agregar nueva tarjeta</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Icon name="Alert" className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <p className="text-slate-600 mb-4">No tienes tarjetas registradas</p>
                    <button
                      onClick={() => router.push('/tarjetas')}
                      className={cn(
                        "px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700",
                        "hover:from-blue-700 hover:to-blue-800 text-white",
                        "rounded-xl font-bold transition-all duration-300",
                        "shadow-lg hover:shadow-xl hover:scale-105 active:scale-95",
                        "flex items-center justify-center gap-2"
                      )}
                    >
                      <Icon name="Add" className="w-5 h-5" />
                      Agregar tarjeta
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Resumen de pago */}
            <div className="xl:col-span-1 lg:col-span-1">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-white/20 shadow-xl p-8 sticky top-28">
                <h3 className="text-2xl font-bold text-slate-800 mb-6">Resumen de Pago</h3>

                <div className="space-y-3 mb-6 pb-6 border-b">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total de la reserva</span>
                    <span className="font-semibold text-slate-800">
                      ${reserva.totalreserva?.toLocaleString('es-CO')} COP
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-6 pb-6 border-b-2">
                  <span className="text-lg font-bold text-slate-800">Total a Pagar</span>
                  <span className="text-2xl font-bold text-blue-600">
                    ${reserva.totalreserva?.toLocaleString('es-CO')} COP
                  </span>
                </div>

                <button
                  onClick={handleConfirmar}
                  disabled={!selectedCard || processing}
                  className={cn(
                    "w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700",
                    "hover:from-blue-700 hover:to-blue-800",
                    "text-white font-bold rounded-xl",
                    "transition-all duration-300 shadow-lg hover:shadow-xl",
                    "hover:scale-105 active:scale-95",
                    "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
                    "flex items-center justify-center gap-2"
                  )}
                >
                  {processing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Procesando...
                    </>
                  ) : (
                    <>
                      <Icon name="CheckCircle" className="w-5 h-5" />
                      Confirmar y Pagar
                    </>
                  )}
                </button>

                <div className="mt-6 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Icon name="CheckCircle" className="w-4 h-4 text-green-600" />
                    <span>Confirmación inmediata</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Icon name="CheckCircle" className="w-4 h-4 text-green-600" />
                    <span>Código de confirmación por email</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Icon name="CheckCircle" className="w-4 h-4 text-green-600" />
                    <span>Cancelación hasta 1h antes del vuelo</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function ConfirmarReservaPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600 font-medium">Cargando...</p>
        </div>
      </div>
    }>
      <ConfirmarReservaContent />
    </Suspense>
  );
}
