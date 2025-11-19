"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Seat, SeatStatus, SeatType } from '../../src/components/Seat';

interface SeatData {
  nombre: string;
  estado: 'disponible' | 'reservado' | 'ocupado' | 'selected';
  row: number;
  column: string;
  type: SeatType;
}

interface Flight {
  idvuelo: number;
  codigovuelo: string;
  origen: string;
  destino: string;
  fechasalida: string;
  horasalida: string;
  fechallegada: string;
  horallegada: string;
  costo: number;
  tipo: string;
  estado: string;
}

interface AsientoResponse {
  vueloId: string;
  asientos: Array<{
    nombre: string;
    estado: 'disponible' | 'reservado' | 'ocupado';
  }>;
  stats: {
    disponibles: number;
    reservados: number;
    ocupados: number;
    total: number;
  };
}

const COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F'];

const FLIGHT_CONFIG = {
  nacional: {
    totalRows: 25,
    premiumRows: 5,
    width: 'w-[380px]', // Ancho fijo para evitar estiramiento
    label: 'Avión Nacional (Airbus A320)'
  },
  internacional: {
    totalRows: 42,
    premiumRows: 8,
    width: 'w-[440px]', // Ancho fijo un poco mayor
    label: 'Avión Internacional (Boeing 787)'
  }
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

// Funciones de mapeo de estados entre español (backend) e inglés (componente)
const mapBackendToFrontend = (backendStatus: string): SeatStatus => {
  switch (backendStatus) {
    case 'disponible': return 'available';
    case 'reservado': return 'reserved';
    case 'ocupado': return 'occupied';
    case 'selected': return 'selected';
    default: return 'available';
  }
};

const mapFrontendToBackend = (frontendStatus: SeatStatus): string => {
  switch (frontendStatus) {
    case 'available': return 'disponible';
    case 'reserved': return 'reservado';
    case 'occupied': return 'ocupado';
    case 'selected': return 'selected';
    default: return 'disponible';
  }
};

export default function SeleccionAsientoPage() {
  const router = useRouter();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [seats, setSeats] = useState<SeatData[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar vuelos disponibles al montar el componente
  useEffect(() => {
    fetchFlights();
  }, []);

  // Cargar asientos cuando se selecciona un vuelo
  useEffect(() => {
    if (selectedFlight) {
      fetchSeats(selectedFlight.idvuelo.toString());
    }
  }, [selectedFlight]);

  const fetchFlights = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_BASE_URL}/vuelos`);
      if (!response.ok) {
        throw new Error('Error al cargar vuelos');
      }
      
      const data = await response.json();
      
      // Filtrar vuelos disponibles
      const availableFlights = data.filter((flight: Flight) => 
        flight.estado === 'disponible'
      );
      
      setFlights(availableFlights);
      
      // Si hay vuelos, seleccionar el primero por defecto
      if (availableFlights.length > 0) {
        setSelectedFlight(availableFlights[0]);
      }
    } catch (error) {
      console.error('Error fetching flights:', error);
      setError('Error al cargar los vuelos. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSeats = async (flightId: string) => {
    try {
      setLoadingSeats(true);
      setError(null);
      
      console.log(`🔍 Cargando asientos para vuelo ID: ${flightId}`);
      const response = await fetch(`${API_BASE_URL}/vuelos/${flightId}/asientos`);
      if (!response.ok) {
        throw new Error('Error al cargar asientos');
      }
      
      const data: AsientoResponse = await response.json();
      console.log(`📊 Estadísticas recibidas:`, data.stats);
      console.log(`📋 Total asientos en respuesta: ${data.asientos.length}`);
      
      // Convertir los asientos del backend al formato del frontend
      const formattedSeats: SeatData[] = [];
      
      // Determinar configuración según el tipo de vuelo
      const flight = flights.find(f => f.idvuelo.toString() === flightId);
      const isInternational = flight?.tipo?.toLowerCase() === 'internacional';
      const config = isInternational ? FLIGHT_CONFIG.internacional : FLIGHT_CONFIG.nacional;
      
      // Generar todos los asientos posibles
      for (let row = 1; row <= config.totalRows; row++) {
        const type: SeatType = row <= config.premiumRows ? 'premium' : 'economy';
        
        for (const column of COLUMNS) {
          // Para vuelos internacionales, la última fila solo tiene 4 asientos (A-D) para completar 250
          if (isInternational && row === config.totalRows && (column === 'E' || column === 'F')) {
            continue;
          }

          const seatName = `${column}${row}`;
          const backendSeat = data.asientos.find(s => s.nombre === seatName);
          
          formattedSeats.push({
            nombre: seatName,
            estado: backendSeat ? backendSeat.estado : 'disponible',
            row,
            column,
            type
          });
        }
      }
      
      // Debug: contar estados
      const estadosCount = {
        disponible: formattedSeats.filter(s => s.estado === 'disponible').length,
        reservado: formattedSeats.filter(s => s.estado === 'reservado').length,
        ocupado: formattedSeats.filter(s => s.estado === 'ocupado').length
      };
      console.log(`🎨 Estados para rendering:`, estadosCount);
      
      setSeats(formattedSeats);
    } catch (error) {
      console.error('Error fetching seats:', error);
      setError('Error al cargar los asientos. Por favor, intenta de nuevo.');
    } finally {
      setLoadingSeats(false);
    }
  };

  const handleSeatSelect = (row: number, column: string) => {
    const seatId = `${column}${row}`;
    
    setSeats(prevSeats =>
      prevSeats.map(seat => {
        if (seat.row === row && seat.column === column) {
          if (seat.estado === 'selected') {
            setSelectedSeat(null);
            return { ...seat, estado: 'disponible' };
          } else if (seat.estado === 'disponible') {
            setSelectedSeat(seatId);
            return { ...seat, estado: 'selected' };
          }
        } else if (seat.estado === 'selected') {
          return { ...seat, estado: 'disponible' };
        }
        return seat;
      })
    );
  };

  const handleFlightChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const flightId = parseInt(event.target.value);
    const flight = flights.find(f => f.idvuelo === flightId);
    if (flight) {
      setSelectedFlight(flight);
      setSelectedSeat(null); // Limpiar selección anterior
    }
  };

  const getSeatByPosition = (row: number, column: string) => {
    return seats.find(seat => seat.row === row && seat.column === column);
  };

  const getStats = (type: SeatType) => {
    const typeSeats = seats.filter(s => s.type === type);
    return {
      available: typeSeats.filter(s => s.estado === 'disponible').length,
      reserved: typeSeats.filter(s => s.estado === 'reservado').length,
      occupied: typeSeats.filter(s => s.estado === 'ocupado').length,
    };
  };

  const premiumStats = getStats('premium');
  const economyStats = getStats('economy');

  const config = selectedFlight?.tipo?.toLowerCase() === 'internacional' 
    ? FLIGHT_CONFIG.internacional 
    : FLIGHT_CONFIG.nacional;

  const handleConfirm = async () => {
    if (selectedSeat && selectedFlight) {
      try {
        // Enviar la selección al backend
        const response = await fetch(`${API_BASE_URL}/vuelos/${selectedFlight.idvuelo}/asientos`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nombreAsiento: selectedSeat,
            estado: 'reservado'  // Backend espera español
          })
        });

        if (!response.ok) {
          throw new Error('Error al reservar el asiento');
        }

        const result = await response.json();
        console.log('Asiento reservado exitosamente:', result);
        alert(`¡Asiento ${selectedSeat} reservado exitosamente!`);
        
        // Recargar los asientos para mostrar el estado actualizado
        fetchSeats(selectedFlight.idvuelo.toString());
        setSelectedSeat(null);
      } catch (error) {
        console.error('Error:', error);
        alert('Error al reservar el asiento. Por favor, intenta de nuevo.');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-200 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#051438] mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Cargando vuelos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-200 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => {
              setError(null);
              fetchFlights();
            }}
            className="bg-[#051438] text-white px-6 py-2 rounded-lg hover:bg-[#0a2654] transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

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
          <p className="text-gray-600">Elige un vuelo y selecciona tu asiento preferido</p>
          
          {/* Selector de vuelos */}
          <div className="mt-6 max-w-2xl mx-auto">
            <label htmlFor="flight-selector" className="block text-sm font-medium text-gray-700 mb-2">
              Selecciona un vuelo:
            </label>
            <select
              id="flight-selector"
              value={selectedFlight?.idvuelo || ''}
              onChange={handleFlightChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#051438] focus:border-transparent bg-white text-gray-900"
            >
              {flights.map(flight => (
                <option key={flight.idvuelo} value={flight.idvuelo}>
                  {flight.codigovuelo} - {flight.origen} → {flight.destino} - {flight.fechasalida} {flight.horasalida} - ${flight.costo.toLocaleString()}
                </option>
              ))}
            </select>
            
            {selectedFlight && (
              <div className="mt-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-900">Detalles del vuelo seleccionado:</h3>
                <div className="grid grid-cols-2 gap-4 mt-2 text-sm">
                  <div key="codigo"><strong>Código:</strong> {selectedFlight.codigovuelo}</div>
                  <div key="ruta"><strong>Ruta:</strong> {selectedFlight.origen} → {selectedFlight.destino}</div>
                  <div key="salida"><strong>Salida:</strong> {selectedFlight.fechasalida} a las {selectedFlight.horasalida}</div>
                  <div key="llegada"><strong>Llegada:</strong> {selectedFlight.fechallegada} a las {selectedFlight.horallegada}</div>
                  <div key="precio"><strong>Precio:</strong> ${selectedFlight.costo.toLocaleString()}</div>
                  <div key="tipo"><strong>Tipo:</strong> {selectedFlight.tipo}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Mapa de asientos */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
              {/* Airplane silhouette container */}
              <div className="relative bg-slate-200 px-4 py-20 flex justify-center overflow-hidden min-h-[800px]">
                {/* Airplane shape - Improved Model based on reference */}
                <div className={`relative transition-all duration-500 ${config.width}`}>
                  
                  {/* Main Wings - Triangular Open Shape */}
                  {/* Left Wing */}
                  <svg className="absolute top-[30%] -left-[260px] w-[260px] h-[400px] z-0 drop-shadow-md" viewBox="0 0 260 400">
                    <path d="M 260 80 L 0 320 L 40 340 L 260 240 Z" fill="white" stroke="#9ca3af" strokeWidth="2" />
                    <path d="M 260 80 L 0 320 L 15 328 L 260 110 Z" fill="#1e3a8a" fillOpacity="0.9" />
                  </svg>

                  {/* Right Wing */}
                  <svg className="absolute top-[30%] -right-[260px] w-[260px] h-[400px] z-0 drop-shadow-md transform scale-x-[-1]" viewBox="0 0 260 400">
                    <path d="M 260 80 L 0 320 L 40 340 L 260 240 Z" fill="white" stroke="#9ca3af" strokeWidth="2" />
                    <path d="M 260 80 L 0 320 L 15 328 L 260 110 Z" fill="#1e3a8a" fillOpacity="0.9" />
                  </svg>

                  {/* Engines */}
                  <div className="absolute top-[42%] -left-[60px] w-12 h-20 bg-gray-200 border border-gray-400 rounded-full z-0 shadow-inner"></div>
                  <div className="absolute top-[42%] -right-[60px] w-12 h-20 bg-gray-200 border border-gray-400 rounded-full z-0 shadow-inner"></div>

                  {/* Nose Section - Sharper Pointed Shape (Ogive) */}
                  <div className="w-full h-80 bg-white border-x-2 border-t-2 border-gray-300 rounded-t-[50%_100%] relative z-10 flex flex-col items-center justify-end pb-12 shadow-xl overflow-hidden">
                    {/* Cockpit Windows - Blue curved style */}
                    <div className="absolute top-24 flex gap-1">
                        <div className="w-14 h-12 bg-[#1e40af] rounded-tl-[100%] rounded-bl-lg transform -skew-x-6 border-t-2 border-l-2 border-white/30 shadow-inner"></div>
                        <div className="w-14 h-12 bg-[#1e40af] rounded-tr-[100%] rounded-br-lg transform skew-x-6 border-t-2 border-r-2 border-white/30 shadow-inner"></div>
                    </div>
                    
                    {/* Decorative dots/sensors */}
                    <div className="absolute bottom-8 w-full flex justify-between px-12 opacity-40">
                        <div className="flex flex-col gap-3">
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                        </div>
                        <div className="flex flex-col gap-3">
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                            <div className="w-2 h-2 rounded-full bg-blue-900/60"></div>
                        </div>
                    </div>
                  </div>
                  
                  {/* Main Fuselage - Constant width */}
                  <div className="bg-white border-x-2 border-gray-300 relative z-10 min-h-[600px] max-h-[70vh] overflow-y-auto scrollbar-hide shadow-xl">
                    {/* Decorative side lines */}
                    <div className="absolute top-0 bottom-0 left-2 w-0.5 bg-gray-100 border-l border-dashed border-gray-300"></div>
                    <div className="absolute top-0 bottom-0 right-2 w-0.5 bg-gray-100 border-r border-dashed border-gray-300"></div>

                    {loadingSeats ? (
                      <div className="flex items-center justify-center h-full py-20">
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#051438] mx-auto"></div>
                          <p className="mt-4 text-gray-600">Cargando asientos...</p>
                        </div>
                      </div>
                    ) : ( 
                    <div className="px-8 py-4 relative z-20">
                      {/* Premium Section */}
                      <div className="mb-8">
                        <div className="bg-amber-50/30 rounded-lg p-2 mb-4 border border-amber-100">
                          <h3 className="text-center text-amber-900/70 font-bold mb-4 text-xs uppercase tracking-wider">Clase Premium</h3>
                          
                          {/* Column headers */}
                          <div className="flex justify-center items-center gap-2 mb-2">
                            <div className="w-8 text-xs text-gray-500"></div>
                            {COLUMNS.slice(0, 3).map(col => (
                              <div key={col} className="w-10 text-center text-gray-400 font-bold text-xs">{col}</div>
                            ))}
                            <div className="w-6 text-center text-gray-400 text-xs"></div>
                            {COLUMNS.slice(3, 6).map(col => (
                              <div key={col} className="w-10 text-center text-gray-400 font-bold text-xs">{col}</div>
                            ))}
                          </div>

                          {/* Premium rows */}
                          {Array.from({ length: config.premiumRows }, (_, i) => i + 1).map(row => (
                            <div key={row} className="flex justify-center items-center gap-2 mb-2">
                              <div className="w-8 text-center text-gray-400 font-bold text-xs">{row}</div>
                              {COLUMNS.slice(0, 3).map(column => {
                                const seat = getSeatByPosition(row, column);
                                return seat ? (
                                  <Seat
                                    key={`${row}-${column}`}
                                    row={row}
                                    column={column}
                                    status={mapBackendToFrontend(seat.estado)}
                                    type={seat.type}
                                    onSelect={() => handleSeatSelect(row, column)}
                                  />
                                ) : <div key={`${row}-${column}`} className="w-10 h-10"></div>;
                              })}
                              <div className="w-6 flex items-center justify-center">
                                <div className="h-full w-px bg-gray-200"></div>
                              </div>
                              {COLUMNS.slice(3, 6).map(column => {
                                const seat = getSeatByPosition(row, column);
                                return seat ? (
                                  <Seat
                                    key={`${row}-${column}`}
                                    row={row}
                                    column={column}
                                    status={mapBackendToFrontend(seat.estado)}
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
                      <div className="bg-blue-50/20 rounded-lg p-2 border border-blue-100">
                        <h3 className="text-center text-blue-900/70 font-bold mb-4 text-xs uppercase tracking-wider">Clase Económica</h3>
                        
                        {/* Economy rows */}
                        {Array.from({ length: config.totalRows - config.premiumRows }, (_, i) => i + config.premiumRows + 1).map(row => (
                          <div key={row} className="flex justify-center items-center gap-2 mb-2">
                            <div className="w-8 text-center text-gray-400 font-bold text-xs">{row}</div>
                            {COLUMNS.slice(0, 3).map(column => {
                              const seat = getSeatByPosition(row, column);
                              return seat ? (
                                <Seat
                                  key={`${row}-${column}`}
                                  row={row}
                                  column={column}
                                  status={mapBackendToFrontend(seat.estado)}
                                  type={seat.type}
                                  onSelect={() => handleSeatSelect(row, column)}
                                />
                              ) : <div key={`${row}-${column}`} className="w-10 h-10"></div>;
                            })}
                            <div className="w-6 flex items-center justify-center">
                              <div className="h-full w-px bg-gray-200"></div>
                            </div>
                            {COLUMNS.slice(3, 6).map(column => {
                              const seat = getSeatByPosition(row, column);
                              return seat ? (
                                <Seat
                                  key={`${row}-${column}`}
                                  row={row}
                                  column={column}
                                  status={mapBackendToFrontend(seat.estado)}
                                  type={seat.type}
                                  onSelect={() => handleSeatSelect(row, column)}
                                />
                              ) : <div key={`${row}-${column}`} className="w-10 h-10"></div>;
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                    )}
                  </div>
                  
                  {/* Tail Section - Rocket-like Tapered Design */}
                  <div className="relative w-full h-[450px] z-10 flex justify-center -mt-1">
                    {/* Tail Cone Shape (SVG for precise tapering) */}
                    <svg className="absolute top-0 w-full h-full z-10 drop-shadow-xl" viewBox="0 0 400 450" preserveAspectRatio="none">
                      {/* Main Cone Body - Tapers from full width to narrow tip */}
                      <path d="M 0 0 L 140 450 L 260 450 L 400 0 Z" fill="white" stroke="#d1d5db" strokeWidth="2" />
                    </svg>

                    {/* Vertical Stabilizer (Spine) - Extending into void */}
                    <div className="absolute -bottom-16 w-12 h-[500px] bg-gradient-to-b from-blue-600 to-blue-800 rounded-full shadow-lg z-20 border border-blue-900/20"></div>
                    
                    {/* Horizontal Stabilizers (Longer and Swept) */}
                    {/* Left Stabilizer */}
                    <svg className="absolute bottom-32 -left-[220px] w-[320px] h-[200px] z-0" viewBox="0 0 320 200">
                       <path d="M 320 60 L 0 180 L 40 200 L 320 120 Z" fill="white" stroke="#9ca3af" strokeWidth="2" />
                       <path d="M 320 60 L 0 180 L 20 185 L 320 90 Z" fill="#1e3a8a" fillOpacity="0.9" />
                    </svg>

                    {/* Right Stabilizer */}
                    <svg className="absolute bottom-32 -right-[220px] w-[320px] h-[200px] z-0 transform scale-x-[-1]" viewBox="0 0 320 200">
                       <path d="M 320 60 L 0 180 L 40 200 L 320 120 Z" fill="white" stroke="#9ca3af" strokeWidth="2" />
                       <path d="M 320 60 L 0 180 L 20 185 L 320 90 Z" fill="#1e3a8a" fillOpacity="0.9" />
                    </svg>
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
                  <div key="premium-available" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#78ac66] rounded-lg"></div>
                    <span className="text-sm">Disponible ({premiumStats.available})</span>
                  </div>
                  <div key="premium-reserved" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#decd34] rounded-lg"></div>
                    <span className="text-sm">Reservado ({premiumStats.reserved})</span>
                  </div>
                  <div key="premium-occupied" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#bb576f] rounded-lg"></div>
                    <span className="text-sm">Ocupado ({premiumStats.occupied})</span>
                  </div>
                </div>
              </div>

              {/* Economy Legend */}
              <div>
                <h4 className="font-semibold text-blue-900 mb-3">Clase Económica</h4>
                <div className="space-y-3">
                  <div key="economy-available" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#78ac66] rounded-lg"></div>
                    <span className="text-sm">Disponible ({economyStats.available})</span>
                  </div>
                  <div key="economy-reserved" className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#decd34] rounded-lg"></div>
                    <span className="text-sm">Reservado ({economyStats.reserved})</span>
                  </div>
                  <div key="economy-occupied" className="flex items-center gap-3">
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