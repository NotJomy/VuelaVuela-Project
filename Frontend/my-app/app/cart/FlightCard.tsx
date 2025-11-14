"use client";

import React, { useState } from "react";
import { TailwindStyles, cn } from "../../src/styles/tailwind-components";
import { Icon } from "../../src/components";
import { EnrichedCartItem } from "../../src/services/cartWithFlightService";

interface FlightCardProps {
  flight: EnrichedCartItem;
  selected: boolean;
  onSelect: (id: number) => void;
  onDelete: (id: number) => void;
  onUpdatePassengers: (id: number, passengers: number) => void;
}

export function FlightCard({ 
  flight, 
  selected, 
  onSelect, 
  onDelete, 
  onUpdatePassengers 
}: FlightCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [tempPassengers, setTempPassengers] = useState(flight.passengers.toString());

  const handlePassengersChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTempPassengers(value);
    
    const num = parseInt(value);
    if (!isNaN(num) && num >= 1 && num <= 5) {
      onUpdatePassengers(flight.idVuelo, num);
    }
  };

  const handlePassengersBlur = () => {
    const num = parseInt(tempPassengers);
    if (isNaN(num) || num < 1) {
      setTempPassengers("1");
      onUpdatePassengers(flight.idVuelo, 1);
    } else if (num > 5) {
      setTempPassengers("5");
      onUpdatePassengers(flight.idVuelo, 5);
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    onDelete(flight.idVuelo);
    setShowDeleteDialog(false);
  };

  // Determinar si el vuelo está expirado o próximo a expirar
  const isExpired = flight.isExpired;
  const isNearExpiration = !isExpired && flight.minutesToExpire && flight.minutesToExpire <= 60; // Menos de 1 hora

  return (
    <>
      <div
        className={cn(
          TailwindStyles.cartFlightCard,
          selected && TailwindStyles.cartFlightCardSelected,
          isExpired ? "opacity-50 pointer-events-none" : "", // Estilo para vuelos expirados
          isNearExpiration ? "border-2 border-orange-300 bg-orange-50" : ""
        )}
      >
        {/* Badge de estado del vuelo */}
        {(isExpired || isNearExpiration) && (
          <div className="absolute top-3 right-3 z-10">
            {isExpired ? (
              <div className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full shadow-lg">
                EXPIRADO
              </div>
            ) : isNearExpiration ? (
              <div className="px-3 py-1 bg-orange-600 text-white text-xs font-bold rounded-full shadow-lg">
                EXPIRA PRONTO
              </div>
            ) : null}
          </div>
        )}

        <div className="flex flex-col md:flex-row">
          {/* Sección de Imagen */}
          <div className="relative w-full md:w-48 flex-shrink-0">
            <img
              src={flight.image}
              alt={`${flight.origen} to ${flight.destino}`}
              className={TailwindStyles.cartFlightImage}
            />
            <div className="absolute top-3 left-3">
              <input
                type="checkbox"
                checked={selected}
                onChange={() => !isExpired && onSelect(flight.idVuelo)}
                disabled={isExpired}
                className={cn(
                  TailwindStyles.cartCheckbox,
                  isExpired && "opacity-50 cursor-not-allowed"
                )}
              />
            </div>
          </div>

          {/* Sección de Contenido */}
          <div className="flex-1 p-5">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <div className="flex-1 space-y-4">
                {/* Ruta */}
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-bold text-slate-800">
                    {flight.origen}
                  </h3>
                  <Icon 
                    name="Plane" 
                    className="w-5 h-5 text-sky-500 transform rotate-90" 
                  />
                  <h3 className="text-xl font-bold text-slate-800">
                    {flight.destino}
                  </h3>
                </div>

                {/* Detalles en Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Icon name="Calendar" className="w-4 h-4 text-sky-500" />
                    <span className="text-sm font-medium">{flight.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Icon name="Clock" className="w-4 h-4 text-sky-500" />
                    <span className="text-sm font-medium">{flight.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-semibold">
                      {flight.class}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Icon name="Clock" className="w-4 h-4 text-sky-500" />
                    <span className="text-sm font-medium">
                      Duración: {flight.duracion}
                    </span>
                  </div>
                </div>

                {/* Estado de expiración */}
                {(isExpired || isNearExpiration) && (
                  <div className={cn(
                    "p-3 rounded-lg border-l-4",
                    isExpired 
                      ? "bg-red-50 border-red-500" 
                      : "bg-orange-50 border-orange-500"
                  )}>
                    <div className="flex items-start gap-2">
                      <Icon 
                        name={isExpired ? "Alert" : "Clock"} 
                        className={cn(
                          "w-5 h-5 flex-shrink-0",
                          isExpired ? "text-red-600" : "text-orange-600"
                        )} 
                      />
                      <div>
                        <p className={cn(
                          "text-sm font-semibold",
                          isExpired ? "text-red-800" : "text-orange-800"
                        )}>
                          {isExpired 
                            ? "Vuelo expirado" 
                            : "Tiempo límite de compra próximo"}
                        </p>
                        <p className={cn(
                          "text-xs",
                          isExpired ? "text-red-600" : "text-orange-600"
                        )}>
                          {isExpired 
                            ? "Ya no se puede comprar este vuelo. Solo puedes eliminarlo del carrito."
                            : `Tiempo restante para comprar: ${flight.timeToExpire || 'Calculando...'}`}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Pasajeros */}
                <div className="flex items-center gap-3">
                  <Icon name="Users" className="w-5 h-5 text-slate-600" />
                  <span className="text-sm font-medium text-slate-700">
                    Pasajeros:
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={tempPassengers}
                    onChange={handlePassengersChange}
                    onBlur={handlePassengersBlur}
                    disabled={isExpired}
                    className={cn(
                      "w-20 px-3 py-2 rounded-lg border-2 border-gray-200",
                      "focus:border-sky-500 focus:outline-none",
                      "transition-all duration-200 text-center font-semibold",
                      isExpired && "bg-gray-100 cursor-not-allowed opacity-50"
                    )}
                  />
                </div>
              </div>

              {/* Precio y Acciones */}
              <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-start gap-4">
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600">
                    ${flight.price.toLocaleString("es-CO", { 
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2 
                    })}
                  </div>
                  <div className="text-sm text-slate-500 font-medium">COP</div>
                </div>

                <button
                  onClick={handleDeleteClick}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg
                           transition-all duration-200 hover:shadow-md"
                  aria-label="Eliminar vuelo"
                >
                  <Icon name="Trash" className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dialog de confirmación de eliminación */}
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
                  ¿Eliminar vuelo?
                </h3>
                <p className="text-slate-600">
                  ¿Estás seguro de que deseas eliminar este vuelo de tu carrito? 
                  Esta acción no se puede deshacer.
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
                onClick={handleConfirmDelete}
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
    </>
  );
}
