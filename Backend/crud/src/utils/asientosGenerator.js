/**
 * Generador automático de asientos para vuelos
 * Genera estructura JSON de asientos según el tipo de vuelo
 */

/**
 * Genera los asientos automáticamente según el tipo de vuelo
 * @param {string} tipo - Tipo de vuelo: 'nacional' o 'internacional'
 * @returns {Array} Array de objetos con estructura de asientos
 */
export const generateAsientos = (tipo) => {
  const asientos = [];
  
  // Configuración según tipo de vuelo
  const config = {
    nacional: {
      totalFilas: 28,
      filasPremium: 7,
      asientosPremium: 25,
      asientosEconomicos: 125,
      totalAsientos: 150
    },
    internacional: {
      totalFilas: 47,
      filasPremium: 13,
      asientosPremium: 50,
      asientosEconomicos: 200,
      totalAsientos: 250
    }
  };
  
  const configuracion = config[tipo];
  if (!configuracion) {
    throw new Error(`Tipo de vuelo inválido: ${tipo}`);
  }
  
  // Letras de asientos por fila
  const letrasAsientos = ['A', 'B', 'C', 'D', 'E', 'F'];
  const letrasPremium = ['A', 'C', 'D', 'F']; // Solo estas columnas para premium
  
  // Generar asientos premium (filas 1 a filasPremium, solo columnas A, C, D, F)
  let contadorPremium = 0;
  for (let fila = 1; fila <= configuracion.filasPremium && contadorPremium < configuracion.asientosPremium; fila++) {
    for (const letra of letrasPremium) {
      if (contadorPremium >= configuracion.asientosPremium) break;
      
      const nombreAsiento = `${letra}${fila}`;
      asientos.push({
        nombre: nombreAsiento,
        estado: 'disponible'
      });
      contadorPremium++;
    }
  }
  
  // Generar asientos económicos (resto de filas, todas las columnas)
  const filaInicioEconomico = configuracion.filasPremium + 1;
  let contadorEconomico = 0;
  
  for (let fila = filaInicioEconomico; fila <= configuracion.totalFilas; fila++) {
    let asientosEnFila = 0;
    
    for (const letra of letrasAsientos) {
      if (contadorEconomico >= configuracion.asientosEconomicos) break;
      
      // Para aviones nacionales: en la última fila (28) omitir F para llegar exactamente a 125
      if (tipo === 'nacional' && fila === configuracion.totalFilas && letra === 'F') {
        continue;
      }
      
      // Para aviones internacionales: ajustar las últimas filas para llegar exactamente a 200
      if (tipo === 'internacional' && contadorEconomico >= configuracion.asientosEconomicos - 4 && (letra === 'E' || letra === 'F')) {
        continue;
      }
      
      const nombreAsiento = `${letra}${fila}`;
      asientos.push({
        nombre: nombreAsiento,
        estado: 'disponible'
      });
      contadorEconomico++;
      asientosEnFila++;
    }
    
    // Si no se agregaron asientos en esta fila, detener
    if (asientosEnFila === 0) {
      break;
    }
  }
  
  return asientos;
};

/**
 * Valida si un tipo de vuelo es válido
 * @param {string} tipo - Tipo de vuelo a validar
 * @returns {boolean} True si es válido
 */
export const isValidTipoVuelo = (tipo) => {
  return tipo === 'nacional' || tipo === 'internacional';
};

/**
 * Obtiene la capacidad según el tipo de vuelo
 * @param {string} tipo - Tipo de vuelo
 * @returns {number} Capacidad total de asientos
 */
export const getCapacidadByTipo = (tipo) => {
  return tipo === 'nacional' ? 150 : 250;
};

/**
 * Cuenta asientos disponibles en un array de asientos
 * @param {Array} asientos - Array de asientos
 * @returns {number} Número de asientos disponibles
 */
export const countAsientosDisponibles = (asientos) => {
  if (!Array.isArray(asientos)) return 0;
  return asientos.filter(asiento => asiento.estado === 'disponible').length;
};

/**
 * Actualiza el estado de un asiento específico
 * @param {Array} asientos - Array de asientos
 * @param {string} nombreAsiento - Nombre del asiento (ej: 'A1')
 * @param {string} nuevoEstado - Nuevo estado: 'disponible', 'reservado', 'ocupado'
 * @returns {Array} Array de asientos actualizado
 */
export const updateAsientoEstado = (asientos, nombreAsiento, nuevoEstado) => {
  if (!Array.isArray(asientos)) return [];
  
  const estadosValidos = ['disponible', 'reservado', 'ocupado'];
  if (!estadosValidos.includes(nuevoEstado)) {
    throw new Error(`Estado inválido: ${nuevoEstado}. Estados válidos: ${estadosValidos.join(', ')}`);
  }
  
  return asientos.map(asiento => 
    asiento.nombre === nombreAsiento 
      ? { ...asiento, estado: nuevoEstado }
      : asiento
  );
};

/**
 * Busca un asiento específico por nombre
 * @param {Array} asientos - Array de asientos
 * @param {string} nombreAsiento - Nombre del asiento a buscar
 * @returns {Object|null} Objeto del asiento o null si no se encuentra
 */
export const findAsiento = (asientos, nombreAsiento) => {
  if (!Array.isArray(asientos)) return null;
  return asientos.find(asiento => asiento.nombre === nombreAsiento) || null;
};