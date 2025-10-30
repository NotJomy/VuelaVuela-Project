import pool from "../database.js";

/**
 * Función utilitaria centralizada para ejecutar cualquier consulta con manejo automático de conexiones
 * Esto garantiza que SIEMPRE se libere la conexión, sin importar qué pase
 * 
 * @param {string} queryText - La consulta SQL a ejecutar
 * @param {Array} params - Los parámetros para la consulta
 * @param {string} operationName - Nombre descriptivo de la operación para logs
 * @returns {Promise<Object>} - Resultado de la consulta
 */
export const executeQuery = async (queryText, params = [], operationName = 'query') => {
  let client = null;
  try {
    console.log(`🔗 [DB] Obteniendo conexión para ${operationName}...`);
    client = await pool.connect();
    console.log(`✅ [DB] Conexión obtenida para ${operationName}`);
    
    const startTime = Date.now();
    const result = await client.query(queryText, params);
    const duration = Date.now() - startTime;
    
    console.log(`✅ [DB] ${operationName} ejecutado exitosamente (${result.rowCount} filas, ${duration}ms)`);
    
    return result;
  } catch (error) {
    console.error(`❌ [DB] Error en ${operationName}:`, error.message);
    throw error;
  } finally {
    if (client) {
      client.release();
      console.log(`✅ [DB] Conexión liberada para ${operationName}`);
    }
  }
};

/**
 * Ejecuta múltiples consultas usando una sola conexión
 * Esto reduce significativamente el número de conexiones concurrentes
 * 
 * @param {Array} queries - Array de objetos con { text, params, name }
 * @returns {Promise<Array>} - Array con los resultados de todas las consultas
 */
export const executeMultipleQueries = async (queries) => {
  let client = null;
  try {
    console.log(`🔗 [DB] Obteniendo conexión para batch de ${queries.length} consultas...`);
    client = await pool.connect();
    console.log(`✅ [DB] Conexión obtenida para batch de consultas`);
    
    const results = [];
    const startTime = Date.now();
    
    for (const query of queries) {
      const { text, params = [], name = 'consulta sin nombre' } = query;
      console.log(`🔄 [DB] Ejecutando: ${name}`);
      
      const queryStartTime = Date.now();
      const result = await client.query(text, params);
      const queryDuration = Date.now() - queryStartTime;
      
      results.push(result);
      console.log(`✅ [DB] ${name} completado (${result.rowCount} filas, ${queryDuration}ms)`);
    }
    
    const totalDuration = Date.now() - startTime;
    console.log(`✅ [DB] Batch completo: ${queries.length} consultas en ${totalDuration}ms usando una sola conexión`);
    
    return results;
  } catch (error) {
    console.error(`❌ [DB] Error en batch de consultas:`, error.message);
    throw error;
  } finally {
    if (client) {
      client.release();
      console.log(`✅ [DB] Conexión liberada del batch`);
    }
  }
};

/**
 * Ejecuta una transacción con múltiples consultas
 * Asegura que todas las consultas se ejecuten o ninguna (atomicidad)
 * 
 * @param {Array} queries - Array de objetos con { text, params, name }
 * @returns {Promise<Array>} - Array con los resultados de todas las consultas
 */
export const executeTransaction = async (queries) => {
  let client = null;
  try {
    console.log(`🔗 [DB] Iniciando transacción con ${queries.length} consultas...`);
    client = await pool.connect();
    
    await client.query('BEGIN');
    console.log(`✅ [DB] Transacción iniciada`);
    
    const results = [];
    const startTime = Date.now();
    
    for (const query of queries) {
      const { text, params = [], name = 'consulta sin nombre' } = query;
      console.log(`🔄 [DB] [TX] Ejecutando: ${name}`);
      
      const result = await client.query(text, params);
      results.push(result);
      console.log(`✅ [DB] [TX] ${name} completado (${result.rowCount} filas)`);
    }
    
    await client.query('COMMIT');
    const totalDuration = Date.now() - startTime;
    console.log(`✅ [DB] Transacción completada exitosamente (${totalDuration}ms)`);
    
    return results;
  } catch (error) {
    console.error(`❌ [DB] Error en transacción:`, error.message);
    
    if (client) {
      try {
        await client.query('ROLLBACK');
        console.log(`🔄 [DB] Transacción revertida exitosamente`);
      } catch (rollbackError) {
        console.error(`❌ [DB] Error revirtiendo transacción:`, rollbackError.message);
      }
    }
    
    throw error;
  } finally {
    if (client) {
      client.release();
      console.log(`✅ [DB] Conexión de transacción liberada`);
    }
  }
};

/**
 * Helper para obtener estadísticas del pool de conexiones
 * Útil para monitoreo y debugging
 */
export const getPoolStats = () => {
  return {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount,
  };
};

/**
 * Helper para logging de estadísticas del pool
 */
export const logPoolStats = () => {
  const stats = getPoolStats();
  console.log(`📊 [DB] Pool Stats - Total: ${stats.totalCount}, Idle: ${stats.idleCount}, Waiting: ${stats.waitingCount}`);
};