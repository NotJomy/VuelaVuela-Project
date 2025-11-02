import { getCalculatedArrivalTime } from '../services/timezoneService';

/**
 * Hook personalizado para calcular y formatear horas de llegada con zona horaria
 */
export const useFlightArrivalTime = () => {
  
  /**
   * Calcula la hora local de llegada para un vuelo
   * @param flight - Objeto del vuelo con datos necesarios
   * @returns Hora local de llegada o la hora original si hay errores
   */
  const calculateArrivalTime = (flight: {
    origen?: string;
    destino?: string;
    origin?: string;
    destination?: string;
    fechaSalida?: string;
    fechasalida?: string;
    horaSalida?: string;
    horasalida?: string;
    departureTime?: string;
    duracion?: string | number;
    duration?: string | number;
    horaLlegada?: string;
    horallegada?: string;
    arrivalTime?: string;
  }) => {
    // Extraer datos del vuelo con fallbacks
    const origen = flight.origen || flight.origin || '';
    const destino = flight.destino || flight.destination || '';
    const fechaSalida = flight.fechaSalida || flight.fechasalida || '';
    const horaSalida = flight.horaSalida || flight.horasalida || flight.departureTime || '';
    
    // Convertir duración a número
    let duracionMin = 0;
    const duracion = flight.duracion || flight.duration || 0;
    if (typeof duracion === 'string') {
      duracionMin = parseInt(duracion) || 0;
    } else {
      duracionMin = duracion;
    }
    
    // Hora de llegada original como fallback
    const horaLlegadaOriginal = flight.horaLlegada || flight.horallegada || flight.arrivalTime || '';
    
    // Calcular hora local
    const calculatedTime = getCalculatedArrivalTime(
      origen,
      destino,
      fechaSalida,
      horaSalida,
      duracionMin
    );
    
    // Retornar hora calculada o original si hay errores
    return calculatedTime.includes('Error') || calculatedTime.includes('Datos') ? 
      horaLlegadaOriginal : calculatedTime;
  };

  /**
   * Versión extendida que incluye información de zona horaria
   * @param flight - Objeto del vuelo con datos necesarios
   * @returns Objeto con hora calculada e información adicional
   */
  const getArrivalTimeInfo = (flight: {
    origen?: string;
    destino?: string;
    origin?: string;
    destination?: string;
    fechaSalida?: string;
    fechasalida?: string;
    horaSalida?: string;
    horasalida?: string;
    departureTime?: string;
    duracion?: string | number;
    duration?: string | number;
    horaLlegada?: string;
    horallegada?: string;
    arrivalTime?: string;
  }) => {
    const calculatedTime = calculateArrivalTime(flight);
    const destino = flight.destino || flight.destination || '';
    const horaLlegadaOriginal = flight.horaLlegada || flight.horallegada || flight.arrivalTime || '';
    
    return {
      calculatedTime,
      originalTime: horaLlegadaOriginal,
      isCalculated: !calculatedTime.includes('Error') && !calculatedTime.includes('Datos') && calculatedTime !== horaLlegadaOriginal,
      destination: destino,
      displayText: calculatedTime.includes('Error') || calculatedTime.includes('Datos') ? 
        `${horaLlegadaOriginal} (hora local)` : 
        `${calculatedTime} (local ${destino})`
    };
  };

  return {
    calculateArrivalTime,
    getArrivalTimeInfo
  };
};

export default useFlightArrivalTime;