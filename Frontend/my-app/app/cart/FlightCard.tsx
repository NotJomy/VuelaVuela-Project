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
  const [tempPassengers, setTempPassengers] = useState(
    (flight.passengers && !isNaN(flight.passengers) ? flight.passengers : 1).toString()
  );

  // Función helper para validar y limpiar valores
  const cleanValue = (value: any, fallback: string = 'No disponible') => {
    if (value === null || value === undefined || (typeof value === 'number' && isNaN(value))) {
      return fallback;
    }
    return value;
  };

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

  // Determinar si el vuelo está expirado (menos de 1 hora para despegar o ya despegó)
  const isExpired = flight.isExpired;

  return (
    <>
      <div
        className={cn(
          TailwindStyles.cartFlightCard,
          selected && TailwindStyles.cartFlightCardSelected,
          isExpired ? "opacity-50 pointer-events-none" : ""
        )}
      >
        {/* Badge de estado del vuelo */}
        {isExpired && (
          <div className="absolute top-3 right-3 z-10">
            <div className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full shadow-lg">
              NO DISPONIBLE
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row">
          {/* Sección de Imagen */}
          <div className="relative w-full md:w-48 flex-shrink-0">
            <img
              src={flight.image || 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwbGFuZXxlbnwxfHx8fDE3NTkzMzA0MzV8MA&ixlib=rb-4.1.0&q=80&w=1080'}
              alt={`${flight.origen || 'Origen'} to ${flight.destino || 'Destino'}`}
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
                    {cleanValue(flight.origen, 'Origen no disponible')}
                  </h3>
                  <Icon 
                    name="Plane" 
                    className="w-5 h-5 text-sky-500 transform rotate-90" 
                  />
                  <h3 className="text-xl font-bold text-slate-800">
                    {cleanValue(flight.destino, 'Destino no disponible')}
                  </h3>
                </div>

                {/* Estado de disponibilidad del vuelo */}
                <div className="flex items-center gap-2">
                  {isExpired ? (
                    <div className="flex items-center gap-1 text-red-600">
                      <Icon name="Alert" className="w-4 h-4" />
                      <span className="text-sm font-medium">Estado: No disponible</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-green-600">
                      <Icon name="CheckCircle" className="w-4 h-4" />
                      <span className="text-sm font-medium">Estado: Disponible</span>
                    </div>
                  )}
                </div>

                {/* Detalles en Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Icon name="Calendar" className="w-4 h-4 text-sky-500" />
                    <span className="text-sm font-medium">{cleanValue(flight.date, 'Fecha no disponible')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Icon name="Clock" className="w-4 h-4 text-sky-500" />
                    <span className="text-sm font-medium">{cleanValue(flight.time, 'Hora no disponible')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-blue-100 rounded-lg text-sm font-semibold text-blue-700">
                      {cleanValue(flight.class, 'Clase no disponible')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Icon name="Clock" className="w-4 h-4 text-sky-500" />
                    <span className="text-sm font-medium">
                      Duración: {cleanValue(flight.duracion, 'No disponible')}
                    </span>
                  </div>
                </div>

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
                    {flight.price && !isNaN(flight.price) ? (
                      `$${flight.price.toLocaleString("es-CO", { 
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2 
                      })}`
                    ) : flight.costo && !isNaN(flight.costo) ? (
                      `$${flight.costo.toLocaleString("es-CO", { 
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2 
                      })}`
                    ) : (
                      <span className="text-gray-500">Precio no disponible</span>
                    )}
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
