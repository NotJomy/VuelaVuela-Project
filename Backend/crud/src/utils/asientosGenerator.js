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
  
  // Definir capacidad según tipo de vuelo
  const capacidad = tipo === 'nacional' ? 150 : 250;
  const filas = tipo === 'nacional' ? 25 : Math.ceil(250 / 6); // 42 filas para internacional
  
  // Letras de asientos por fila (A, B, C, D, E, F)
  const letrasAsientos = ['A', 'B', 'C', 'D', 'E', 'F'];
  
  let contadorAsientos = 0;
  
  // Generar asientos fila por fila
  for (let fila = 1; fila <= filas && contadorAsientos < capacidad; fila++) {
    for (let letraIndex = 0; letraIndex < letrasAsientos.length && contadorAsientos < capacidad; letraIndex++) {
      const nombreAsiento = `${letrasAsientos[letraIndex]}${fila}`;
      
      asientos.push({
        nombre: nombreAsiento,
        estado: 'disponible'
      });
      
      contadorAsientos++;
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