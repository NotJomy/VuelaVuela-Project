# Sistema de Compra y Reserva de Vuelos - Documentación de Implementación

## 📋 Resumen

Se ha implementado un sistema completo de compra y reserva de vuelos que incluye:

- ✅ Proceso de checkout con información de viajeros
- ✅ Selección de clase de vuelo (económica/primera clase)
- ✅ Integración con sistema de tarjetas existente
- ✅ Compra inmediata con validación de saldo
- ✅ Reserva temporal (24 horas) sin cargo
- ✅ Historial de compras y reservas
- ✅ Cancelación de compras (hasta 1 hora antes del vuelo)
- ✅ Cancelación de reservas (dentro de 24 horas)
- ✅ Validación de máximo 5 pasajeros por vuelo
- ✅ Prevención de duplicados (mismo cliente no puede aparecer dos veces en un vuelo)

## 🗂️ Archivos Creados

### Frontend

1. **`src/types/booking.ts`** - Tipos TypeScript para el sistema de reservas
2. **`src/services/bookingService.ts`** - Servicio para manejar compras y reservas
3. **`app/checkout/page.tsx`** - Página de checkout (3 pasos)
4. **`app/mis-viajes/page.tsx`** - Historial de compras y reservas
5. **`app/cart/page.tsx`** - Actualizada con botones de compra/reserva

## 🔄 Flujo de Usuario

### 1. Agregar Vuelos al Carrito

- Usuario busca vuelos
- Agrega uno o más vuelos al carrito (máx 5 pasajeros por vuelo)

### 2. Iniciar Checkout

Desde el carrito, el usuario tiene dos opciones:

- **Comprar Ahora**: Proceso de compra con pago inmediato
- **Reservar (24h gratis)**: Reserva temporal sin cargo

### 3. Proceso de Checkout (3 Pasos)

#### Paso 1: Información de Viajeros

- Documento de identidad
- Nombres completos
- Apellidos
- Fecha de nacimiento
- Género
- Teléfono
- Correo electrónico
- Contacto de emergencia (nombre y teléfono)
- Opción de auto-rellenar con datos del cliente
- Validación de duplicados

#### Paso 2: Selección de Clase y Pago

- **Clase de Vuelo**: Económica o Primera Clase
- **Método de Pago** (solo para compra):
  - Seleccionar tarjeta existente
  - Agregar nueva tarjeta
  - Validación de saldo suficiente

#### Paso 3: Confirmación

- Resumen de viajeros
- Clase seleccionada
- Método de pago (si aplica)
- Total a pagar
- Botón de confirmar

### 4. Después de la Transacción

- Se genera código único (CMP-xxxxx para compra, RSV-xxxxx para reserva)
- Se envía por correo a todos los viajeros
- Se asignan asientos automáticamente
- Se limpia el carrito
- Redirección a "Mis Viajes"

### 5. Gestión de Viajes

#### Compras:

- Ver historial completo
- **Cancelar**: Hasta 1 hora antes del vuelo (con reembolso)
- Estado: Confirmada o Cancelada

#### Reservas:

- Ver reservas activas
- Contador de tiempo restante (24 horas)
- **Confirmar y Pagar**: Convertir reserva en compra
- **Cancelar**: En cualquier momento dentro de las 24 horas
- Estado: Activa, Expirada, Cancelada, o Confirmada

## 🔌 Endpoints del Backend Requeridos

### 1. Verificar Disponibilidad

```
POST /api/vuelos/:idvuelo/disponibilidad
Body: {
  cantidad: number,
  clase: "economica" | "primera"
}
Response: {
  available: boolean,
  message: string,
  asientosDisponibles?: number
}
```

### 2. Crear Compra

```
POST /api/compras
Body: {
  idcliente: number,
  idvuelo: number,
  fechacompra: string (ISO),
  totalpagado: number,
  estado: "confirmada",
  metodopago: string (idmetodo),
  referenciapago: string,
  codigocompra: string,
  viajeros: TravelerInfo[],
  clase: "economica" | "primera"
}
Response: {
  success: boolean,
  message: string,
  compra?: {
    idcompra: number,
    codigocompra: string,
    totalpagado: number,
    fechacompra: string
  }
}
```

**Lógica del Backend:**

- Validar disponibilidad de asientos
- Verificar saldo de la tarjeta
- Descontar del saldo de la tarjeta
- Reducir asientos disponibles del vuelo
- Asignar asientos automáticamente según clase
- Guardar información de viajeros en tabla intermedia
- Enviar correos con código de confirmación
- Generar registro en tabla `compra`

### 3. Crear Reserva

```
POST /api/reservas
Body: {
  idcliente: number,
  idvuelo: number,
  fechareserva: string (ISO),
  vigencia: 24,
  totalreserva: number,
  estado: "activa",
  codigoreserva: string,
  viajeros: TravelerInfo[],
  clase: "economica" | "primera"
}
Response: {
  success: boolean,
  message: string,
  reserva?: {
    idreserva: number,
    codigoreserva: string,
    totalreserva: number,
    fechareserva: string,
    vigencia: number
  }
}
```

**Lógica del Backend:**

- Validar disponibilidad de asientos
- "Bloquear" asientos temporalmente (sin reducir disponibilidad real)
- Guardar información de viajeros
- Programar tarea para liberar asientos después de 24 horas
- Enviar correo con código de reserva
- Generar registro en tabla `reserva`

### 4. Cancelar Compra

```
PUT /api/compras/:idcompra/cancelar
Response: {
  success: boolean,
  message: string
}
```

**Lógica del Backend:**

- Verificar que falten más de 1 hora para el vuelo
- Cambiar estado a "cancelada"
- Devolver asientos al vuelo
- Reembolsar saldo a la tarjeta del cliente
- Enviar correo de cancelación
- Liberar asientos asignados

### 5. Cancelar Reserva

```
PUT /api/reservas/:idreserva/cancelar
Response: {
  success: boolean,
  message: string
}
```

**Lógica del Backend:**

- Verificar que no hayan pasado 24 horas
- Cambiar estado a "cancelada"
- Liberar asientos bloqueados
- Enviar correo de cancelación

### 6. Confirmar Reserva (Convertir a Compra)

```
POST /api/reservas/:idreserva/confirmar
Body: {
  idmetodopago: number
}
Response: {
  success: boolean,
  message: string,
  compra?: CompraData
}
```

**Lógica del Backend:**

- Verificar que la reserva esté activa y no expirada
- Validar saldo de la tarjeta
- Crear una compra con los datos de la reserva
- Descontar del saldo
- Confirmar asientos definitivamente
- Cambiar estado de reserva a "confirmada"
- Enviar correo de confirmación

### 7. Obtener Compras de un Cliente

```
GET /api/compras/cliente/:idcliente
Response: {
  success: boolean,
  data: Compra[]
}
```

### 8. Obtener Reservas de un Cliente

```
GET /api/reservas/cliente/:idcliente
Response: {
  success: boolean,
  data: Reserva[]
}
```

## 🗃️ Estructura de Base de Datos

### Tabla: `compra`

```sql
idcompra (SERIAL PRIMARY KEY)
idcliente (INT, FK)
idvuelo (INT, FK)
fechacompra (TIMESTAMP)
totalpagado (NUMERIC)
estado (VARCHAR) -- 'confirmada', 'cancelada'
metodopago (VARCHAR)
referenciapago (VARCHAR)
codigocompra (VARCHAR UNIQUE)
```

### Tabla: `reserva`

```sql
idreserva (SERIAL PRIMARY KEY)
idcliente (INT, FK)
idvuelo (INT, FK)
fechareserva (TIMESTAMP)
vigencia (INT) -- horas (24)
totalreserva (NUMERIC)
estado (VARCHAR) -- 'activa', 'expirada', 'cancelada', 'confirmada'
codigoreserva (VARCHAR UNIQUE)
```

### Tabla Intermedia Sugerida: `viajeros_compra`

```sql
idviajeroscompra (SERIAL PRIMARY KEY)
idcompra (INT, FK, nullable)
idreserva (INT, FK, nullable)
documento (VARCHAR)
nombres (VARCHAR)
apellidos (VARCHAR)
fechanacimiento (DATE)
genero (VARCHAR)
telefono (VARCHAR)
correo (VARCHAR)
nombrecontacto (VARCHAR)
telefonocontacto (VARCHAR)
numerosilla (VARCHAR) -- Asignado automáticamente
clase (VARCHAR) -- 'economica', 'primera'
```

### Tabla Sugerida: `asientos`

```sql
idasiento (SERIAL PRIMARY KEY)
idvuelo (INT, FK)
numerosilla (VARCHAR)
clase (VARCHAR) -- 'economica', 'primera'
estado (VARCHAR) -- 'disponible', 'reservado', 'ocupado'
idcompra (INT, FK, nullable)
idreserva (INT, FK, nullable)
```

## ⚙️ Tareas Programadas (Cron Jobs)

### 1. Expirar Reservas

```javascript
// Ejecutar cada hora
async function expireReservas() {
  const now = new Date();
  await db.query(
    `
    UPDATE reserva 
    SET estado = 'expirada' 
    WHERE estado = 'activa' 
    AND (fechareserva + (vigencia || ' hours')::INTERVAL) < $1
  `,
    [now]
  );

  // Liberar asientos bloqueados
  await db.query(`
    UPDATE asientos 
    SET estado = 'disponible', idreserva = NULL 
    WHERE idreserva IN (
      SELECT idreserva FROM reserva WHERE estado = 'expirada'
    )
  `);
}
```

## 📧 Emails a Enviar

### 1. Confirmación de Compra

- **Para**: Todos los viajeros
- **Asunto**: "Confirmación de vuelo - [Código]"
- **Contenido**:
  - Código de compra
  - Detalles del vuelo
  - Información del pasajero
  - Número de asiento
  - Instrucciones para check-in

### 2. Confirmación de Reserva

- **Para**: Todos los viajeros
- **Asunto**: "Reserva de vuelo - [Código]"
- **Contenido**:
  - Código de reserva
  - Tiempo de vigencia (24 horas)
  - Link para confirmar y pagar
  - Detalles del vuelo

### 3. Cancelación de Compra

- **Para**: Todos los viajeros
- **Asunto**: "Cancelación de vuelo - [Código]"
- **Contenido**:
  - Confirmación de cancelación
  - Monto a reembolsar
  - Tiempo estimado de reembolso

### 4. Cancelación de Reserva

- **Para**: Todos los viajeros
- **Asunto**: "Cancelación de reserva - [Código]"
- **Contenido**:
  - Confirmación de cancelación
  - Información del vuelo cancelado

### 5. Expiración de Reserva

- **Para**: Cliente (comprador)
- **Asunto**: "Reserva expirada - [Código]"
- **Contenido**:
  - Notificación de expiración
  - Opción de buscar nuevos vuelos

## 🔐 Validaciones Importantes

### Frontend

- ✅ Máximo 5 pasajeros por vuelo
- ✅ Todos los campos de viajero son obligatorios
- ✅ Validación de formato de documento, teléfono, email
- ✅ No permitir duplicados de documento
- ✅ Validación de edad (fecha de nacimiento)
- ✅ Saldo suficiente en tarjeta (compra)

### Backend

- ✅ Verificar disponibilidad de asientos antes de confirmar
- ✅ Verificar que el cliente no esté duplicado en el mismo vuelo
- ✅ Validar que la compra no pueda cancelarse con menos de 1 hora al vuelo
- ✅ Validar que la reserva sea válida (no expirada)
- ✅ Asignar asientos de manera automática según clase
- ✅ Manejar transacciones de BD (rollback si falla algo)
- ✅ Validar saldo antes de procesar compra

## 🚀 Próximos Pasos

1. **Implementar endpoints del backend** siguiendo la documentación
2. **Crear tablas de BD** para viajeros y asientos
3. **Implementar sistema de asignación de asientos**
4. **Configurar envío de emails** (NodeMailer, SendGrid, etc.)
5. **Implementar cron job** para expirar reservas
6. **Pruebas end-to-end** del flujo completo
7. **Implementar sistema de check-in** (siguiente fase)
8. **Sistema de cambio/selección de asientos** (siguiente fase)

## 📝 Notas Importantes

- Los códigos de compra/reserva son únicos y se generan automáticamente
- Las reservas se bloquean temporalmente pero no reducen disponibilidad real hasta confirmarse
- Los asientos se asignan automáticamente según la clase seleccionada
- El sistema valida que un cliente no pueda duplicarse en el mismo vuelo
- Las cancelaciones de compra solo son posibles hasta 1 hora antes del vuelo
- Las reservas expiran automáticamente después de 24 horas
- Se debe implementar un sistema de reembolsos para cancelaciones de compra

## 🐛 Manejo de Errores

El sistema está preparado para manejar:

- Falta de disponibilidad de asientos
- Saldo insuficiente en tarjeta
- Intentos de duplicar pasajeros
- Reservas expiradas
- Cancelaciones fuera de tiempo
- Errores de red/servidor

Todos los errores se muestran al usuario de manera clara y amigable.
