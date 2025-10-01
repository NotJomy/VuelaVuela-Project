"use client";

import React, { useState } from "react";
import { TailwindStyles, cn } from "../../src/styles/tailwind-components";
import { Icon } from "../../src/components";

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

interface FlightCardProps {
  flight: Flight;
  selected: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdatePassengers: (id: string, passengers: number) => void;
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
    if (!isNaN(num) && num >= 1 && num <= 9) {
      onUpdatePassengers(flight.id, num);
    }
  };

  const handlePassengersBlur = () => {
    const num = parseInt(tempPassengers);
    if (isNaN(num) || num < 1) {
      setTempPassengers("1");
      onUpdatePassengers(flight.id, 1);
    } else if (num > 9) {
      setTempPassengers("9");
      onUpdatePassengers(flight.id, 9);
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    onDelete(flight.id);
    setShowDeleteDialog(false);
  };

  return (
    <>
      <div
        className={cn(
          TailwindStyles.cartFlightCard,
          selected && TailwindStyles.cartFlightCardSelected
        )}
      >
        <div className="flex flex-col md:flex-row">
          {/* Sección de Imagen */}
          <div className="relative w-full md:w-48 flex-shrink-0">
            <img
              src={flight.image}
              alt={`${flight.origin} to ${flight.destination}`}
              className={TailwindStyles.cartFlightImage}
            />
            <div className="absolute top-3 left-3">
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onSelect(flight.id)}
                className={TailwindStyles.cartCheckbox}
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
                    {flight.origin}
                  </h3>
                  <Icon 
                    name="Plane" 
                    className="w-5 h-5 text-sky-500 transform rotate-90" 
                  />
                  <h3 className="text-xl font-bold text-slate-800">
                    {flight.destination}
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
                      Duración: {flight.duration}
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
                    max="9"
                    value={tempPassengers}
                    onChange={handlePassengersChange}
                    onBlur={handlePassengersBlur}
                    className="w-20 px-3 py-2 rounded-lg border-2 border-gray-200 
                             focus:border-sky-500 focus:outline-none
                             transition-all duration-200 text-center font-semibold"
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
