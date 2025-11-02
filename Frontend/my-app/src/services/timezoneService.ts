import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import advancedFormat from "dayjs/plugin/advancedFormat";

// Extensiones de Day.js para manejo de zonas horarias
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(advancedFormat);

// Mapeo de ciudades a zonas horarias IANA
const CITY_TIMEZONES: Record<string, string> = {
  // Colombia (todas comparten la misma zona horaria)
  Pereira: "America/Bogota",
  "Bogotá": "America/Bogota",
  "Medellín": "America/Bogota",
  Cali: "America/Bogota",
  Cartagena: "America/Bogota",
  Barranquilla: "America/Bogota",
  Bucaramanga: "America/Bogota",
  "Santa Marta": "America/Bogota",
  "Cúcuta": "America/Bogota",
  Manizales: "America/Bogota",
  Pasto: "America/Bogota",
  Armenia: "America/Bogota",
  "Ibagué": "America/Bogota",
  Villavicencio: "America/Bogota",
  Neiva: "America/Bogota",
  Valledupar: "America/Bogota",
  "Montería": "America/Bogota",
  Sincelejo: "America/Bogota",
  "Popayán": "America/Bogota",
  Tunja: "America/Bogota",
  Florencia: "America/Bogota",
  Riohacha: "America/Bogota",
  "Quibdó": "America/Bogota",
  Leticia: "America/Bogota",
  "San Andrés": "America/Bogota",
  Providencia: "America/Bogota",
  // Extranjeras
  Madrid: "Europe/Madrid",
  "madrid": "Europe/Madrid", // variante en minúsculas
  "MADRID": "Europe/Madrid", // variante en mayúsculas
  Barcelona: "Europe/Madrid",
  "barcelona": "Europe/Madrid",
  "BARCELONA": "Europe/Madrid",
  "París": "Europe/Paris",
  "paris": "Europe/Paris",
  Londres: "Europe/London",
  "londres": "Europe/London",
  "Nueva York": "America/New_York",
  "nueva york": "America/New_York",
  "New York": "America/New_York",
  "new york": "America/New_York",
  "Los Ángeles": "America/Los_Angeles",
  "los angeles": "America/Los_Angeles",
  Miami: "America/New_York",
  "miami": "America/New_York",
  "Cancún": "America/Cancun",
  "cancun": "America/Cancun",
  Lima: "America/Lima",
  "lima": "America/Lima",
  "Buenos Aires": "America/Argentina/Buenos_Aires",
  "buenos aires": "America/Argentina/Buenos_Aires",
  "São Paulo": "America/Sao_Paulo",
  "sao paulo": "America/Sao_Paulo",
  "Río de Janeiro": "America/Sao_Paulo",
  "rio de janeiro": "America/Sao_Paulo",
};

export const getTimezoneForCity = (city: string | undefined): string | null => {
  if (!city) {
    console.log('⚠️ Ciudad no proporcionada para getTimezoneForCity');
    return null;
  }
  
  console.log(`🔍 Buscando zona horaria para ciudad: "${city}"`);
  
  // Intentar encontrar la zona horaria con el nombre exacto
  let timezone = CITY_TIMEZONES[city];
  if (timezone) {
    console.log(`✅ Zona horaria encontrada (exacto): ${city} -> ${timezone}`);
    return timezone;
  }
  
  // Si no se encuentra, intentar con minúsculas
  const lowerCity = city.toLowerCase();
  timezone = CITY_TIMEZONES[lowerCity];
  if (timezone) {
    console.log(`✅ Zona horaria encontrada (minúsculas): ${city} -> ${timezone}`);
    return timezone;
  }
  
  // Si aún no se encuentra, intentar sin acentos y espacios
  const normalizedCity = city
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remover acentos
    .replace(/\s+/g, ' ') // normalizar espacios
    .trim();
  timezone = CITY_TIMEZONES[normalizedCity];
  
  if (timezone) {
    console.log(`✅ Zona horaria encontrada (normalizada): ${city} -> ${normalizedCity} -> ${timezone}`);
    return timezone;
  }
  
  console.warn(`❌ No se encontró zona horaria para: "${city}"`);
  console.warn('🏙️ Ciudades disponibles:', Object.keys(CITY_TIMEZONES).filter(k => k.includes(city.substring(0, 3).toLowerCase())));
  return null;
};

// Función para obtener solo la hora local de llegada (sin información adicional)
export const getCalculatedArrivalTime = (
  origen: string,
  destino: string,
  fechaSalida: string,
  horaSalida: string,
  duracionMin: number
): string => {
  const originTz = getTimezoneForCity(origen);
  const destTz = getTimezoneForCity(destino);
  
  if (!originTz || !destTz) {
    console.log('❌ No se encontró zona horaria para:', { origen, destino, originTz, destTz });
    return "Error zona horaria";
  }
  
  if (!fechaSalida || !horaSalida) {
    console.log('❌ Datos faltantes críticos:', { fechaSalida, horaSalida, duracionMin });
    return "Datos insuficientes";
  }
  
  if (!duracionMin || duracionMin <= 0) {
    console.log('⚠️ Duración inválida, usando duración estimada:', { duracionMin });
    // Estimar duración basada en el tipo de vuelo
    const esInternacional = !originTz?.includes('America/Bogota') || !destTz?.includes('America/Bogota');
    duracionMin = esInternacional ? 600 : 120; // 10h internacional, 2h nacional
    console.log('📝 Duración estimada:', duracionMin);
  }

  try {
    // Limpiar la hora de salida (remover segundos si existen)
    const horaSalidaLimpia = horaSalida.split(':').slice(0, 2).join(':');
    
    console.log('🛫 Calculando llegada local:', {
      origen, destino, fechaSalida, horaSalida: horaSalidaLimpia, duracionMin, originTz, destTz
    });

    // Fecha y hora de salida interpretadas en la zona horaria del origen
    const salidaOrigin = dayjs.tz(`${fechaSalida} ${horaSalidaLimpia}`, "YYYY-MM-DD HH:mm", originTz);
    
    if (!salidaOrigin.isValid()) {
      console.log('❌ Fecha de salida inválida:', `${fechaSalida} ${horaSalidaLimpia}`);
      return "Fecha inválida";
    }

    console.log('✅ Salida en zona origen:', salidaOrigin.format('YYYY-MM-DD HH:mm Z'));

    // Sumar duración para obtener llegada en la zona de origen
    const llegadaOrigin = salidaOrigin.add(duracionMin, "minute");
    console.log('✅ Llegada en zona origen (después de sumar duración):', llegadaOrigin.format('YYYY-MM-DD HH:mm Z'));

    // Convertir a la zona horaria del destino
    const llegadaDestino = llegadaOrigin.tz(destTz);
    console.log('✅ Llegada en zona destino:', llegadaDestino.format('YYYY-MM-DD HH:mm Z'));

    // Retornar solo la hora en formato HH:mm
    const resultado = llegadaDestino.format("HH:mm");
    console.log('✅ Resultado final:', resultado);
    
    return resultado;
    
  } catch (error) {
    console.error('❌ Error calculando hora de llegada:', error);
    return "Error cálculo";
  }
};

// Calcula la hora local de llegada en la zona horaria del destino con información completa
export const getLocalArrivalString = (
  origen: string,
  destino: string,
  fechaSalida: string,
  horaSalida: string,
  duracionMin: number
): string => {
  const originTz = getTimezoneForCity(origen);
  const destTz = getTimezoneForCity(destino);
  
  if (!originTz || !destTz) {
    console.log('❌ No se encontró zona horaria para:', { origen, destino, originTz, destTz });
    return "";
  }
  
  if (!fechaSalida || !horaSalida) {
    console.log('❌ Datos faltantes críticos para getLocalArrivalString:', { fechaSalida, horaSalida, duracionMin });
    return "";
  }
  
  if (!duracionMin || duracionMin <= 0) {
    console.log('⚠️ Duración inválida en getLocalArrivalString, usando duración estimada:', { duracionMin });
    // Estimar duración basada en el tipo de vuelo
    const esInternacional = !originTz?.includes('America/Bogota') || !destTz?.includes('America/Bogota');
    duracionMin = esInternacional ? 600 : 120; // 10h internacional, 2h nacional
    console.log('📝 Duración estimada para getLocalArrivalString:', duracionMin);
  }

  try {
    // Limpiar la hora de salida (remover segundos si existen)
    const horaSalidaLimpia = horaSalida.split(':').slice(0, 2).join(':');
    
    console.log('🛫 Calculando llegada local:', {
      origen, destino, fechaSalida, horaSalida: horaSalidaLimpia, duracionMin, originTz, destTz
    });

    // Fecha y hora de salida interpretadas en la zona horaria del origen
    const salidaOrigin = dayjs.tz(`${fechaSalida} ${horaSalidaLimpia}`, "YYYY-MM-DD HH:mm", originTz);
    
    if (!salidaOrigin.isValid()) {
      console.log('❌ Fecha de salida inválida:', `${fechaSalida} ${horaSalidaLimpia}`);
      return "";
    }

    console.log('✅ Salida en zona origen:', salidaOrigin.format('YYYY-MM-DD HH:mm Z'));

    // Sumar duración para obtener llegada en la zona de origen
    const llegadaOrigin = salidaOrigin.add(duracionMin, "minute");
    console.log('✅ Llegada en zona origen (después de sumar duración):', llegadaOrigin.format('YYYY-MM-DD HH:mm Z'));

    // Convertir a la zona horaria del destino
    const llegadaDestino = llegadaOrigin.tz(destTz);
    console.log('✅ Llegada en zona destino:', llegadaDestino.format('YYYY-MM-DD HH:mm Z'));

    const fecha = llegadaDestino.format("YYYY-MM-DD");
    const hora = llegadaDestino.format("HH:mm");
    const offset = llegadaDestino.format("Z"); // p.ej. +01:00
    const result = `${hora} (${destino} UTC${offset})`;
    
    console.log('✅ Resultado final:', result);
    return result;
    
  } catch (error) {
    console.error('❌ Error calculando hora local:', error);
    return "";
  }
};