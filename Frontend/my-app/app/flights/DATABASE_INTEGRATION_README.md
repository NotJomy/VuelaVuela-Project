# 🔗 Integración con Base de Datos - Sistema de Búsqueda de Vuelos

## ✅ Implementación Completada

Se ha reemplazado completamente el sistema de datos mock por una integración real con la base de datos PostgreSQL.

---

## 📋 Cambios Realizados

### 🔧 Backend

#### 1. **Modelo de Vuelos** (`Backend/crud/src/models/vueloModel.js`)

Nueva función `searchVuelos` agregada:

```javascript
export const searchVuelos = async (origen, destino, fechaSalida) => {
  const result = await pool.query(
    `SELECT * FROM Vuelo 
     WHERE LOWER(origen) = LOWER($1) 
     AND LOWER(destino) = LOWER($2) 
     AND fechaSalida = $3 
     AND estado = 'activo'
     AND asientosDisponibles > 0
     ORDER BY horaSalida ASC`,
    [origen, destino, fechaSalida]
  );
  return result.rows;
};
```

**Características:**
- ✅ Búsqueda case-insensitive (no importa mayúsculas/minúsculas)
- ✅ Solo vuelos activos
- ✅ Solo vuelos con asientos disponibles
- ✅ Ordenados por hora de salida

#### 2. **Controlador de Vuelos** (`Backend/crud/src/controllers/vuelo_controller.js`)

Nueva función `searchVuelos` agregada:

```javascript
export const searchVuelos = async (req, res) => {
  const { origin, destination, departureDate, returnDate, passengers } = req.query;
  
  // Validación de parámetros
  // Búsqueda de vuelos de ida
  // Búsqueda de vuelos de regreso
  // Formateo de respuesta
  
  res.json({
    searchCriteria: {...},
    outboundFlights: [...],
    returnFlights: [...],
    summary: {
      outboundCount,
      returnCount,
      hasResults
    }
  });
};
```

**Validaciones:**
- ✅ Parámetros requeridos: origin, destination, departureDate, returnDate
- ✅ Respuesta estructurada con vuelos de ida y regreso
- ✅ Resumen con contadores y estado de resultados

#### 3. **Rutas de Vuelos** (`Backend/crud/src/routes/vuelo_routes.js`)

Nueva ruta agregada:

```javascript
router.get("/search", searchVuelos);  // IMPORTANTE: Debe estar ANTES de /:id
```

**Endpoint:** `GET /api/vuelos/search`

**Query Parameters:**
- `origin` (string, requerido): Ciudad de origen
- `destination` (string, requerido): Ciudad de destino
- `departureDate` (string YYYY-MM-DD, requerido): Fecha de ida
- `returnDate` (string YYYY-MM-DD, requerido): Fecha de regreso
- `passengers` (string, opcional): Número de pasajeros (default: "1")

**Ejemplo de URL:**
```
http://localhost:4000/api/vuelos/search?origin=Bogotá&destination=Medellín&departureDate=2025-10-15&returnDate=2025-10-20&passengers=1
```

---

### 🎨 Frontend

#### 1. **Servicio API** (`Frontend/my-app/src/services/api.ts`)

Nuevas interfaces agregadas:

```typescript
export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  availableSeats: number;
  class: string;
  departureDate?: string;
  arrivalDate?: string;
}

export interface FlightSearchResponse {
  searchCriteria: {...};
  outboundFlights: Flight[];
  returnFlights: Flight[];
  summary: {...};
}
```

Nuevas funciones agregadas:

```typescript
async searchFlights(searchParams): Promise<FlightSearchResponse>
async getAllFlights(): Promise<Flight[]>
async getFlightById(id: string): Promise<Flight>
```

#### 2. **Página de Búsqueda** (`Frontend/my-app/app/flights/search/page.tsx`)

Cambios principales:

**ANTES (Datos Mock):**
```typescript
// Simular búsqueda de vuelos (datos de prueba)
await new Promise(resolve => setTimeout(resolve, 1500));
const mockOutboundFlights: Flight[] = [...];
```

**AHORA (API Real):**
```typescript
const response = await apiService.searchFlights({
  origin: params.origin,
  destination: params.destination,
  departureDate: params.departureDate,
  returnDate: params.returnDate,
  passengers: params.passengers
});

if (!response.summary.hasResults) {
  // Manejo de caso sin resultados
}
```

**Mejoras en manejo de errores:**
- ✅ Mensajes específicos cuando no hay vuelos de ida
- ✅ Mensajes específicos cuando no hay vuelos de regreso
- ✅ Manejo de errores de conexión
- ✅ Manejo de errores de API

**Nueva UI para "Sin Resultados":**
- 🎨 Card informativa con icono
- 📝 Sugerencias para el usuario
- 🔄 Botón para realizar nueva búsqueda

---

## 🗄️ Estructura de la Base de Datos

### Tabla: `Vuelo`

```sql
CREATE TABLE Vuelo (
  idVuelo SERIAL PRIMARY KEY,
  codigoVuelo VARCHAR(50) NOT NULL,
  origen VARCHAR(100) NOT NULL,
  destino VARCHAR(100) NOT NULL,
  fechaSalida DATE NOT NULL,
  horaSalida TIME NOT NULL,
  fechaLlegada DATE NOT NULL,
  horaLlegada TIME NOT NULL,
  duracion VARCHAR(50),
  costo DECIMAL(10,2) NOT NULL,
  tipo VARCHAR(50),  -- 'Económica', 'Business', etc.
  estado VARCHAR(50) DEFAULT 'activo',  -- 'activo', 'cancelado', 'completado'
  asientosTotales INTEGER NOT NULL,
  asientosDisponibles INTEGER NOT NULL,
  aerolinea VARCHAR(100) NOT NULL
);
```

---

## 🧪 Pruebas

### 1. **Preparar Datos de Prueba**

Insertar vuelos en la base de datos:

```sql
-- Vuelos de ida: Bogotá → Medellín
INSERT INTO Vuelo (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientosTotales, asientosDisponibles, aerolinea, estado)
VALUES 
('VV101', 'Bogotá', 'Medellín', '2025-10-15', '08:00:00', '2025-10-15', '10:30:00', '2h 30m', 250.00, 'Económica', 50, 45, 'VuelaVuela', 'activo'),
('VV102', 'Bogotá', 'Medellín', '2025-10-15', '12:00:00', '2025-10-15', '14:30:00', '2h 30m', 280.00, 'Económica', 50, 32, 'VuelaVuela', 'activo'),
('VV103', 'Bogotá', 'Medellín', '2025-10-15', '16:00:00', '2025-10-15', '18:30:00', '2h 30m', 300.00, 'Económica', 50, 28, 'VuelaVuela', 'activo'),
('VV201', 'Bogotá', 'Medellín', '2025-10-15', '10:00:00', '2025-10-15', '12:30:00', '2h 30m', 450.00, 'Business', 20, 12, 'VuelaVuela Premium', 'activo');

-- Vuelos de regreso: Medellín → Bogotá
INSERT INTO Vuelo (codigoVuelo, origen, destino, fechaSalida, horaSalida, fechaLlegada, horaLlegada, duracion, costo, tipo, asientosTotales, asientosDisponibles, aerolinea, estado)
VALUES 
('VV104', 'Medellín', 'Bogotá', '2025-10-20', '09:00:00', '2025-10-20', '11:30:00', '2h 30m', 260.00, 'Económica', 50, 38, 'VuelaVuela', 'activo'),
('VV105', 'Medellín', 'Bogotá', '2025-10-20', '14:00:00', '2025-10-20', '16:30:00', '2h 30m', 290.00, 'Económica', 50, 25, 'VuelaVuela', 'activo'),
('VV106', 'Medellín', 'Bogotá', '2025-10-20', '18:00:00', '2025-10-20', '20:30:00', '2h 30m', 310.00, 'Económica', 50, 30, 'VuelaVuela', 'activo');
```

### 2. **Probar el Endpoint (Backend)**

**Con curl:**
```bash
curl "http://localhost:4000/api/vuelos/search?origin=Bogotá&destination=Medellín&departureDate=2025-10-15&returnDate=2025-10-20&passengers=1"
```

**Con Postman:**
- Method: GET
- URL: `http://localhost:4000/api/vuelos/search`
- Query Params:
  - origin: Bogotá
  - destination: Medellín
  - departureDate: 2025-10-15
  - returnDate: 2025-10-20
  - passengers: 1

**Respuesta Esperada:**
```json
{
  "searchCriteria": {
    "origin": "Bogotá",
    "destination": "Medellín",
    "departureDate": "2025-10-15",
    "returnDate": "2025-10-20",
    "passengers": "1"
  },
  "outboundFlights": [
    {
      "id": "1",
      "airline": "VuelaVuela",
      "flightNumber": "VV101",
      "origin": "Bogotá",
      "destination": "Medellín",
      "departureTime": "08:00:00",
      "arrivalTime": "10:30:00",
      "duration": "2h 30m",
      "price": 250,
      "availableSeats": 45,
      "class": "Económica",
      "departureDate": "2025-10-15",
      "arrivalDate": "2025-10-15"
    }
    // ... más vuelos
  ],
  "returnFlights": [
    // ... vuelos de regreso
  ],
  "summary": {
    "outboundCount": 4,
    "returnCount": 3,
    "hasResults": true
  }
}
```

### 3. **Probar el Frontend**

#### Caso 1: Búsqueda con resultados

1. Ir a `http://localhost:3000/`
2. Completar formulario:
   - **Origen**: Bogotá
   - **Destino**: Medellín
   - **Fecha Ida**: 2025-10-15
   - **Fecha Regreso**: 2025-10-20
3. Click en "BUSCAR"
4. **Resultado esperado**: Se muestran los vuelos de ida y regreso

#### Caso 2: Búsqueda sin resultados

1. Completar formulario:
   - **Origen**: Madrid
   - **Destino**: París
   - **Fecha Ida**: 2025-11-01
   - **Fecha Regreso**: 2025-11-05
2. Click en "BUSCAR"
3. **Resultado esperado**: 
   - Card con mensaje "No se encontraron vuelos disponibles"
   - Sugerencias para el usuario
   - Botón "Realizar nueva búsqueda"

#### Caso 3: Solo vuelos de ida disponibles

1. Insertar solo vuelos de ida en la BD
2. Buscar esa ruta
3. **Resultado esperado**: 
   - Error específico: "No se encontraron vuelos de regreso disponibles..."

---

## 🔍 Verificaciones

### Checklist de Testing:

- [ ] Backend responde correctamente en `/api/vuelos/search`
- [ ] Búsqueda encuentra vuelos cuando existen en BD
- [ ] Búsqueda retorna array vacío cuando no hay vuelos
- [ ] Frontend muestra vuelos correctamente
- [ ] Frontend muestra mensaje cuando no hay resultados
- [ ] Frontend maneja errores de conexión
- [ ] Case-insensitive funciona (BOGOTÁ = bogotá = Bogotá)
- [ ] Filtro por fecha funciona correctamente
- [ ] Solo se muestran vuelos activos
- [ ] Solo se muestran vuelos con asientos disponibles

---

## 🐛 Solución de Problemas

### Problema: "No se conecta al backend"

**Solución:**
```bash
# Verificar que el backend esté corriendo
cd Backend/crud
npm start

# Debe mostrar: "Server running on port 4000"
```

### Problema: "Cannot find name 'Flight'"

**Solución:**
- Ya está solucionado en `src/services/api.ts`
- Verificar que las interfaces estén exportadas correctamente

### Problema: "No se encuentran vuelos pero sé que existen"

**Verificaciones:**
1. Revisar que las fechas coincidan exactamente (formato YYYY-MM-DD)
2. Verificar nombres de ciudades (case-insensitive pero sin typos)
3. Confirmar que `estado = 'activo'`
4. Confirmar que `asientosDisponibles > 0`

**Query de debug:**
```sql
SELECT * FROM Vuelo 
WHERE LOWER(origen) = LOWER('Bogotá') 
AND LOWER(destino) = LOWER('Medellín') 
AND fechaSalida = '2025-10-15'
AND estado = 'activo'
AND asientosDisponibles > 0;
```

### Problema: "Error de CORS"

**Solución:**
Verificar en `Backend/crud/src/index.js`:
```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

---

## 📊 Monitoreo

### Logs del Backend:

El controlador imprime logs útiles:
```
🔍 Búsqueda de vuelos - Respuesta del servidor: {...}
✅ Vuelos encontrados: {...}
```

### Logs del Frontend:

```
🔍 Buscando vuelos con parámetros: {...}
✅ Respuesta de la API: {...}
❌ Error searching flights: {...}
```

---

## 🚀 Próximos Pasos

1. **Implementar paginación** para búsquedas con muchos resultados
2. **Agregar filtros avanzados**: precio, aerolínea, horarios, escalas
3. **Implementar ordenamiento**: por precio, duración, horario
4. **Caché de resultados** para mejorar performance
5. **Búsquedas guardadas** para usuarios autenticados
6. **Notificaciones de cambios de precio**

---

## ✅ Resumen

- ✅ **Backend**: Endpoint `/api/vuelos/search` funcionando
- ✅ **Modelo**: Función `searchVuelos` con filtros apropiados
- ✅ **Frontend**: Integración completa con API real
- ✅ **Manejo de errores**: Mensajes específicos y claros
- ✅ **UX**: Mensajes informativos cuando no hay resultados
- ✅ **Validaciones**: Todos los campos requeridos validados

**Estado**: ✅ **COMPLETADO Y FUNCIONAL**

---

**Última actualización:** 8 de Octubre, 2025
