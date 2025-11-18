# 📋 Sistema de Selección de Asientos en Tiempo Real

## 🎯 Descripción

La página de selección de asientos ha sido completamente actualizada para cargar datos reales desde la base de datos en tiempo real. Ya no utiliza datos hardcodeados, sino que se conecta directamente con el backend para mostrar el estado actual de los asientos de cada vuelo.

## ✨ Funcionalidades

### 🔄 Carga de Datos en Tiempo Real

- **Vuelos Disponibles**: Carga automáticamente todos los vuelos con estado "disponible"
- **Asientos Dinámicos**: Los asientos se cargan desde la columna JSON `asientos` de la tabla `vuelo`
- **Estados Reales**: Muestra los estados reales: disponible, reservado, ocupado

### 🛫 Selector de Vuelos

- **Lista Completa**: Dropdown con todos los vuelos disponibles
- **Información Detallada**: Código, ruta, fecha, hora y precio
- **Selección Automática**: Selecciona el primer vuelo por defecto

### 🪑 Gestión de Asientos

- **Visualización Real**: 30 filas (5 premium + 25 económicas) con 6 columnas (A-F)
- **Estados Visuales**: Colores distintos para cada estado
- **Selección Interactiva**: Solo asientos disponibles son seleccionables
- **Confirmación**: Reserva el asiento en la base de datos

## 🛠️ Implementación Técnica

### Backend Endpoints Utilizados

```
GET /api/vuelos                    # Obtener todos los vuelos
GET /api/vuelos/{id}/asientos      # Obtener asientos de un vuelo específico
PUT /api/vuelos/{id}/asientos      # Actualizar estado de un asiento
```

### Estructura de Datos

#### Vuelo

```typescript
interface Flight {
  idvuelo: number; // ID numérico del vuelo (clave primaria)
  codigovuelo: string;
  origen: string;
  destino: string;
  fechasalida: string;
  horasalida: string;
  fechallegada: string;
  horallegada: string;
  costo: number;
  tipo: string;
  estado: string;
}
```

#### Asiento

```typescript
interface SeatData {
  nombre: string; // Ej: "A1", "B15", "F30"
  estado: "disponible" | "reservado" | "ocupado" | "selected";
  row: number; // 1-30
  column: string; // A-F
  type: "economy" | "premium";
}
```

## 🚀 Cómo Usar

### Para Usuarios

1. **Abrir la página**: Navegar a `/seleccion-asiento`
2. **Seleccionar vuelo**: Usar el dropdown para elegir un vuelo
3. **Ver asientos**: Los asientos se cargan automáticamente
4. **Seleccionar asiento**: Hacer clic en un asiento disponible (verde)
5. **Confirmar**: Presionar "Confirmar Selección" para reservar

### Para Desarrolladores

#### Configuración del Entorno

```bash
# Asegurar que la variable de entorno esté configurada
echo "NEXT_PUBLIC_API_URL=http://localhost:4000/api" > Frontend/my-app/.env.local
```

#### Ejecutar Pruebas

```bash
# Probar endpoints desde la raíz del proyecto
node test_seats_endpoint.js

# O usar curl para pruebas rápidas
curl http://localhost:4000/api/vuelos/debug/all
```

## 📊 Estados de Asientos

| Estado       | Color       | Descripción                        | Interactivo |
| ------------ | ----------- | ---------------------------------- | ----------- |
| `disponible` | 🟢 Verde    | Libre para seleccionar             | ✅ Sí       |
| `reservado`  | 🟡 Amarillo | Reservado por otro usuario         | ❌ No       |
| `ocupado`    | 🔴 Rojo     | Ocupado (compra confirmada)        | ❌ No       |
| `selected`   | 🔵 Azul     | Seleccionado por el usuario actual | ✅ Sí       |

## 🔧 Mantenimiento

### Actualizar Estado de Asientos

Los asientos se actualizan automáticamente cuando:

- Se selecciona un vuelo diferente
- Se confirma una reserva
- Se recarga la página

### Estructura JSON en la Base de Datos

```json
[
  {"nombre": "A1", "estado": "disponible"},
  {"nombre": "A2", "estado": "ocupado"},
  {"nombre": "B1", "estado": "reservado"},
  ...
]
```

## 🧪 Testing

### Probar Funcionalidad Completa

1. **Verificar Backend**: Asegurar que el servidor esté corriendo en puerto 4000
2. **Comprobar Vuelos**: Debe haber al menos un vuelo con estado "disponible"
3. **Validar Asientos**: Los asientos deben tener el formato JSON correcto

### Comandos de Prueba

```bash
# Verificar servidor
curl http://localhost:4000/api/test

# Listar vuelos disponibles
curl http://localhost:4000/api/vuelos

# Ver asientos del vuelo ID 6 (ejemplo de Cartagena-Pereira)
curl http://localhost:4000/api/vuelos/6/asientos

# Probar estructura de datos
node test_data_structure.js
```

### 🔍 Solución de Problemas Comunes

#### Error: "invalid input syntax for type integer: undefined"

- **Causa**: El frontend está enviando `undefined` en lugar del ID numérico del vuelo
- **Solución**: Verificar que el campo se llama `idvuelo` (no `id`) y es de tipo `number`

#### Error: "Each child in a list should have a unique key prop"

- **Causa**: Elementos de React en listas sin prop `key`
- **Solución**: Todas las props `key` han sido agregadas correctamente

#### No se cargan los vuelos

- **Causa**: Backend no está corriendo o no hay vuelos disponibles
- **Solución**: Verificar que hay vuelos con `estado = 'disponible'`

## 🎨 Interfaz de Usuario

### Características Visuales

- **Diseño de Avión**: Forma realista con nariz y cola
- **Secciones Diferenciadas**: Premium (amarillo) y Económica (azul)
- **Leyenda Interactiva**: Muestra contadores en tiempo real
- **Responsive**: Funciona en desktop y móvil

### Mejoras de UX

- **Estados de Carga**: Spinners mientras cargan datos
- **Manejo de Errores**: Mensajes claros si algo falla
- **Feedback Visual**: Confirmaciones y alertas apropiadas

## 🔄 Flujo Completo

1. **Carga Inicial** → Obtiene todos los vuelos disponibles
2. **Selección de Vuelo** → Carga asientos del vuelo seleccionado
3. **Visualización** → Muestra mapa de asientos con estados reales
4. **Interacción** → Usuario selecciona asiento disponible
5. **Confirmación** → Envía reserva al backend
6. **Actualización** → Recarga asientos con nuevo estado

## 📝 Notas Importantes

- **Tiempo Real**: Los datos siempre reflejan el estado actual de la base de datos
- **Sincronización**: Múltiples usuarios verán los mismos estados actualizados
- **Validación**: Solo asientos disponibles pueden ser seleccionados
- **Persistencia**: Las reservas se guardan inmediatamente en la BD

Este sistema proporciona una experiencia realista de selección de asientos, similar a las aerolíneas comerciales, con datos reales y actualizaciones en tiempo real.
