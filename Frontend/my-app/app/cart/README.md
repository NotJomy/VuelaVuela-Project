# Carrito de Compras - VuelaVuela

Esta página permite a los usuarios visualizar y gestionar los vuelos agregados a su carrito de compras antes de proceder al pago.

## Ubicación

`/app/cart/page.tsx`

## Características

### 1. Visualización de Vuelos

- **Lista de vuelos**: Muestra todos los vuelos agregados al carrito con información detallada
- **Información incluida**:
  - Origen y destino
  - Fecha y hora de salida
  - Duración del vuelo
  - Clase de servicio
  - Precio por pasajero
  - Imagen representativa del destino

### 2. Gestión de Vuelos

- **Selección individual**: Checkbox para seleccionar vuelos específicos
- **Seleccionar/Deseleccionar todos**: Botón para seleccionar o deseleccionar todos los vuelos
- **Eliminar vuelos**:
  - Eliminar vuelos individuales con confirmación
  - Eliminar múltiples vuelos seleccionados
  - Diálogo de confirmación antes de eliminar

### 3. Configuración de Pasajeros

- **Edición en tiempo real**: Input para modificar el número de pasajeros (1-9)
- **Validación**: Solo permite números entre 1 y 9
- **Actualización automática**: El precio total se actualiza automáticamente

### 4. Filtros

- **Filtro por clase**:
  - Todas las clases
  - Clase Estándar
  - Clase Business
  - Primera Clase

### 5. Códigos de Descuento

- **Aplicación de códigos**: Input para ingresar códigos promocionales
- **Códigos disponibles**:
  - `VERANO2024`: 10% de descuento
  - `BIENVENIDA`: 5% de descuento
  - `VIP20`: 20% de descuento
- **Visualización**: Badge que muestra el código aplicado y el porcentaje
- **Remover descuento**: Botón para eliminar el código aplicado

### 6. Resumen de Compra

- **Subtotal**: Suma de todos los vuelos × pasajeros
- **Descuento**: Monto del descuento aplicado (si existe)
- **Total**: Precio final a pagar
- **Formato**: Precios en pesos colombianos (COP) con decimales

### 7. Notificaciones

Sistema de notificaciones temporales (3 segundos) para:

- ✅ Éxito: Acciones completadas (vuelos eliminados, descuento aplicado, etc.)
- ❌ Error: Códigos de descuento inválidos
- ℹ️ Info: Acciones informativas (descuento removido)

### 8. Beneficios Destacados

- ✓ Cancelación gratuita en las primeras 24 horas
- ✓ Precio final, sin cargos ocultos

## Componentes

### FlightCard (`/app/cart/FlightCard.tsx`)

Componente reutilizable que muestra la información de un vuelo individual.

**Props**:

- `flight`: Objeto con la información del vuelo
- `selected`: Estado de selección
- `onSelect`: Callback al seleccionar/deseleccionar
- `onDelete`: Callback al eliminar
- `onUpdatePassengers`: Callback al actualizar pasajeros

## Estilos

La página utiliza el sistema de estilos del proyecto basado en Tailwind CSS:

### Clases principales de `TailwindStyles`:

- `gradientBackground`: Fondo con gradiente
- `backgroundOverlay`: Overlay semitransparente
- `cartFlightCard`: Estilo de tarjeta de vuelo
- `cartSummaryPanel`: Panel de resumen lateral
- `checkoutButton`: Botón principal de pago
- `emptyCart`: Estado de carrito vacío
- Y más...

## Estado Inicial

El carrito incluye 3 vuelos de ejemplo:

1. Pereira → Frankfurt (12h 30m)
2. Pereira → San Francisco (9h 45m)
3. Pereira → Bogotá (1h 15m)

## Navegación

### Redirecciones:

- **Botón "Buscar vuelos"** (carrito vacío): Redirige a la página principal
- **Botón "Continuar con el pago"**: Preparado para redirigir a `/checkout` (actualmente solo muestra notificación)

## Responsive Design

- **Mobile-first**: Diseñado para funcionar en dispositivos móviles
- **Breakpoints**:
  - Mobile: Layout vertical en columna
  - Tablet (md): Grid de 2 columnas en detalles
  - Desktop (lg): Grid de 3 columnas (vuelos + resumen)

## Accesibilidad

- Labels ARIA para botones de acción
- Colores con suficiente contraste
- Indicadores visuales claros para estados (seleccionado, hover, etc.)
- Diálogos modales accesibles

## Integración Futura

Para conectar con el backend:

1. **Obtener vuelos del carrito**:

```typescript
// Reemplazar initialFlights con llamada a API
const { data: flights } = await apiService.getCartFlights();
```

2. **Guardar cambios**:

```typescript
// Al actualizar pasajeros
await apiService.updateCartItem(flightId, { passengers });

// Al eliminar vuelo
await apiService.removeFromCart(flightId);
```

3. **Aplicar descuento**:

```typescript
// Validar código en backend
const { valid, percentage } = await apiService.validateDiscountCode(code);
```

4. **Proceder al pago**:

```typescript
// Redirigir con datos del carrito
router.push(\`/checkout?total=\${total}&discount=\${discountCode}\`);
```

## Tecnologías Utilizadas

- **React**: Hooks (useState)
- **Next.js 14**: App Router, Client Component
- **TypeScript**: Tipado fuerte
- **Tailwind CSS**: Estilos utility-first
- **Material-UI Icons**: Iconos del proyecto
- **Framer Motion**: Animaciones (preparado para usar)

## Mantenimiento

### Agregar nueva clase de vuelo:

Actualizar el selector en `filterPanel` y agregar la opción correspondiente.

### Agregar nuevo código de descuento:

```typescript
const discountCodes: Record<string, number> = {
  VERANO2024: 10,
  BIENVENIDA: 5,
  VIP20: 20,
  NUEVO_CODIGO: 15, // Nuevo código
};
```

### Modificar tiempo de notificación:

Cambiar el valor en `setTimeout()` de la función `showNotification()`.
