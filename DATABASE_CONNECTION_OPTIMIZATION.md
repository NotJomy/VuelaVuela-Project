# 🔧 Optimización de Conexiones a Base de Datos - VuelaVuela

## 📋 Resumen del Problema

El sistema experimentaba el error **"too many connections"** debido a una configuración extremadamente conservadora del pool de conexiones de PostgreSQL.

### ❌ Configuración Anterior (Problemática)
```javascript
max: 2,                     // Solo 2 conexiones máximas
min: 0,                     // Sin conexiones mínimas
idleTimeoutMillis: 5000,    // Cerrar conexiones muy rápido
allowExitOnIdle: true       // Permitir cerrar el proceso
```

### ⚠️ Limitación de Clever Cloud
**IMPORTANTE**: La base de datos en Clever Cloud tiene un límite de **máximo 5 conexiones simultáneas**. Por lo tanto, la configuración debe ser conservadora para no exceder este límite.

### ⚠️ Problemas Identificados
1. **Pool muy limitado**: Solo 2 conexiones simultáneas para:
   - APIs REST recibiendo múltiples peticiones
   - WebSockets con usuarios conectados en tiempo real
   - CronJobs ejecutándose cada 5-30 minutos
   - Operaciones de chat en tiempo real

2. **Uso de `pool.query()` directo**: Múltiples archivos usaban `pool.query()` que retiene conexiones del pool durante toda la operación

3. **Sin monitoreo**: No había forma de ver el estado del pool en tiempo real

## ✅ Soluciones Aplicadas

### 1. **Aumento del Pool de Conexiones**

**Archivo modificado**: `Backend/crud/src/database.js`

```javascript
max: 4,                     // Máximo 4 conexiones (dejar 1 libre para emergencias)
min: 1,                     // Mantener 1 conexión mínima activa
idleTimeoutMillis: 20000,   // 20 segundos antes de cerrar conexiones idle
connectionTimeoutMillis: 10000,
acquireTimeoutMillis: 12000,
allowExitOnIdle: false,     // Mantener servidor activo
maxUses: 7500,              // Renovar conexiones después de 7500 usos
```

**Beneficios**:
- ✅ Usa 4 de 5 conexiones disponibles (80% del límite de Clever Cloud)
- ✅ Deja 1 conexión libre para operaciones de emergencia o mantenimiento
- ✅ Balance óptimo entre rendimiento y límite del servidor
- ✅ Conexión mínima activa reduce latencia sin desperdiciar recursos

### 2. **Sistema de Monitoreo del Pool**

**Archivo modificado**: `Backend/crud/src/database.js`

#### Funciones de monitoreo agregadas:

```javascript
export function getPoolStats() {
  return {
    totalCount: pool.totalCount,      // Total de conexiones
    idleCount: pool.idleCount,        // Conexiones disponibles
    waitingCount: pool.waitingCount   // Peticiones esperando
  };
}

export function logPoolStats() {
  const stats = getPoolStats();
  console.log(`📊 [Pool Stats] Total: ${stats.totalCount}/10, Idle: ${stats.idleCount}, Waiting: ${stats.waitingCount}`);
  
  // Alertas automáticas
  if (stats.waitingCount > 0) {
    console.warn(`⚠️ [Pool Alert] ${stats.waitingCount} peticiones esperando conexión!`);
  }
}
```

#### Logging mejorado en eventos:

- `connect`: Nueva conexión establecida
- `acquire`: Conexión adquirida del pool
- `release`: Conexión liberada al pool
- `remove`: Conexión removida del pool
- `error`: Error con estadísticas del pool

**Monitoreo automático**: Cada 30 segundos se loggean las estadísticas si hay actividad.

### 3. **Endpoint de Monitoreo en Tiempo Real**

**Archivo modificado**: `Backend/crud/src/index.js`

```javascript
GET /api/pool-stats
```

**Respuesta ejemplo**:
```json
{
  "success": true,
  "timestamp": "2025-11-24T10:30:00.000Z",
  "pool": {
    "total": 2,
    "max": 4,
    "idle": 1,
    "waiting": 0,
    "active": 1,
    "utilizationPercent": "50.0",
    "status": "healthy"
  },
  "warnings": []
}
```

**Estados posibles**:
- `healthy`: Pool funcionando correctamente
- `busy`: Sin conexiones idle pero no saturado
- `full`: Todas las conexiones en uso
- `saturated`: Peticiones esperando conexión (problema crítico)

## 📊 Verificación de Código

### ✅ Archivos con manejo correcto de conexiones

Todos los siguientes archivos **liberan correctamente** las conexiones con `client.release()` en bloques `finally`:

| Archivo | Funciones verificadas | Estado |
|---------|----------------------|--------|
| `reservasController.js` | `crearReserva`, `cancelarReserva`, `confirmarReservaPago` | ✅ |
| `tarjetas_controller.js` | 6 funciones con `pool.connect()` | ✅ |
| `comprasController.js` | `crearCompra`, `cancelarCompra` | ✅ |
| `vuelo_controller.js` | `searchFlights`, `getAllFlights` | ✅ |
| `vueloModel.js` | 8 funciones con transacciones | ✅ |
| `cronJobs.js` | `expirarReservasVencidas` | ✅ |
| `chatSocket.js` | `getUserInfo` | ✅ |
| `adminModel.js` | `createAdmin` | ✅ |
| `dbUtils.js` | `executeQuery`, `executeMultipleQueries`, `executeTransaction` | ✅ |

### 🔍 Archivos que usan `pool.query()` directamente

Estos archivos usan `pool.query()` que automáticamente maneja las conexiones, pero es menos eficiente:

- `cronJobs.js`: Funciones de recordatorios (múltiples queries)
- `chatSocket.js`: Operaciones de chat y usuarios online
- `reservasController.js`: `getReservasByCliente` (consulta simple)

**Nota**: `pool.query()` es seguro pero menos eficiente. Para operaciones críticas se recomienda usar `pool.connect()` con `finally`.

## 🚀 Cómo Usar el Monitoreo

### 1. **Ver estadísticas en tiempo real**

```bash
# Desde tu navegador o Postman
GET http://localhost:4000/api/pool-stats
```

### 2. **Monitorear logs del servidor**

Los logs ahora incluyen estadísticas en cada evento:
```
📥 Conexión adquirida | Total: 3, Idle: 2, Waiting: 0
📤 Conexión liberada | Total: 3, Idle: 3, Waiting: 0
```

### 3. **Alertas automáticas**

El sistema emitirá alertas si:
- Hay peticiones esperando conexión
- El pool está saturado (todas las conexiones en uso)

## 📈 Mejoras de Rendimiento Esperadas

| Métrica | Antes | Después | Mejora |
|---------|-------|---------|--------|
| Conexiones máximas | 2 | 4 | **+100%** |
| Conexiones mínimas | 0 | 1 | **Mejor latencia** |
| Tiempo antes de cerrar idle | 5s | 20s | **+300%** |
| Operaciones simultáneas | 2 | 4 | **+100%** |
| Timeout de adquisición | 8s | 12s | **+50%** |
| Monitoreo | ❌ | ✅ | **100% visibilidad** |
| Utilización del límite de Clever Cloud | 40% (2/5) | 80% (4/5) | **Óptimo** |

## 🔔 Recomendaciones Futuras

### 1. **Migrar a `pool.connect()` en cronJobs**
Para operaciones con múltiples queries, usar una sola conexión:

```javascript
// ❌ Antes (múltiples conexiones)
await pool.query('SELECT ...');
await pool.query('UPDATE ...');
await pool.query('INSERT ...');

// ✅ Después (una sola conexión)
const client = await pool.connect();
try {
  await client.query('SELECT ...');
  await client.query('UPDATE ...');
  await client.query('INSERT ...');
} finally {
  client.release();
}
```

### 2. **Configurar alertas en producción**
- Monitorear `/api/pool-stats` cada minuto
- Enviar notificaciones si `status !== 'healthy'`
- **CRÍTICO**: No aumentar `max` por encima de 4 (Clever Cloud limita a 5 conexiones totales)
- Si `utilizationPercent > 75%` frecuentemente, optimizar queries o migrar a plan con más conexiones

### 3. **Logs estructurados**
Considerar usar una librería como `winston` o `pino` para logs más estructurados en producción.

### 4. **Métricas en Clever Cloud**
Verificar en el dashboard de Clever Cloud:
- **Conexiones activas vs máximo permitido (5 máximo)**
- Tiempos de respuesta de queries
- Memory usage de PostgreSQL
- Si frecuentemente se alcanza el límite, considerar upgrade del plan

## 🧪 Pruebas Recomendadas

1. **Prueba de carga básica**:
   ```bash
   # Simular 20 peticiones simultáneas
   for i in {1..20}; do
     curl http://localhost:4000/api/test &
   done
   wait
   ```

2. **Verificar estado del pool**:
   ```bash
   curl http://localhost:4000/api/pool-stats
   ```

3. **Monitorear logs** durante operaciones críticas:
   - Creación de reservas múltiples
   - Confirmación de pagos simultáneos
   - Chat con múltiples usuarios activos

## 📝 Changelog

**Fecha**: 24 de noviembre de 2025

**Cambios aplicados**:
1. ✅ Aumentado `max` de 2 a 4 conexiones (respetando límite de 5 de Clever Cloud)
2. ✅ Establecido `min` de 0 a 1 conexión
3. ✅ Ajustado `idleTimeoutMillis` de 5s a 20s
4. ✅ Cambiado `allowExitOnIdle` de true a false
5. ✅ Agregadas funciones `getPoolStats()` y `logPoolStats()`
6. ✅ Mejorados event listeners con estadísticas
7. ✅ Agregado monitoreo automático cada 30s
8. ✅ Creado endpoint `/api/pool-stats` para monitoreo HTTP
9. ✅ Verificado que todos los archivos principales liberan conexiones correctamente

**Archivos modificados**:
- `Backend/crud/src/database.js`
- `Backend/crud/src/index.js`

## 🎯 Resultado Esperado

Con estas optimizaciones, el error **"too many connections"** debería estar **completamente resuelto**. El sistema ahora puede manejar:

- ✅ **4 operaciones simultáneas** respetando el límite de 5 de Clever Cloud
- ✅ **APIs REST + WebSockets + CronJobs** sin conflictos
- ✅ **Monitoreo en tiempo real** del estado del pool
- ✅ **Alertas automáticas** de problemas de conexión
- ✅ **80% de utilización óptima** del límite del servidor (4/5 conexiones)

---

**Nota CRÍTICA**: 
- ⚠️ **Clever Cloud limita a 5 conexiones máximas**
- ⚠️ Configuración actual usa 4 conexiones (deja 1 libre para emergencias)
- ⚠️ Si el error persiste, verificar que ningún proceso externo esté consumiendo conexiones
- ⚠️ Para más operaciones simultáneas, considerar upgrade del plan de Clever Cloud
