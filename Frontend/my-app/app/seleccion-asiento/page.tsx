"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Seat, SeatStatus, SeatType } from '../../src/components/Seat';

interface SeatData {
  row: number;
  column: string;
  status: SeatStatus;
  type: SeatType;
}

const COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F'];
const PREMIUM_ROWS = 5;
const ECONOMY_ROWS = 25;
const TOTAL_ROWS = PREMIUM_ROWS + ECONOMY_ROWS;

// Generar asientos iniciales con algunos ocupados/reservados
const generateInitialSeats = (): SeatData[] => {
  const seats: SeatData[] = [];
  
  for (let row = 1; row <= TOTAL_ROWS; row++) {
    const type: SeatType = row <= PREMIUM_ROWS ? 'premium' : 'economy';
    
    for (const column of COLUMNS) {
      const random = Math.random();
      let status: SeatStatus;
      
      if (random < 0.15) {
        status = 'occupied';
      } else if (random < 0.25) {
        status = 'reserved';
      } else {
        status = 'available';
      }
      
      seats.push({ row, column, status, type });
    }
  }
  
  return seats;
};

export default function SeleccionAsientoPage() {
  const router = useRouter();
  const [seats, setSeats] = useState<SeatData[]>(generateInitialSeats());
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);

  const handleSeatSelect = (row: number, column: string) => {
    const seatId = `${column}${row}`;
    
    setSeats(prevSeats =>
      prevSeats.map(seat => {
        if (seat.row === row && seat.column === column) {
          if (seat.status === 'selected') {
            setSelectedSeat(null);
            return { ...seat, status: 'available' };
          } else if (seat.status === 'available') {
            setSelectedSeat(seatId);
            return { ...seat, status: 'selected' };
          }
        } else if (seat.status === 'selected') {
          return { ...seat, status: 'available' };
        }
        return seat;
      })
    );
  };

  const getSeatByPosition = (row: number, column: string) => {
    return seats.find(seat => seat.row === row && seat.column === column);
  };

  const getStats = (type: SeatType) => {
    const typeSeats = seats.filter(s => s.type === type);
    return {
      available: typeSeats.filter(s => s.status === 'available').length,
      reserved: typeSeats.filter(s => s.status === 'reserved').length,
      occupied: typeSeats.filter(s => s.status === 'occupied').length,
    };
  };

  const premiumStats = getStats('premium');
  const economyStats = getStats('economy');

  const handleConfirm = () => {
    if (selectedSeat) {
      // Aquí se enviaría la selección al backend
      console.log('Asiento seleccionado:', selectedSeat);
      alert(`Asiento ${selectedSeat} confirmado!`);
      router.back();
    }
  };

  return (
    <div className="min-h-screen bg-gray-200">
      {/* Header */}
      <div className="bg-[#051438] text-white py-4">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-white rounded-full px-6 py-2 mr-4">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-500 rounded-full mr-2"></div>
                <span className="text-[#051438] font-bold text-xl">VUELAVUELA</span>
              </div>
            </div>
          </div>
          <h1 className="text-2xl font-semibold">Selección de asiento</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-[#051438] mb-2">Selecciona tu asiento</h2>
          <p className="text-gray-600">Desplázate para ver todos los asientos disponibles</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Mapa de asientos */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
              {/* Airplane silhouette container */}
              <div className="relative bg-gradient-to-b from-gray-100 to-gray-200 px-8 py-6">
                {/* Airplane shape */}
                <div className="relative mx-auto max-w-md">
                  {/* Nose of airplane */}
                  <div className="w-full h-16 bg-[#051438] rounded-t-full relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                    <div className="flex items-center justify-center h-full">
                      <span className="text-white font-semibold">✈️ Frente del Avión</span>
                    </div>
                  </div>
                  
                  {/* Main cabin with scroll */}
                  <div className="bg-white rounded-none relative min-h-[600px] max-h-[70vh] overflow-y-auto border-x-4 border-[#051438]">
                    <div className="p-6">
                      {/* Premium Section */}
                      <div className="mb-8">
                        <div className="bg-gradient-to-r from-yellow-100 to-amber-100 rounded-lg p-4 mb-4 border-2 border-amber-300">
                          <h3 className="text-center text-amber-900 font-bold mb-4">Clase Premium</h3>
                          
                          {/* Column headers */}
                          <div className="flex justify-center items-center gap-2 mb-4">
                            <div className="w-8 text-xs text-gray-500"></div>
                            {COLUMNS.slice(0, 3).map(col => (
                              <div key={col} className="w-10 text-center text-gray-600 font-bold">{col}</div>
                            ))}
                            <div className="w-8 text-center text-gray-400 text-xs">Pasillo</div>
                            {COLUMNS.slice(3, 6).map(col => (
                              <div key={col} className="w-10 text-center text-gray-600 font-bold">{col}</div>
                            ))}
                          </div>

                          {/* Premium rows */}
                          {Array.from({ length: PREMIUM_ROWS }, (_, i) => i + 1).map(row => (
                            <div key={row} className="flex justify-center items-center gap-2 mb-2">
                              <div className="w-8 text-center text-gray-600 font-bold text-sm">{row}</div>
                              {COLUMNS.slice(0, 3).map(column => {
                                const seat = getSeatByPosition(row, column);
                                return seat ? (
                                  <Seat
                                    key={`${row}-${column}`}
                                    row={row}
                                    column={column}
                                    status={seat.status}
                                    type={seat.type}
                                    onSelect={() => handleSeatSelect(row, column)}
                                  />
                                ) : <div key={`${row}-${column}`} className="w-10 h-10"></div>;
                              })}
                              <div className="w-8 flex items-center justify-center">
                                <div className="h-px w-6 bg-gray-300"></div>
                              </div>
                              {COLUMNS.slice(3, 6).map(column => {
                                const seat = getSeatByPosition(row, column);
                                return seat ? (
                                  <Seat
                                    key={`${row}-${column}`}
                                    row={row}
                                    column={column}
                                    status={seat.status}
                                    type={seat.type}
                                    onSelect={() => handleSeatSelect(row, column)}
                                  />
                                ) : <div key={`${row}-${column}`} className="w-10 h-10"></div>;
                              })}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Economy Section */}
                      <div className="bg-gradient-to-r from-blue-50 to-slate-100 rounded-lg p-4 border-2 border-blue-200">
                        <h3 className="text-center text-blue-900 font-bold mb-4">Clase Económica</h3>
                        
                        {/* Column headers */}
                        <div className="flex justify-center items-center gap-2 mb-4">
                          <div className="w-8 text-xs text-gray-500"></div>
                          {COLUMNS.slice(0, 3).map(col => (
                            <div key={col} className="w-10 text-center text-gray-600 font-bold">{col}</div>
                          ))}
                          <div className="w-8 text-center text-gray-400 text-xs">Pasillo</div>
                          {COLUMNS.slice(3, 6).map(col => (
                            <div key={col} className="w-10 text-center text-gray-600 font-bold">{col}</div>
                          ))}
                        </div>

                        {/* Economy rows */}
                        {Array.from({ length: ECONOMY_ROWS }, (_, i) => i + PREMIUM_ROWS + 1).map(row => (
                          <div key={row} className="flex justify-center items-center gap-2 mb-2">
                            <div className="w-8 text-center text-gray-600 font-bold text-sm">{row}</div>
                            {COLUMNS.slice(0, 3).map(column => {
                              const seat = getSeatByPosition(row, column);
                              return seat ? (
                                <Seat
                                  key={`${row}-${column}`}
                                  row={row}
                                  column={column}
                                  status={seat.status}
                                  type={seat.type}
                                  onSelect={() => handleSeatSelect(row, column)}
                                />
                              ) : <div key={`${row}-${column}`} className="w-10 h-10"></div>;
                            })}
                            <div className="w-8 flex items-center justify-center">
                              <div className="h-px w-6 bg-gray-300"></div>
                            </div>
                            {COLUMNS.slice(3, 6).map(column => {
                              const seat = getSeatByPosition(row, column);
                              return seat ? (
                                <Seat
                                  key={`${row}-${column}`}
                                  row={row}
                                  column={column}
                                  status={seat.status}
                                  type={seat.type}
                                  onSelect={() => handleSeatSelect(row, column)}
                                />
                              ) : <div key={`${row}-${column}`} className="w-10 h-10"></div>;
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Tail of airplane */}
                  <div className="w-full h-16 bg-[#051438] rounded-b-full relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                    <div className="flex items-center justify-center h-full">
                      <span className="text-white font-semibold">Final del Avión</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar with legends and confirmation */}
          <div className="space-y-6">
            {/* Legends */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Leyenda</h3>
              
              {/* Premium Legend */}
              <div className="mb-6">
                <h4 className="font-semibold text-amber-900 mb-3">Clase Premium</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#78ac66] rounded-lg"></div>
                    <span className="text-sm">Disponible ({premiumStats.available})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#decd34] rounded-lg"></div>
                    <span className="text-sm">Reservado ({premiumStats.reserved})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#bb576f] rounded-lg"></div>
                    <span className="text-sm">Ocupado ({premiumStats.occupied})</span>
                  </div>
                </div>
              </div>

              {/* Economy Legend */}
              <div>
                <h4 className="font-semibold text-blue-900 mb-3">Clase Económica</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#78ac66] rounded-lg"></div>
                    <span className="text-sm">Disponible ({economyStats.available})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#decd34] rounded-lg"></div>
                    <span className="text-sm">Reservado ({economyStats.reserved})</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#bb576f] rounded-lg"></div>
                    <span className="text-sm">Ocupado ({economyStats.occupied})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Selected seat and confirmation */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Confirmación</h3>
              
              {selectedSeat ? (
                <div className="space-y-4">
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-600 mb-1">Asiento seleccionado:</p>
                    <p className="text-2xl font-bold text-blue-900">{selectedSeat}</p>
                  </div>
                  
                  <button
                    onClick={handleConfirm}
                    className="w-full bg-[#051438] text-white py-3 rounded-xl font-semibold text-lg hover:bg-[#0a2654] transition-colors transform hover:scale-105 active:scale-95"
                  >
                    Confirmar Selección
                  </button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                  </div>
                  <p className="text-gray-500">Selecciona un asiento para continuar</p>
                </div>
              )}
            </div>

            {/* Back button */}
            <button
              onClick={() => router.back()}
              className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              ← Volver
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}