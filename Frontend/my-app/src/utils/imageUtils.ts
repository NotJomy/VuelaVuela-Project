/**
 * Convierte un buffer de bytes a string base64 de manera segura
 * Maneja arrays grandes sin causar "Maximum call stack size exceeded"
 * 
 * @param buffer - Array de bytes o Uint8Array
 * @returns string base64 o null si hay error
 */
export const bufferToBase64 = (buffer: number[] | Uint8Array): string | null => {
  try {
    if (!buffer || buffer.length === 0) {
      return null;
    }

    // Convertir a Uint8Array si es necesario
    const uint8Array = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    
    // Usar método nativo del navegador si está disponible (más eficiente)
    if (typeof window !== 'undefined') {
      let binaryString = '';
      const chunkSize = 8192; // Procesar en chunks de 8KB para evitar stack overflow
      
      for (let i = 0; i < uint8Array.length; i += chunkSize) {
        const chunk = uint8Array.slice(i, i + chunkSize);
        binaryString += String.fromCharCode.apply(null, Array.from(chunk));
      }
      
      return btoa(binaryString);
    }
    
    // Fallback para entornos sin btoa
    return uint8ArrayToBase64(uint8Array);
  } catch (error) {
    console.error('Error convirtiendo buffer a base64:', error);
    return null;
  }
};

/**
 * Convierte Uint8Array a base64 usando método manual (fallback)
 */
const uint8ArrayToBase64 = (bytes: Uint8Array): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let i = 0;
  
  while (i < bytes.length) {
    const a = bytes[i++];
    const b = i < bytes.length ? bytes[i++] : 0;
    const c = i < bytes.length ? bytes[i++] : 0;
    
    const bitmap = (a << 16) | (b << 8) | c;
    
    result += chars.charAt((bitmap >> 18) & 63) +
              chars.charAt((bitmap >> 12) & 63) +
              (i - 2 < bytes.length ? chars.charAt((bitmap >> 6) & 63) : '=') +
              (i - 1 < bytes.length ? chars.charAt(bitmap & 63) : '=');
  }
  
  return result;
};

/**
 * Procesa imagen desde respuesta de API con manejo seguro de buffers
 * 
 * @param imagen - Objeto imagen que puede contener data como array
 * @returns string base64 o null
 */
export const processImageFromAPI = (imagen: any): string | null => {
  if (!imagen) return null;
  
  // Si ya es una string base64, devolverla directamente
  if (typeof imagen === 'string') {
    return imagen;
  }
  
  // Si tiene formato { data: [...] }
  if (imagen.data && Array.isArray(imagen.data)) {
    return bufferToBase64(imagen.data);
  }
  
  // Si es directamente un array
  if (Array.isArray(imagen)) {
    return bufferToBase64(imagen);
  }
  
  console.warn('Formato de imagen no reconocido:', typeof imagen);
  return null;
};

/**
 * Valida y formatea URL de imagen para uso en componentes
 * 
 * @param imagenBase64 - String base64 de la imagen
 * @returns URL data completa o null
 */
export const formatImageDataURL = (imagenBase64: string | null): string | null => {
  if (!imagenBase64) return null;
  
  // Si ya tiene el prefijo data:, devolverla directamente
  if (imagenBase64.startsWith('data:')) {
    return imagenBase64;
  }
  
  // Agregar prefijo para JPEG por defecto (más común)
  return `data:image/jpeg;base64,${imagenBase64}`;
};

/**
 * Versión para React que devuelve undefined en lugar de null
 * Compatible con props de componentes que esperan string | undefined
 */
export const formatImageDataURLForReact = (imagenBase64: string | null | undefined): string | undefined => {
  const result = formatImageDataURL(imagenBase64 || null);
  return result || undefined;
};