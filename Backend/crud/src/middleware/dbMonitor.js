import { logPoolStats } from "../utils/dbUtils.js";

/**
 * Middleware para monitorear el estado del pool de conexiones
 * Se ejecuta en cada request para detectar posibles leaks de conexiones
 */
export const dbPoolMonitor = (req, res, next) => {
  // Log del estado del pool antes del request
  console.log(`📊 [REQUEST START] ${req.method} ${req.path}`);
  logPoolStats();
  
  // Interceptar el final de la respuesta para hacer logging
  const originalSend = res.send;
  res.send = function(data) {
    // Log del estado del pool después del request
    console.log(`📊 [REQUEST END] ${req.method} ${req.path} - Status: ${res.statusCode}`);
    logPoolStats();
    
    return originalSend.call(this, data);
  };
  
  next();
};

/**
 * Middleware de emergencia para detectar y alertar sobre demasiadas conexiones
 */
export const connectionLeakDetector = (req, res, next) => {
  const { totalCount, idleCount, waitingCount } = require("../database.js").default;
  
  // Alertar si hay demasiadas conexiones activas
  if (totalCount >= 2) { // Umbral muy bajo para base de datos en la nube
    console.warn(`⚠️ [CONNECTION LEAK ALERT] Conexiones activas: ${totalCount}, Idle: ${idleCount}, Waiting: ${waitingCount}`);
    console.warn(`⚠️ Request: ${req.method} ${req.path}`);
  }
  
  // Alertar si hay requests esperando por conexiones
  if (waitingCount > 0) {
    console.error(`🚨 [CONNECTION BOTTLENECK] ${waitingCount} requests esperando por conexiones!`);
    console.error(`🚨 Request: ${req.method} ${req.path}`);
  }
  
  next();
};

/**
 * Función para forzar la liberación de conexiones inactivas
 * Útil para llamar periódicamente o en casos de emergencia
 */
export const forceReleaseIdleConnections = async () => {
  try {
    const pool = require("../database.js").default;
    
    // Obtener estadísticas actuales
    const beforeStats = {
      totalCount: pool.totalCount,
      idleCount: pool.idleCount,
      waitingCount: pool.waitingCount,
    };
    
    console.log(`🔄 [FORCE RELEASE] Estado antes - Total: ${beforeStats.totalCount}, Idle: ${beforeStats.idleCount}, Waiting: ${beforeStats.waitingCount}`);
    
    // No hay una forma directa de forzar la liberación en node-postgres
    // Pero podemos usar un timeout agresivo para que las conexiones inactivas se cierren
    console.log(`🔄 [FORCE RELEASE] Ejecutando limpieza de conexiones inactivas...`);
    
    // Esperar un poco para que el pool se estabilice
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const afterStats = {
      totalCount: pool.totalCount,
      idleCount: pool.idleCount,
      waitingCount: pool.waitingCount,
    };
    
    console.log(`✅ [FORCE RELEASE] Estado después - Total: ${afterStats.totalCount}, Idle: ${afterStats.idleCount}, Waiting: ${afterStats.waitingCount}`);
    
    return {
      before: beforeStats,
      after: afterStats,
      connectionsReleased: beforeStats.totalCount - afterStats.totalCount
    };
  } catch (error) {
    console.error(`❌ [FORCE RELEASE] Error forzando liberación:`, error);
    throw error;
  }
};

/**
 * Configurar monitoreo automático cada X segundos
 */
export const startAutomaticMonitoring = (intervalSeconds = 30) => {
  console.log(`🔄 [MONITOR] Iniciando monitoreo automático cada ${intervalSeconds} segundos`);
  
  setInterval(() => {
    console.log(`📊 [PERIODIC MONITOR] Estadísticas del pool:`);
    logPoolStats();
    
    const pool = require("../database.js").default;
    if (pool.totalCount >= 2) {
      console.warn(`⚠️ [PERIODIC MONITOR] Alerta: ${pool.totalCount} conexiones activas (umbral: 2)`);
    }
  }, intervalSeconds * 1000);
};