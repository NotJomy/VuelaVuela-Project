"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Header, Icon } from "../../src/components";
import { useAuth } from "../../src/contexts/AuthContext";
import { cartWithFlightService, EnrichedCartItem } from "../../src/services/cartWithFlightService";
import BookingService from "../../src/services/bookingService";
import TarjetasService from "../../src/services/TarjetasService";
import { TravelerInfo, FlightClass, TransactionType } from "../../src/types/booking";
import { cn } from "../../src/styles/tailwind-components";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  // Obtener parámetros de la URL
  const flightIdsParam = searchParams.get('flights');
  const passengersParam = searchParams.get('passengers');
  const transactionType = (searchParams.get('type') as TransactionType) || 'compra';

  // Estados
  const [flights, setFlights] = useState<EnrichedCartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1); // 1: Info viajeros, 2: Selección pago, 3: Confirmación
  const [travelers, setTravelers] = useState<TravelerInfo[]>([]);
  const [flightClass, setFlightClass] = useState<FlightClass>('economica');
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [cards, setCards] = useState<any[]>([]);
  const [showAddCard, setShowAddCard] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Cargar vuelos del carrito
  useEffect(() => {
    const loadFlights = async () => {
      if (!user?.idcliente || !flightIdsParam) return;

      try {
        const allFlights = await cartWithFlightService.getEnrichedCart(user.idcliente);
        const flightIds = flightIdsParam.split(',').map(Number);
        const selectedFlights = allFlights.filter(f => flightIds.includes(f.idVuelo));
        
        const passengers = passengersParam?.split(',').map(Number) || [];
        const flightsWithPassengers = selectedFlights.map((flight, index) => ({
          ...flight,
          passengers: passengers[index] || 1
        }));

        setFlights(flightsWithPassengers);

        // Inicializar viajeros vacíos
        const totalPassengers = flightsWithPassengers.reduce((sum, f) => sum + f.passengers, 0);
        setTravelers(Array(totalPassengers).fill(null).map(() => ({
          documento: '',
          nombres: '',
          apellidos: '',
          fechaNacimiento: '',
          genero: 'M' as 'M' | 'F' | 'Otro',
          telefono: '',
          correo: '',
          nombreContacto: '',
          telefonoContacto: ''
        })));
      } catch (error) {
        console.error('Error cargando vuelos:', error);
        showNotification("Error cargando información de vuelos", "error");
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading && isAuthenticated) {
      loadFlights();
    }
  }, [user, flightIdsParam, passengersParam, authLoading, isAuthenticated]);

  // Cargar tarjetas del cliente
  useEffect(() => {
    const loadCards = async () => {
      if (!user?.idcliente || transactionType === 'reserva') return;

      try {
        const response = await TarjetasService.obtenerTarjetas(user.idcliente);
        if (response.success && response.data) {
          setCards(response.data);
        }
      } catch (error) {
        console.error('Error cargando tarjetas:', error);
      }
    };

    if (currentStep === 2) {
      loadCards();
    }
  }, [user, currentStep, transactionType]);

  const showNotification = (message: string, type: "success" | "error" | "info") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Validar información de un viajero
  const validateTraveler = (traveler: TravelerInfo): string[] => {
    const errors: string[] = [];

    if (!traveler.documento || traveler.documento.trim().length < 5) {
      errors.push("Documento inválido");
    }
    if (!traveler.nombres || traveler.nombres.trim().length < 2) {
      errors.push("Nombres requeridos");
    }
    if (!traveler.apellidos || traveler.apellidos.trim().length < 2) {
      errors.push("Apellidos requeridos");
    }
    if (!traveler.fechaNacimiento) {
      errors.push("Fecha de nacimiento requerida");
    } else {
      const birthDate = new Date(traveler.fechaNacimiento);
      const age = Math.floor((Date.now() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      if (age < 0 || age > 120) {
        errors.push("Fecha de nacimiento inválida");
      }
    }
    if (!traveler.telefono || !/^\d{10}$/.test(traveler.telefono)) {
      errors.push("Teléfono inválido (10 dígitos)");
    }
    if (!traveler.correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(traveler.correo)) {
      errors.push("Correo electrónico inválido");
    }
    if (!traveler.nombreContacto || traveler.nombreContacto.trim().length < 2) {
      errors.push("Nombre de contacto requerido");
    }
    if (!traveler.telefonoContacto || !/^\d{10}$/.test(traveler.telefonoContacto)) {
      errors.push("Teléfono de contacto inválido");
    }

    return errors;
  };

  // Validar todos los viajeros
  const validateAllTravelers = (): boolean => {
    for (let i = 0; i < travelers.length; i++) {
      const errors = validateTraveler(travelers[i]);
      if (errors.length > 0) {
        showNotification(`Viajero ${i + 1}: ${errors.join(', ')}`, "error");
        return false;
      }
    }

    // Validar que no haya duplicados de documento en el mismo vuelo
    const documentos = travelers.map(t => t.documento.trim().toLowerCase());
    const duplicados = documentos.filter((doc, index) => documentos.indexOf(doc) !== index);
    if (duplicados.length > 0) {
      showNotification("No puede haber viajeros duplicados (mismo documento)", "error");
      return false;
    }

    return true;
  };

  // Actualizar información de un viajero
  const updateTraveler = (index: number, field: keyof TravelerInfo, value: string) => {
    const newTravelers = [...travelers];
    (newTravelers[index] as any)[field] = value;
    setTravelers(newTravelers);
  };

  // Auto-rellenar con datos del usuario para el primer viajero
  const autoFillClientData = () => {
    if (!user) return;

    const newTravelers = [...travelers];
    const genero = (user.genero === 'M' || user.genero === 'F' || user.genero === 'Otro') 
      ? user.genero 
      : 'M';
      
    newTravelers[0] = {
      documento: user.cedula?.toString() || '',
      nombres: user.nombre || '',
      apellidos: user.apellido || '',
      fechaNacimiento: user.fechaNacimiento || '',
      genero: genero,
      telefono: '',
      correo: user.correo || '',
      nombreContacto: '',
      telefonoContacto: ''
    };
    setTravelers(newTravelers);
    showNotification("Datos del primer viajero rellenados automáticamente", "info");
  };

  // Avanzar al siguiente paso
  const nextStep = () => {
    if (currentStep === 1) {
      if (!validateAllTravelers()) return;
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (transactionType === 'compra' && !selectedCard) {
        showNotification("Seleccione un método de pago", "error");
        return;
      }
      setCurrentStep(3);
    }
  };

  // Retroceder al paso anterior
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Procesar la compra o reserva
  const processTransaction = async () => {
    if (!user?.idcliente) {
      showNotification("Error: Usuario no válido", "error");
      return;
    }

    setProcessing(true);

    try {
      // Aquí procesaríamos cada vuelo del carrito
      for (const flight of flights) {
        const total = flight.costo * flight.passengers;

        if (transactionType === 'compra') {
          if (!selectedCard) {
            throw new Error("No se ha seleccionado un método de pago");
          }

          const result = await BookingService.createCompra(
            user.idcliente,
            flight.idVuelo,
            travelers.slice(0, flight.passengers), // Viajeros para este vuelo
            flightClass,
            total,
            selectedCard
          );

          if (!result.success) {
            throw new Error(result.message || "Error procesando compra");
          }
        } else {
          const result = await BookingService.createReserva(
            user.idcliente,
            flight.idVuelo,
            travelers.slice(0, flight.passengers),
            flightClass,
            total
          );

          if (!result.success) {
            throw new Error(result.message || "Error procesando reserva");
          }
        }
      }

      // Limpiar el carrito después de la compra/reserva exitosa
      for (const flight of flights) {
        await cartWithFlightService.removeFlightFromCart(user.idcliente, flight.idVuelo);
      }

      showNotification(
        transactionType === 'compra' 
          ? "¡Compra realizada exitosamente!" 
          : "¡Reserva creada exitosamente! Válida por 24 horas.",
        "success"
      );

      // Redirigir después de 2 segundos
      setTimeout(() => {
        router.push('/mis-viajes');
      }, 2000);

    } catch (error: any) {
      console.error('Error procesando transacción:', error);
      showNotification(error.message || "Error procesando la transacción", "error");
    } finally {
      setProcessing(false);
    }
  };

  // Calcular totales
  const calcularTotal = () => {
    return flights.reduce((sum, flight) => sum + (flight.costo * flight.passengers), 0);
  };

  if (authLoading || loading) {
    return (
      <>
        <Header showCartButton={false} />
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

      <div className="min-h-screen bg-gray-50 pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
            >
              <Icon name="ArrowBack" className="w-5 h-5" />
              Volver al carrito
            </button>
            <h1 className="text-3xl font-bold text-slate-800">
              {transactionType === 'compra' ? 'Finalizar Compra' : 'Crear Reserva'}
            </h1>
            <p className="text-slate-600 mt-2">
              {transactionType === 'compra' 
                ? 'Complete la información para proceder con el pago' 
                : 'Su reserva será válida por 24 horas'}
            </p>
          </div>

          {/* Stepper */}
          <div className="mb-8">
            <div className="flex items-center justify-between max-w-2xl mx-auto">
              {[1, 2, 3].map((step) => (
                <React.Fragment key={step}>
                  <div className="flex flex-col items-center">
                    <div
                      className={cn(
                        "w-12 h-12 rounded-full flex items-center justify-center font-bold",
                        currentStep >= step
                          ? "bg-blue-600 text-white"
                          : "bg-gray-300 text-gray-600"
                      )}
                    >
                      {step}
                    </div>
                    <span className="text-sm mt-2 text-slate-600">
                      {step === 1 && "Viajeros"}
                      {step === 2 && transactionType === 'compra' ? "Pago" : "Clase"}
                      {step === 3 && "Confirmar"}
                    </span>
                  </div>
                  {step < 3 && <div className="flex-1 h-1 bg-gray-300 mx-4"></div>}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Formulario principal */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                {/* Paso 1: Información de viajeros */}
                {currentStep === 1 && (
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-2xl font-bold text-slate-800">
                        Información de Viajeros
                      </h2>
                      <button
                        onClick={autoFillClientData}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Auto-rellenar mis datos
                      </button>
                    </div>

                    <div className="space-y-6">
                      {travelers.map((traveler, index) => (
                        <div key={index} className="border border-gray-200 rounded-xl p-6">
                          <h3 className="text-lg font-semibold text-slate-800 mb-4">
                            Viajero {index + 1}
                          </h3>

                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">
                                Documento *
                              </label>
                              <input
                                type="text"
                                value={traveler.documento}
                                onChange={(e) => updateTraveler(index, 'documento', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="123456789"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">
                                Género *
                              </label>
                              <select
                                value={traveler.genero}
                                onChange={(e) => updateTraveler(index, 'genero', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              >
                                <option value="M">Masculino</option>
                                <option value="F">Femenino</option>
                                <option value="Otro">Otro</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">
                                Nombres *
                              </label>
                              <input
                                type="text"
                                value={traveler.nombres}
                                onChange={(e) => updateTraveler(index, 'nombres', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Juan Carlos"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">
                                Apellidos *
                              </label>
                              <input
                                type="text"
                                value={traveler.apellidos}
                                onChange={(e) => updateTraveler(index, 'apellidos', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="Pérez García"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">
                                Fecha de Nacimiento *
                              </label>
                              <input
                                type="date"
                                value={traveler.fechaNacimiento}
                                onChange={(e) => updateTraveler(index, 'fechaNacimiento', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">
                                Teléfono *
                              </label>
                              <input
                                type="tel"
                                value={traveler.telefono}
                                onChange={(e) => updateTraveler(index, 'telefono', e.target.value.replace(/\D/g, ''))}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="3001234567"
                                maxLength={10}
                              />
                            </div>

                            <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-slate-700 mb-2">
                                Correo Electrónico *
                              </label>
                              <input
                                type="email"
                                value={traveler.correo}
                                onChange={(e) => updateTraveler(index, 'correo', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="correo@ejemplo.com"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">
                                Nombre de Contacto de Emergencia *
                              </label>
                              <input
                                type="text"
                                value={traveler.nombreContacto}
                                onChange={(e) => updateTraveler(index, 'nombreContacto', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="María López"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-slate-700 mb-2">
                                Teléfono de Contacto *
                              </label>
                              <input
                                type="tel"
                                value={traveler.telefonoContacto}
                                onChange={(e) => updateTraveler(index, 'telefonoContacto', e.target.value.replace(/\D/g, ''))}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="3009876543"
                                maxLength={10}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Paso 2: Selección de método de pago o clase */}
                {currentStep === 2 && (
                  <div>
                    {/* Selección de clase de vuelo */}
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-slate-800 mb-4">
                        Seleccione la Clase de Vuelo
                      </h2>
                      <div className="grid md:grid-cols-2 gap-4">
                        <button
                          onClick={() => setFlightClass('economica')}
                          className={cn(
                            "p-6 border-2 rounded-xl transition-all duration-200",
                            flightClass === 'economica'
                              ? "border-blue-600 bg-blue-50"
                              : "border-gray-300 hover:border-gray-400"
                          )}
                        >
                          <h3 className="text-xl font-bold text-slate-800 mb-2">
                            Clase Económica
                          </h3>
                          <p className="text-slate-600">
                            Asientos estándar, servicio básico
                          </p>
                        </button>

                        <button
                          onClick={() => setFlightClass('primera')}
                          className={cn(
                            "p-6 border-2 rounded-xl transition-all duration-200",
                            flightClass === 'primera'
                              ? "border-blue-600 bg-blue-50"
                              : "border-gray-300 hover:border-gray-400"
                          )}
                        >
                          <h3 className="text-xl font-bold text-slate-800 mb-2">
                            Primera Clase
                          </h3>
                          <p className="text-slate-600">
                            Asientos premium, servicio de lujo
                          </p>
                        </button>
                      </div>
                    </div>

                    {/* Selección de método de pago (solo para compra) */}
                    {transactionType === 'compra' && (
                      <div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">
                          Método de Pago
                        </h2>
                        
                        {cards.length > 0 ? (
                          <div className="space-y-4">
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
                                    <p className="font-bold text-slate-800">
                                      {card.nombre_tarjeta}
                                    </p>
                                    <p className="text-sm text-slate-600">
                                      •••• {card.numerotarjeta.slice(-4)}
                                    </p>
                                    <p className="text-sm text-slate-600">
                                      Saldo: ${card.saldo?.toLocaleString('es-CO') || '0'}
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
                              className="w-full p-4 border-2 border-dashed border-gray-300 rounded-xl text-center hover:border-blue-600 hover:bg-blue-50 transition-all duration-200"
                            >
                              <Icon name="Add" className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                              <span className="text-blue-600 font-medium">
                                Agregar nueva tarjeta
                              </span>
                            </button>
                          </div>
                        ) : (
                          <div className="text-center py-8">
                            <Icon name="Alert" className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                            <p className="text-slate-600 mb-4">
                              No tienes tarjetas registradas
                            </p>
                            <button
                              onClick={() => router.push('/tarjetas')}
                              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                              Agregar tarjeta
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Paso 3: Confirmación */}
                {currentStep === 3 && (
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">
                      Confirmar {transactionType === 'compra' ? 'Compra' : 'Reserva'}
                    </h2>

                    {/* Resumen de viajeros */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-slate-800 mb-3">
                        Viajeros ({travelers.length})
                      </h3>
                      <div className="space-y-2">
                        {travelers.map((traveler, index) => (
                          <div key={index} className="p-3 bg-gray-50 rounded-lg">
                            <p className="font-medium text-slate-800">
                              {traveler.nombres} {traveler.apellidos}
                            </p>
                            <p className="text-sm text-slate-600">
                              {traveler.documento} • {traveler.correo}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Clase de vuelo */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-slate-800 mb-3">
                        Clase de Vuelo
                      </h3>
                      <p className="text-slate-700 capitalize">
                        {flightClass === 'economica' ? 'Clase Económica' : 'Primera Clase'}
                      </p>
                    </div>

                    {/* Método de pago (solo compra) */}
                    {transactionType === 'compra' && selectedCard && (
                      <div className="mb-6">
                        <h3 className="text-lg font-semibold text-slate-800 mb-3">
                          Método de Pago
                        </h3>
                        {cards.find(c => c.idmetodo === selectedCard) && (
                          <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="font-medium text-slate-800">
                              {cards.find(c => c.idmetodo === selectedCard)?.nombre_tarjeta}
                            </p>
                            <p className="text-sm text-slate-600">
                              •••• {cards.find(c => c.idmetodo === selectedCard)?.numerotarjeta.slice(-4)}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Advertencia de reserva */}
                    {transactionType === 'reserva' && (
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-6">
                        <div className="flex items-start gap-3">
                          <Icon name="Alert" className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-medium text-yellow-800 mb-1">
                              Importante sobre la reserva
                            </p>
                            <p className="text-sm text-yellow-700">
                              Su reserva será válida por 24 horas. Después de este tiempo, 
                              si no se confirma el pago, la reserva será cancelada automáticamente.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Botones de navegación */}
                <div className="flex justify-between mt-8 pt-6 border-t">
                  <button
                    onClick={prevStep}
                    disabled={currentStep === 1}
                    className="px-6 py-3 border-2 border-gray-300 text-slate-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Anterior
                  </button>

                  {currentStep < 3 ? (
                    <button
                      onClick={nextStep}
                      className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Continuar
                    </button>
                  ) : (
                    <button
                      onClick={processTransaction}
                      disabled={processing}
                      className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {processing ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          Procesando...
                        </>
                      ) : (
                        <>
                          <Icon name="CheckCircle" className="w-5 h-5" />
                          Confirmar {transactionType === 'compra' ? 'Compra' : 'Reserva'}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Resumen del pedido */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <h3 className="text-xl font-bold text-slate-800 mb-4">
                  Resumen del Pedido
                </h3>

                {/* Vuelos */}
                <div className="space-y-3 mb-6">
                  {flights.map((flight, index) => (
                    <div key={index} className="pb-3 border-b border-gray-200 last:border-0">
                      <p className="font-medium text-slate-800">
                        {flight.origen} → {flight.destino}
                      </p>
                      <p className="text-sm text-slate-600">
                        {flight.passengers} pasajero{flight.passengers > 1 ? 's' : ''}
                      </p>
                      <p className="text-sm font-medium text-slate-700 mt-1">
                        ${(flight.costo * flight.passengers).toLocaleString('es-CO')} COP
                      </p>
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div className="pt-4 border-t-2 border-gray-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-lg font-bold text-slate-800">Total</span>
                    <span className="text-2xl font-bold text-blue-600">
                      ${calcularTotal().toLocaleString('es-CO')} COP
                    </span>
                  </div>
                  {transactionType === 'reserva' && (
                    <p className="text-xs text-slate-600 mt-2">
                      * No se realizará ningún cargo. La reserva es gratuita por 24 horas.
                    </p>
                  )}
                </div>

                {/* Beneficios */}
                <div className="mt-6 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Icon name="CheckCircle" className="w-4 h-4 text-green-600" />
                    <span>Asientos asignados automáticamente</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Icon name="CheckCircle" className="w-4 h-4 text-green-600" />
                    <span>Código de confirmación por email</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Icon name="CheckCircle" className="w-4 h-4 text-green-600" />
                    <span>Check-in disponible 24h antes</span>
                  </div>
                  {transactionType === 'compra' && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Icon name="CheckCircle" className="w-4 h-4 text-green-600" />
                      <span>Cancelación hasta 1h antes del vuelo</span>
                    </div>
                  )}
                  {transactionType === 'reserva' && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Icon name="CheckCircle" className="w-4 h-4 text-green-600" />
                      <span>Cancelación gratuita en 24h</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600 font-medium">Cargando...</p>
        </div>
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  );
}
