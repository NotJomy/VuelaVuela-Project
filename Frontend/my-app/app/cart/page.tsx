"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { TailwindStyles, cn } from "../../src/styles/tailwind-components";
import { Icon } from "../../src/components";
import { FlightCard } from "./FlightCard";

interface Flight {
  id: string;
  origin: string;
  destination: string;
  class: string;
  date: string;
  time: string;
  price: number;
  image: string;
  passengers: number;
  duration: string;
}

const initialFlights: Flight[] = [
  {
    id: "1",
    origin: "Pereira",
    destination: "Frankfurt",
    class: "Clase Estándar",
    date: "25 de septiembre de 2024",
    time: "10:30 AM",
    price: 2395000.55,
    image: "https://images.unsplash.com/photo-1578746401323-f997c71f4096?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJ1JTIwYWVyaWFsJTIwdmlld3xlbnwxfHx8fDE3NTkzMzA0MzV8MA&ixlib=rb-4.1.0&q=80&w=1080",
    passengers: 1,
    duration: "12h 30m",
  },
  {
    id: "2",
    origin: "Pereira",
    destination: "San Francisco",
    class: "Clase Estándar",
    date: "28 de septiembre de 2024",
    time: "2:15 PM",
    price: 2395000.65,
    image: "https://images.unsplash.com/photo-1670351502052-458736107ce1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzYW4lMjBmcmFuY2lzY28lMjBnb2xkZW4lMjBnYXRlfGVufDF8fHx8MTc1OTIzNzgyOXww&ixlib=rb-4.1.0&q=80&w=1080",
    passengers: 1,
    duration: "9h 45m",
  },
  {
    id: "3",
    origin: "Pereira",
    destination: "Bogotá",
    class: "Clase Estándar",
    date: "30 de septiembre de 2024",
    time: "8:00 AM",
    price: 2395000.65,
    image: "https://images.unsplash.com/photo-1706417391330-f35673bb0b27?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxib2dvdGElMjBjb2xvbWJpYSUyMGNpdHl8ZW58MXx8fHwxNzU5MzMwNDM0fDA&ixlib=rb-4.1.0&q=80&w=1080",
    passengers: 1,
    duration: "1h 15m",
  },
];

const discountCodes: Record<string, number> = {
  "VERANO2024": 10,
  "BIENVENIDA": 5,
  "VIP20": 20,
};

export default function CartPage() {
  const router = useRouter();
  const [flights, setFlights] = useState<Flight[]>(initialFlights);
  const [selectedFlights, setSelectedFlights] = useState<string[]>([]);
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{ 
    code: string; 
    percentage: number 
  } | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [filterClass, setFilterClass] = useState<string>("all");
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Mostrar notificación temporal
  const showNotification = (message: string, type: "success" | "error" | "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSelectFlight = (id: string) => {
    setSelectedFlights((prev) =>
      prev.includes(id) ? prev.filter((fId) => fId !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedFlights.length === filteredFlights.length) {
      setSelectedFlights([]);
    } else {
      setSelectedFlights(filteredFlights.map((f) => f.id));
    }
  };

  const handleDeleteFlight = (id: string) => {
    setFlights((prev) => prev.filter((f) => f.id !== id));
    setSelectedFlights((prev) => prev.filter((fId) => fId !== id));
    showNotification("Vuelo eliminado del carrito", "success");
  };

  const handleDeleteSelected = () => {
    setFlights((prev) => prev.filter((f) => !selectedFlights.includes(f.id)));
    const count = selectedFlights.length;
    setSelectedFlights([]);
    setShowDeleteDialog(false);
    showNotification(`${count} vuelo(s) eliminado(s)`, "success");
  };

  const handleUpdatePassengers = (id: string, passengers: number) => {
    if (passengers < 1 || passengers > 9) return;
    setFlights((prev) =>
      prev.map((f) => (f.id === id ? { ...f, passengers } : f))
    );
    showNotification("Número de pasajeros actualizado", "success");
  };

  const handleApplyDiscount = () => {
    const code = discountCode.toUpperCase();
    if (discountCodes[code]) {
      setAppliedDiscount({
        code,
        percentage: discountCodes[code],
      });
      showNotification(
        `¡Código de descuento aplicado! ${discountCodes[code]}% de descuento`,
        "success"
      );
      setDiscountCode("");
    } else {
      showNotification("Código de descuento inválido", "error");
    }
  };

  const handleRemoveDiscount = () => {
    setAppliedDiscount(null);
    showNotification("Código de descuento removido", "info");
  };

  const handleCheckout = () => {
    showNotification("Procediendo al pago...", "success");
    // Aquí puedes redirigir a la página de checkout
    // router.push('/checkout');
  };

  const filteredFlights =
    filterClass === "all"
      ? flights
      : flights.filter((f) => f.class === filterClass);

  const subtotal = filteredFlights.reduce(
    (sum, flight) => sum + flight.price * flight.passengers,
    0
  );
  const discountAmount = appliedDiscount
    ? (subtotal * appliedDiscount.percentage) / 100
    : 0;
  const total = subtotal - discountAmount;

  return (
    <div className={TailwindStyles.gradientBackground}>
      {/* Overlay de fondo */}
      <div className={TailwindStyles.backgroundOverlay} />

      {/* Notificaciones */}
      {notification && (
        <div
          className={cn(
            "fixed top-6 right-6 z-50 px-6 py-4 rounded-xl shadow-2xl",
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

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl shadow-lg border-b-2 border-gray-100">
        <div className={TailwindStyles.mainContainer}>
          <div className="flex items-center justify-between py-4">
            <div className={TailwindStyles.logoContainer}>
              <Icon name="Plane" className="w-10 h-10 text-blue-600" />
              <h1 className="text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                VUELAVUELA
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Icon name="ShoppingCart" className="w-6 h-6 text-slate-600" />
              <span className="text-slate-700 font-semibold">
                Carrito de Compras
              </span>
              <span className={TailwindStyles.cartCountBadge}>
                {filteredFlights.length}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <div className={cn(TailwindStyles.mainContainer, "pt-32 pb-12")}>
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Lista de vuelos */}
          <div className="lg:col-span-2">
            {/* Panel de filtros y acciones */}
            <div className={TailwindStyles.filterPanel}>
              <div className="flex items-center gap-3">
                <Icon name="Settings" className="w-5 h-5 text-slate-600" />
                <select
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="px-4 py-2 rounded-lg border-2 border-gray-200
                           focus:border-sky-500 focus:outline-none
                           transition-all duration-200 font-medium"
                >
                  <option value="all">Todas las clases</option>
                  <option value="Clase Estándar">Clase Estándar</option>
                  <option value="Clase Business">Clase Business</option>
                  <option value="Primera Clase">Primera Clase</option>
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSelectAll}
                  className={cn(
                    TailwindStyles.secondaryButton,
                    "text-sm whitespace-nowrap"
                  )}
                >
                  {selectedFlights.length === filteredFlights.length
                    ? "Deseleccionar todos"
                    : "Seleccionar todos"}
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
              {filteredFlights.length === 0 ? (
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
                filteredFlights.map((flight) => (
                  <FlightCard
                    key={flight.id}
                    flight={flight}
                    selected={selectedFlights.includes(flight.id)}
                    onSelect={handleSelectFlight}
                    onDelete={handleDeleteFlight}
                    onUpdatePassengers={handleUpdatePassengers}
                  />
                ))
              )}
            </div>
          </div>

          {/* Panel de resumen */}
          <div className="lg:col-span-1">
            <div className={TailwindStyles.cartSummaryPanel}>
              <h2 className={TailwindStyles.cartSummaryTitle}>
                Resumen de compra
              </h2>

              {/* Código de descuento */}
              <div className="mb-6">
                <label className={TailwindStyles.inputLabel}>
                  Código de descuento
                </label>
                {appliedDiscount ? (
                  <div className={TailwindStyles.discountBadge}>
                    <div className="flex items-center gap-2">
                      <Icon name="CheckCircle" className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-semibold text-green-700">
                        {appliedDiscount.code} (-{appliedDiscount.percentage}%)
                      </span>
                    </div>
                    <button
                      onClick={handleRemoveDiscount}
                      className="p-1 hover:bg-green-100 rounded-lg transition-colors"
                    >
                      <Icon name="X" className="w-4 h-4 text-green-600" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2 mt-2">
                    <input
                      type="text"
                      placeholder="Ej: VERANO2024"
                      value={discountCode}
                      onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === "Enter" && handleApplyDiscount()}
                      className={TailwindStyles.discountInput}
                    />
                    <button
                      onClick={handleApplyDiscount}
                      disabled={!discountCode}
                      className={TailwindStyles.discountButton}
                    >
                      Aplicar
                    </button>
                  </div>
                )}
                <p className="text-xs text-slate-500 mt-2">
                  Códigos disponibles: VERANO2024, BIENVENIDA, VIP20
                </p>
              </div>

              {/* Separador */}
              <div className="border-t-2 border-gray-200 my-6" />

              {/* Resumen de precios */}
              <div className="space-y-3">
                <div className={TailwindStyles.priceLine}>
                  <span className="font-medium">Subtotal</span>
                  <span className="font-semibold">
                    $
                    {subtotal.toLocaleString("es-CO", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    COP
                  </span>
                </div>
                {appliedDiscount && (
                  <div className="flex justify-between items-center py-2 text-green-600">
                    <span className="font-medium">
                      Descuento ({appliedDiscount.percentage}%)
                    </span>
                    <span className="font-semibold">
                      -$
                      {discountAmount.toLocaleString("es-CO", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      COP
                    </span>
                  </div>
                )}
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

              {/* Botón de checkout */}
              <button
                onClick={handleCheckout}
                disabled={filteredFlights.length === 0}
                className={TailwindStyles.checkoutButton}
              >
                Continuar con el pago
              </button>

              {/* Beneficios */}
              <div className={TailwindStyles.cartBenefitsBox}>
                <div className={TailwindStyles.cartBenefitItem}>
                  <Icon name="CheckCircle" className="w-4 h-4 text-blue-600" />
                  <p className="text-sm">
                    Cancelación gratuita en las primeras 24 horas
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
  );
}
