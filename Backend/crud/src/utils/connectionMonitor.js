/**
 * Utilitario para monitorear el uso de conexiones del pool
 * Ayuda a identificar problemas de conexiones no liberadas
 */

import pool from "../database.js";

/**
 * Obtiene estadísticas actuales del pool de conexiones
 */
export const getPoolStats = () => {
  const stats = {
    totalCount: pool.totalCount,        // Total de conexiones creadas
    idleCount: pool.idleCount,          // Conexiones inactivas disponibles
    waitingCount: pool.waitingCount,    // Clientes esperando una conexión
    timestamp: new Date().toISOString()
  };
  
  console.log('📊 === ESTADÍSTICAS DEL POOL DE CONEXIONES ===');
  console.log(`🔢 Total conexiones: ${stats.totalCount}`);
  console.log(`😴 Conexiones inactivas: ${stats.idleCount}`);
  console.log(`⏳ Clientes esperando: ${stats.waitingCount}`);
  console.log(`🕐 Timestamp: ${stats.timestamp}`);
  console.log('============================================');
  
  return stats;
};

/**
 * Middleware para monitorear automáticamente las conexiones en cada request
 */
export const connectionMonitorMiddleware = (req, res, next) => {
  console.log(`🔍 [${req.method} ${req.path}] Iniciando request...`);
  
  // Obtener estadísticas antes del request
  const statsBefore = {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount
  };
  
  console.log(`📊 Antes: Total=${statsBefore.totalCount}, Inactivas=${statsBefore.idleCount}, Esperando=${statsBefore.waitingCount}`);
  
  // Interceptar el final de la respuesta
  const originalSend = res.send;
  res.send = function(data) {
    // Obtener estadísticas después del request
    const statsAfter = {
      totalCount: pool.totalCount,
      idleCount: pool.idleCount,
      waitingCount: pool.waitingCount
    };
    
    console.log(`📊 Después: Total=${statsAfter.totalCount}, Inactivas=${statsAfter.idleCount}, Esperando=${statsAfter.waitingCount}`);
    
    // Detectar posibles problemas
    if (statsAfter.totalCount > statsBefore.totalCount) {
      console.log(`⚠️ ALERTA: Se crearon ${statsAfter.totalCount - statsBefore.totalCount} nuevas conexiones durante este request`);
    }
    
    if (statsAfter.idleCount < statsBefore.idleCount - 1) {
      console.log(`⚠️ ALERTA: Posibles conexiones no liberadas. Inactivas antes: ${statsBefore.idleCount}, después: ${statsAfter.idleCount}`);
    }
    
    if (statsAfter.waitingCount > 0) {
      console.log(`🚨 CRÍTICO: Hay ${statsAfter.waitingCount} clientes esperando conexiones`);
    }
    
    console.log(`✅ [${req.method} ${req.path}] Request completado\n`);
    
    return originalSend.call(this, data);
  };
  
  next();
};

/**
 * Función para forzar la limpieza de conexiones inactivas
 */
export const cleanupIdleConnections = async () => {
  console.log('🧹 Iniciando limpieza de conexiones inactivas...');
  
  const statsBefore = getPoolStats();
  
  // No hay una forma directa de limpiar conexiones específicas en pg,
  // pero podemos obtener estadísticas para monitorear
  try {
    // El pool automáticamente limpia conexiones basado en idleTimeoutMillis
    console.log('ℹ️ El pool maneja automáticamente la limpieza basada en idleTimeoutMillis');
    
    setTimeout(() => {
      const statsAfter = getPoolStats();
      console.log(`📈 Cambio en conexiones después de timeout: ${statsAfter.idleCount - statsBefore.idleCount}`);
    }, 1000);
    
  } catch (error) {
    console.error('❌ Error durante limpieza:', error);
  }
};

/**
 * Detecta y reporta posibles memory leaks de conexiones
 */
export const detectConnectionLeaks = () => {
  const stats = getPoolStats();
  
  // Alertas basadas en umbrales
  if (stats.totalCount > 8) { // 80% del máximo (10)
    console.log('🚨 ALERTA: Alto número de conexiones activas. Posible leak.');
  }
  
  if (stats.waitingCount > 0) {
    console.log('🚨 CRÍTICO: Clientes esperando conexiones. Pool agotado.');
  }
  
  if (stats.idleCount === 0 && stats.totalCount === 10) {
    console.log('🚨 CRÍTICO: Pool completamente utilizado sin conexiones disponibles.');
  }
  
  return {
    hasLeak: stats.totalCount > 8,
    poolExhausted: stats.waitingCount > 0,
    stats
  };
};

/**
 * Ejecuta un reporte completo del estado del pool
 */
export const generatePoolReport = () => {
  console.log('\n🎯 === REPORTE COMPLETO DEL POOL ===');
  
  const stats = getPoolStats();
  const leakDetection = detectConnectionLeaks();
  
  console.log('\n📊 ESTADO ACTUAL:');
  console.log(`  - Pool saludable: ${!leakDetection.hasLeak && !leakDetection.poolExhausted ? '✅ SÍ' : '❌ NO'}`);
  console.log(`  - Capacidad restante: ${((stats.idleCount / 10) * 100).toFixed(1)}%`);
  console.log(`  - Eficiencia: ${((stats.idleCount / stats.totalCount) * 100).toFixed(1)}% conexiones disponibles`);
  
  if (leakDetection.hasLeak) {
    console.log('\n⚠️ RECOMENDACIONES:');
    console.log('  - Verificar que todas las conexiones se liberan correctamente');
    console.log('  - Revisar funciones que usan client.release()');
    console.log('  - Considerar reducir el tiempo de idle timeout');
  }
  
  console.log('\n====================================\n');
  
  return {
    ...stats,
    ...leakDetection
  };
};

export default {
  getPoolStats,
  connectionMonitorMiddleware,
  cleanupIdleConnections,
  detectConnectionLeaks,
  generatePoolReport
};