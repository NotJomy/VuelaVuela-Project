"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TailwindStyles, cn } from "../../src/styles/tailwind-components";
import { Icon, Header } from "../../src/components";
import { FlightCard } from "./FlightCard";
import { cartWithFlightService, EnrichedCartItem } from "../../src/services/cartWithFlightService";
import { useAuth } from "../../src/contexts/AuthContext";



export default function CartPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [flights, setFlights] = useState<EnrichedCartItem[]>([]);
  const [selectedFlights, setSelectedFlights] = useState<number[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [loading, setLoading] = useState(false);

  // Cargar carrito desde la base de datos
  const loadCart = async () => {
    if (!user || !isAuthenticated) {
      console.log('🚫 Usuario no autenticado, no se puede cargar carrito');
      return;
    }
    
    if (!user.idcliente) {
      console.error('❌ Usuario sin idcliente, no se puede cargar carrito');
      showNotification("Error: Usuario sin ID de cliente", "error");
      return;
    }
    
    try {
      setLoading(true);
      const enrichedFlights = await cartWithFlightService.getEnrichedCart(user.idcliente);
      setFlights(enrichedFlights);
    } catch (error) {
      console.error('Error cargando carrito:', error);
      showNotification("Error cargando carrito", "error");
    } finally {
      setLoading(false);
    }
  };

  // Cargar carrito al montar el componente
  useEffect(() => {
    if (authLoading) return; // Esperar a que termine la carga de autenticación
    
    if (!isAuthenticated || !user) {
      router.push('/password/login');
      return;
    }
    
    loadCart();
  }, [user, isAuthenticated, authLoading, router]);

  // Actualizar estado de expiración cada minuto
  useEffect(() => {
    const interval = setInterval(() => {
      if (user && isAuthenticated && flights.length > 0) {
        loadCart(); // Recargar carrito para actualizar estado de expiración
      }
    }, 60000); // Cada 60 segundos

    return () => clearInterval(interval);
  }, [user, isAuthenticated, flights.length]);

  // Mostrar notificación temporal
  const showNotification = (message: string, type: "success" | "error" | "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSelectFlight = (id: number) => {
    setSelectedFlights((prev) =>
      prev.includes(id) ? prev.filter((fId) => fId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    // Solo seleccionar vuelos no expirados
    const validFlights = flights.filter(f => !f.isExpired);
    const validFlightIds = validFlights.map(f => f.idVuelo);
    
    if (selectedFlights.length === validFlightIds.length) {
      setSelectedFlights([]);
    } else {
      setSelectedFlights(validFlightIds);
    }
  };

  const handleDeleteFlight = async (id: number) => {
    if (!user?.idcliente) {
      showNotification("Error: Usuario no válido", "error");
      return;
    }
    
    try {
      setLoading(true);
      const updatedFlights = await cartWithFlightService.removeFlightFromCart(user.idcliente, id);
      setFlights(updatedFlights);
      setSelectedFlights((prev) => prev.filter((fId) => fId !== id));
      showNotification("Vuelo eliminado del carrito", "success");
    } catch (error) {
      console.error('Error eliminando vuelo:', error);
      showNotification("Error eliminando vuelo del carrito", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (!user?.idcliente) {
      showNotification("Error: Usuario no válido", "error");
      return;
    }
    
    try {
      setLoading(true);
      // Eliminar cada vuelo seleccionado
      for (const vueloId of selectedFlights) {
        await cartWithFlightService.removeFlightFromCart(user.idcliente, vueloId);
      }
      // Recargar carrito
      await loadCart();
      const count = selectedFlights.length;
      setSelectedFlights([]);
      setShowDeleteDialog(false);
      showNotification(`${count} vuelo(s) eliminado(s)`, "success");
    } catch (error) {
      console.error('Error eliminando vuelos seleccionados:', error);
      showNotification("Error eliminando vuelos seleccionados", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassengers = async (id: number, passengers: number) => {
    if (passengers < 1 || passengers > 5) return;
    
    if (!user?.idcliente) {
      showNotification("Error: Usuario no válido", "error");
      return;
    }
    
    try {
      const updatedFlights = await cartWithFlightService.updatePassengers(user.idcliente, id, passengers);
      setFlights(updatedFlights);
    } catch (error) {
      console.error('Error actualizando pasajeros:', error);
      showNotification("Error actualizando número de pasajeros", "error");
    }
  };



  const handleCheckout = (type: 'compra' | 'reserva') => {
    if (flights.length === 0) {
      showNotification("No hay vuelos en el carrito", "error");
      return;
    }

    // Filtrar vuelos no expirados
    const validFlights = flights.filter(f => !f.isExpired);
    const expiredFlights = flights.filter(f => f.isExpired);

    // Verificar si hay vuelos expirados
    if (expiredFlights.length > 0) {
      if (validFlights.length === 0) {
        showNotification("Todos los vuelos en el carrito han expirado. Elimínalos antes de continuar.", "error");
        return;
      } else {
        showNotification(`${expiredFlights.length} vuelo(s) expirado(s) serán excluidos del proceso de compra.`, "info");
      }
    }

    // Validar que no se excedan 5 pasajeros por vuelo (solo vuelos válidos)
    const invalidFlight = validFlights.find(f => f.passengers > 5);
    if (invalidFlight) {
      showNotification("Un vuelo no puede tener más de 5 pasajeros", "error");
      return;
    }

    // Redirigir a la página de checkout con los vuelos válidos
    const flightIds = validFlights.map(f => f.idVuelo).join(',');
    const passengers = validFlights.map(f => f.passengers).join(',');
    
    router.push(`/checkout?flights=${flightIds}&passengers=${passengers}&type=${type}`);
  };

  const subtotal = flights
    .filter(flight => !flight.isExpired) // Solo incluir vuelos no expirados
    .reduce((sum, flight) => {
      // Usar costo si está disponible, si no usar price, si no usar 0
      const precio = flight.costo || flight.price || 0;
      const pasajeros = flight.passengers || 0;
      
      // Verificar que ambos valores sean números válidos
      if (isNaN(precio) || isNaN(pasajeros)) {
        console.warn(`⚠️ Valores inválidos para vuelo ${flight.idVuelo}: precio=${precio}, pasajeros=${pasajeros}`);
        return sum;
      }
      
      return sum + (precio * pasajeros);
    }, 0);
  const expiredFlightsCount = flights.filter(f => f.isExpired).length;
  const total = subtotal;

  // Mostrar loading mientras se autentica
  if (authLoading) {
    return (
      <>
        <Header showCartButton={false} />
        <div className="min-h-screen bg-white flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-slate-600 font-medium">Cargando...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Header */}
      <Header showCartButton={false} />

      {/* Notificaciones */}
      {notification && (
        <div
          className={cn(
            "fixed top-20 right-6 z-50 px-6 py-4 rounded-xl shadow-2xl",
            "flex items-center gap-3 animate-slide-in-right",
            "backdrop-blur-xl border-2",
            notification.type === "success" &&
              "bg-green-500/95 border-green-300 text-white",
            notification.type === "error" &&
              "bg-red-500/95 border-red-300 text-white",
            notification.type === "info" &&
              "bg-blue-500/95 border-blue-300 text-white"
          )}
        >
          <Icon
            name={
              notification.type === "success"
                ? "CheckCircle"
                : notification.type === "error"
                ? "Alert"
                : "Info"
            }
            className="w-6 h-6"
          />
          <span className="font-semibold">{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="ml-2 hover:opacity-80 transition-opacity"
          >
            <Icon name="X" className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="min-h-screen bg-white">
        {/* Contenido principal */}
        <div className={cn(TailwindStyles.mainContainer, "pt-8 pb-12")}>
          <div className="mb-6">
            {/* Header con botón de volver */}
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={() => router.push('/busqueda')}
                className="p-2 hover:bg-blue-100 rounded-full transition-colors duration-200 flex-shrink-0"
              >
                <Icon name="ArrowBack" className="w-6 h-6 text-blue-600" />
              </button>
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Icon name="ShoppingCart" className="w-8 h-8 text-blue-600" />
                <h1 className="text-3xl font-bold text-slate-800">Carrito de Compras</h1>
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                  {flights.length} {flights.length === 1 ? 'vuelo' : 'vuelos'}
                </span>
              </div>
            </div>
          </div>
          <div className="grid lg:grid-cols-3 gap-8">
          {/* Lista de vuelos */}
          <div className="lg:col-span-2">
            {/* Botón para volver a búsqueda */}
            <div className="mb-4">
              <button
                onClick={() => router.push('/busqueda')}
                className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 
                         rounded-lg transition-all duration-200 font-medium"
              >
                <Icon name="ArrowBack" className="w-5 h-5" />
                Volver a búsqueda
              </button>
            </div>
            
            {/* Panel de filtros y acciones */}
            <div className={TailwindStyles.filterPanel}>
              <div className="flex items-center gap-3">
                <Icon name="ShoppingCart" className="w-5 h-5 text-slate-600" />
                <span className="text-slate-600 font-medium">Carrito de Vuelos</span>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSelectAll}
                  className="py-3 px-6 bg-gradient-to-r from-slate-600 to-slate-700
                           hover:from-slate-700 hover:to-slate-800
                           text-white font-bold rounded-xl
                           transition-all duration-200 shadow-lg hover:shadow-xl
                           flex items-center justify-center gap-2 text-sm whitespace-nowrap"
                >
                  <Icon name={(() => {
                    const validFlights = flights.filter(f => !f.isExpired);
                    const validFlightIds = validFlights.map(f => f.idVuelo);
                    return selectedFlights.length === validFlightIds.length
                      ? "X"
                      : "CheckCircle";
                  })()} className="w-4 h-4" />
                  {(() => {
                    const validFlights = flights.filter(f => !f.isExpired);
                    const validFlightIds = validFlights.map(f => f.idVuelo);
                    return selectedFlights.length === validFlightIds.length
                      ? "Deseleccionar todos"
                      : "Seleccionar todos";
                  })()}
                </button>
                {selectedFlights.length > 0 && (
                  <button
                    onClick={() => setShowDeleteDialog(true)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700
                             text-white rounded-lg font-medium
                             transition-all duration-200 shadow-md hover:shadow-lg
                             flex items-center gap-2"
                  >
                    <Icon name="Trash" className="w-4 h-4" />
                    Eliminar ({selectedFlights.length})
                  </button>
                )}
              </div>
            </div>

            {/* Lista de vuelos */}
            <div className="space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  <span className="ml-3 text-slate-600 font-medium">Cargando carrito...</span>
                </div>
              ) : flights.length === 0 ? (
                <div className={TailwindStyles.emptyCart}>
                  <Icon name="ShoppingCart" className={TailwindStyles.emptyCartIcon} />
                  <h3 className={TailwindStyles.emptyCartTitle}>
                    Tu carrito está vacío
                  </h3>
                  <p className={TailwindStyles.emptyCartText}>
                    Agrega algunos vuelos para comenzar tu viaje
                  </p>
                  <button
                    onClick={() => router.push("/")}
                    className={cn(TailwindStyles.primaryButton, "mt-6")}
                  >
                    Buscar vuelos
                  </button>
                </div>
              ) : (
                <>
                  {flights.map((flight) => (
                    <FlightCard
                      key={flight.idVuelo || `flight-${Math.random()}`}
                      flight={flight}
                      selected={selectedFlights.includes(flight.idVuelo)}
                      onSelect={handleSelectFlight}
                      onDelete={handleDeleteFlight}
                      onUpdatePassengers={handleUpdatePassengers}
                    />
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Panel de resumen */}
          <div className="lg:col-span-1">
            <div className={TailwindStyles.cartSummaryPanel}>
              <h2 className={TailwindStyles.cartSummaryTitle}>
                Resumen de compra
              </h2>

              {/* Información sobre vuelos expirados */}
              {expiredFlightsCount > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-red-700">
                    <Icon name="Alert" className="w-4 h-4" />
                    <span className="text-sm font-semibold">
                      {expiredFlightsCount} vuelo(s) expirado(s)
                    </span>
                  </div>
                  <p className="text-xs text-red-600 mt-1">
                    Los vuelos expirados no se incluyen en el total
                  </p>
                </div>
              )}

              {/* Resumen de precios */}
              <div className="space-y-3">
                <div className={TailwindStyles.priceLineTotal}>
                  <span>Total</span>
                  <span>
                    $
                    {total.toLocaleString("es-CO", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    COP
                  </span>
                </div>
              </div>

              {/* Botones de checkout */}
              <div className="space-y-3">
                <button
                  onClick={() => handleCheckout('compra')}
                  disabled={flights.length === 0 || flights.filter(f => !f.isExpired).length === 0}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700
                           hover:from-blue-700 hover:to-blue-800
                           text-white font-bold rounded-xl
                           transition-all duration-200 shadow-lg hover:shadow-xl
                           disabled:opacity-50 disabled:cursor-not-allowed
                           flex items-center justify-center gap-2"
                >
                  <Icon name="AttachMoney" className="w-5 h-5" />
                  Comprar Ahora
                </button>

                <button
                  onClick={() => handleCheckout('reserva')}
                  disabled={flights.length === 0 || flights.filter(f => !f.isExpired).length === 0}
                  className="w-full py-4 bg-gradient-to-r from-green-600 to-green-700
                           hover:from-green-700 hover:to-green-800
                           text-white font-bold rounded-xl
                           transition-all duration-200 shadow-lg hover:shadow-xl
                           disabled:opacity-50 disabled:cursor-not-allowed
                           flex items-center justify-center gap-2"
                >
                  <Icon name="BookmarkAdd" className="w-5 h-5" />
                  Reservar (24h gratis)
                </button>
              </div>

              {/* Beneficios */}
              <div className={TailwindStyles.cartBenefitsBox}>
                <div className={TailwindStyles.cartBenefitItem}>
                  <Icon name="CheckCircle" className="w-4 h-4 text-blue-600" />
                  <p className="text-sm">
                    Las reservas solo se mantendrán por 24 horas
                  </p>
                </div>
                <div className={cn(TailwindStyles.cartBenefitItem, "mt-2")}>
                  <Icon name="CheckCircle" className="w-4 h-4 text-blue-600" />
                  <p className="text-sm">Precio final, sin cargos ocultos</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dialog de confirmación de eliminación múltiple */}
      {showDeleteDialog && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 
                     flex items-center justify-center p-4"
          onClick={() => setShowDeleteDialog(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6
                       transform transition-all duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-red-100 rounded-full">
                <Icon name="Alert" className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-800 mb-2">
                  ¿Eliminar vuelos seleccionados?
                </h3>
                <p className="text-slate-600">
                  Estás a punto de eliminar {selectedFlights.length} vuelo(s) de
                  tu carrito. Esta acción no se puede deshacer.
                </p>
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => setShowDeleteDialog(false)}
                className="px-6 py-2.5 border-2 border-gray-300 text-slate-700
                         hover:bg-gray-50 rounded-xl font-semibold
                         transition-all duration-200"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteSelected}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700
                         text-white rounded-xl font-semibold
                         transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}
