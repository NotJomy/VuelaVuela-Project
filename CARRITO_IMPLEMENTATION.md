# Implementación del Carrito Persistente - VuelaVuela Project

## 📋 Resumen

Se ha implementado un sistema de carrito de compras persistente que permite a los usuarios mantener sus vuelos seleccionados sin importar dónde se encuentren en la aplicación. El carrito se almacena en la base de datos y utiliza vuelos reales del sistema en lugar de datos hardcodeados.

## 🗄️ Cambios en la Base de Datos

### Nueva Columna en la Tabla Cliente

```sql
-- Agregar columna carrito a la tabla Cliente
ALTER TABLE Cliente ADD COLUMN IF NOT EXISTS carrito JSON DEFAULT '[]'::json;

-- Comentario explicativo de la columna
COMMENT ON COLUMN Cliente.carrito IS 'Carrito de compras del cliente almacenado como JSON. Contiene array de objetos con vuelos y cantidad de pasajeros';
```

### Estructura del JSON del Carrito

```json
[
  {
    "idVuelo": 1,
    "passengers": 2
  },
  {
    "idVuelo": 5,
    "passengers": 1
  }
]
```

## 🔧 Implementación Backend

### Modelo de Cliente - Nuevas Funciones

Se agregaron las siguientes funciones al archivo `clienteModel.js`:

1. **`getClienteCarrito(idCliente)`** - Obtiene el carrito del cliente
2. **`updateClienteCarrito(idCliente, carrito)`** - Actualiza el carrito completo
3. **`addVueloToCarrito(idCliente, vueloItem)`** - Agrega o actualiza un vuelo en el carrito
4. **`removeVueloFromCarrito(idCliente, idVuelo)`** - Remueve un vuelo del carrito
5. **`clearClienteCarrito(idCliente)`** - Limpia el carrito completo

### Controladores - Nuevas Rutas API

Se agregaron los siguientes controladores al archivo `cliente_controller.js`:

1. **`getClienteCarrito`** - GET `/api/clientes/:id/carrito`
2. **`updateClienteCarrito`** - PUT `/api/clientes/:id/carrito`
3. **`addVueloToCarrito`** - POST `/api/clientes/:id/carrito/vuelo`
4. **`removeVueloFromCarrito`** - DELETE `/api/clientes/:id/carrito/vuelo/:vueloId`
5. **`clearClienteCarrito`** - DELETE `/api/clientes/:id/carrito`

### Rutas Agregadas

En `cliente_routes.js` se agregaron:

```javascript
// Obtener carrito del cliente (GET)
router.get("/:id/carrito", getClienteCarrito);

// Actualizar carrito completo del cliente (PUT)
router.put("/:id/carrito", updateClienteCarrito);

// Agregar vuelo al carrito (POST)
router.post("/:id/carrito/vuelo", addVueloToCarrito);

// Remover vuelo del carrito (DELETE)
router.delete("/:id/carrito/vuelo/:vueloId", removeVueloFromCarrito);

// Limpiar carrito completo (DELETE)
router.delete("/:id/carrito", clearClienteCarrito);
```

## 🎨 Implementación Frontend

### Nuevos Servicios

#### 1. CartService (`cartService.ts`)

- Manejo directo de las operaciones del carrito con la API
- Funciones helper para formateo de duración e imágenes por destino

#### 2. CartWithFlightService (`cartWithFlightService.ts`)

- Combina datos del carrito con información completa de vuelos
- Enriquece los items del carrito con datos completos desde la base de datos
- Maneja la sincronización entre carrito y vuelos disponibles

### Componentes Actualizados

#### FlightCard.tsx

- Actualizado para usar el tipo `EnrichedCartItem`
- Propiedades cambiadas para usar nombres correctos (`origen`, `destino`, `idVuelo`, etc.)
- IDs ahora son números en lugar de strings

#### page.tsx (Página del Carrito)

- Reemplazados datos hardcodeados por llamadas a la API
- Agregado estado de carga (`loading`)
- Implementadas funciones async para todas las operaciones del carrito
- Integración completa con el servicio `cartWithFlightService`

### Tipos de Datos

#### CartItem

```typescript
interface CartItem {
  idVuelo: number;
  passengers: number;
}
```

#### EnrichedCartItem

```typescript
interface EnrichedCartItem extends CartItem {
  codigoVuelo: string;
  origen: string;
  destino: string;
  // ... más propiedades del vuelo
  image: string;
  date: string; // Fecha formateada
  time: string; // Hora formateada
  price: number;
  class: string;
}
```

## 🚀 Instrucciones de Instalación

### 1. Ejecutar la Migración SQL

**Opción A: Usando PowerShell Script**

```powershell
cd Backend/crud
./run_carrito_migration.ps1
```

**Opción B: Manualmente**

```sql
-- Ejecutar el contenido del archivo: src/migrations/add_carrito_column.sql
ALTER TABLE Cliente ADD COLUMN IF NOT EXISTS carrito JSON DEFAULT '[]'::json;
```

### 2. Reiniciar el Servidor Backend

```bash
cd Backend/crud
npm start
```

### 3. Probar las Funciones (Opcional)

```bash
cd Backend/crud
node test_carrito_functions.js
```

## 📡 Uso de las APIs

### Obtener Carrito

```http
GET /api/clientes/1/carrito
```

### Agregar Vuelo al Carrito

```http
POST /api/clientes/1/carrito/vuelo
Content-Type: application/json

{
  "idVuelo": 5,
  "passengers": 2
}
```

### Actualizar Carrito Completo

```http
PUT /api/clientes/1/carrito
Content-Type: application/json

{
  "carrito": [
    {"idVuelo": 1, "passengers": 2},
    {"idVuelo": 3, "passengers": 1}
  ]
}
```

### Remover Vuelo del Carrito

```http
DELETE /api/clientes/1/carrito/vuelo/5
```

### Limpiar Carrito

```http
DELETE /api/clientes/1/carrito
```

## 🔄 Flujo de Funcionamiento

1. **Carga Inicial**: Al entrar al carrito, se obtienen los IDs de vuelos desde la BD
2. **Enriquecimiento**: Se obtiene información completa de cada vuelo desde la tabla `Vuelo`
3. **Sincronización**: Si algún vuelo ya no existe, se actualiza el carrito automáticamente
4. **Operaciones**: Todas las operaciones (agregar, remover, actualizar) se persisten inmediatamente
5. **Consistencia**: El frontend siempre muestra vuelos reales y actualizados

## ✨ Funcionalidades Implementadas

- ✅ Carrito persistente en base de datos
- ✅ Vuelos reales (no hardcodeados)
- ✅ Sincronización automática si vuelos son eliminados
- ✅ Actualización de cantidad de pasajeros
- ✅ Eliminación individual y múltiple
- ✅ Cálculo de precios en tiempo real
- ✅ Estados de carga para mejor UX
- ✅ Notificaciones de éxito/error
- ✅ Imágenes automáticas por destino
- ✅ Formateo de fechas y horas

## 🧪 Pruebas

Para probar las funcionalidades:

1. Ejecutar la migración SQL
2. Asegurarse de que hay vuelos en la tabla `Vuelo`
3. Asegurarse de que hay clientes en la tabla `Cliente`
4. Ejecutar el script de pruebas: `node test_carrito_functions.js`
5. Probar el frontend en `/cart`

## 📝 Notas Importantes

- **ID del Cliente**: Actualmente hardcodeado a `1` en el frontend. Debe obtenerse del contexto del usuario logueado.
- **Autenticación**: Las rutas del carrito requieren autenticación válida.
- **Imágenes**: Se usan imágenes de Unsplash por defecto basadas en el destino.
- **Compatibilidad**: El sistema es retrocompatible - clientes sin carrito empezarán con array vacío.

## 🔮 Mejoras Futuras

- Integrar con sistema de autenticación real para obtener ID del cliente
- Agregar validación de disponibilidad de asientos al agregar al carrito
- Implementar expiración de items del carrito
- Agregar notificaciones push para cambios de precios
- Cache de vuelos frecuentes para mejor rendimiento
