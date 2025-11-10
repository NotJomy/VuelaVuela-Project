# Sistema de Compra y Reserva - Guía de Pruebas

## ✅ Implementación Completada

Se ha implementado un sistema completo de compra y reserva de vuelos con las siguientes funcionalidades:

### Archivos Frontend Creados/Modificados:

1. **`src/types/booking.ts`** - Definiciones de tipos TypeScript
2. **`src/services/bookingService.ts`** - Servicio para manejar compras y reservas
3. **`app/cart/page.tsx`** - ✅ Actualizada con botones de Comprar/Reservar
4. **`app/checkout/page.tsx`** - ✅ Nueva página de checkout de 3 pasos
5. **`app/mis-viajes/page.tsx`** - ✅ Nueva página de historial
6. **`app/confirmar-reserva/page.tsx`** - ✅ Nueva página para confirmar reservas

## 🧪 Flujo de Pruebas

### Prueba 1: Compra Directa

1. **Buscar vuelos** en la página principal
2. **Agregar al carrito** uno o más vuelos
3. En el carrito, clic en **"Comprar Ahora"** (botón azul)
4. **Paso 1: Información de Viajeros**
   - Llenar datos de cada viajero
   - Usar botón "Auto-rellenar mis datos" para el primer viajero
   - Validar que no permite documentos duplicados
   - Clic en "Continuar"
5. **Paso 2: Clase y Pago**
   - Seleccionar clase (Económica/Primera Clase)
   - Seleccionar tarjeta de pago
   - Si no tiene tarjetas, clic en "Agregar tarjeta"
   - Validar que solo permite tarjetas con saldo suficiente
   - Clic en "Continuar"
6. **Paso 3: Confirmación**
   - Revisar resumen completo
   - Clic en "Confirmar Compra"
7. **Verificar**:
   - Notificación de éxito
   - Redirección a "Mis Viajes"
   - Carrito vacío
   - Compra aparece en el historial

### Prueba 2: Reserva

1. **Buscar y agregar vuelos** al carrito
2. Clic en **"Reservar (24h gratis)"** (botón verde)
3. **Paso 1**: Llenar información de viajeros
4. **Paso 2**: Seleccionar solo la clase (no pide pago)
5. **Paso 3**: Confirmar reserva
6. **Verificar**:
   - Reserva creada sin cargo
   - Aparece en pestaña "Reservas" de "Mis Viajes"
   - Muestra contador de 24 horas
   - Opciones: "Confirmar y pagar" o "Cancelar"

### Prueba 3: Confirmar Reserva

1. Ir a **"Mis Viajes"** → pestaña "Reservas"
2. Clic en **"Confirmar y pagar"** en una reserva activa
3. Seleccionar método de pago
4. Clic en "Confirmar y Pagar"
5. **Verificar**:
   - Reserva se convierte en compra
   - Aparece en pestaña "Compras"
   - Se descuenta el monto de la tarjeta

### Prueba 4: Cancelar Compra

1. Ir a **"Mis Viajes"** → pestaña "Compras"
2. Seleccionar una compra confirmada
3. Clic en **"Cancelar compra"**
4. Confirmar la cancelación
5. **Verificar**:
   - Estado cambia a "Cancelada"
   - Solo permite cancelar si faltan más de 1 hora para el vuelo
   - Se reembolsa el monto a la tarjeta (verificar en backend)

### Prueba 5: Cancelar Reserva

1. Ir a **"Mis Viajes"** → pestaña "Reservas"
2. Clic en **"Cancelar"** en una reserva activa
3. Confirmar la cancelación
4. **Verificar**:
   - Estado cambia a "Cancelada"
   - Permite cancelar dentro de las 24 horas

## 🔍 Validaciones a Verificar

### Validaciones de Frontend

- ✅ No permite más de 5 pasajeros por vuelo
- ✅ Todos los campos de viajero son obligatorios
- ✅ Valida formato de documento, teléfono (10 dígitos), email
- ✅ No permite documentos duplicados en el mismo vuelo
- ✅ Valida fecha de nacimiento (edad razonable)
- ✅ Para compra: requiere método de pago
- ✅ Para reserva: no requiere método de pago
- ✅ Muestra contador de tiempo restante en reservas
- ✅ Marca reservas como expiradas después de 24h

### Validaciones del Backend (A Implementar)

- ⚠️ Verificar disponibilidad de asientos antes de confirmar
- ⚠️ Validar que el cliente no esté duplicado en el mismo vuelo
- ⚠️ Validar saldo de tarjeta antes de procesar compra
- ⚠️ No permitir cancelar compra con menos de 1 hora al vuelo
- ⚠️ No permitir confirmar reservas expiradas
- ⚠️ Asignar asientos automáticamente según clase
- ⚠️ Reembolsar saldo al cancelar compra
- ⚠️ Liberar asientos al cancelar compra/reserva
- ⚠️ Enviar emails de confirmación/cancelación

## 📧 Emails a Implementar (Backend)

### 1. Confirmación de Compra

```
Para: Cada viajero
Asunto: Confirmación de vuelo - [Código CMP-XXXXX]

Contenido:
- Código de compra único
- Detalles del vuelo (origen, destino, fecha, hora)
- Información del pasajero
- Número de asiento asignado
- Clase (Económica/Primera)
- Instrucciones para check-in
- Código QR para check-in (opcional)
```

### 2. Confirmación de Reserva

```
Para: Cada viajero
Asunto: Reserva de vuelo - [Código RSV-XXXXX]

Contenido:
- Código de reserva único
- Tiempo de vigencia (24 horas)
- Fecha/hora de expiración
- Link para confirmar y pagar
- Detalles del vuelo
- Recordatorio de que la reserva es temporal
```

### 3. Expiración de Reserva (Automático)

```
Para: Cliente comprador
Asunto: Reserva expirada - [Código RSV-XXXXX]

Contenido:
- Notificación de que la reserva expiró
- Detalles del vuelo reservado
- Link para buscar nuevos vuelos
```

### 4. Cancelación de Compra

```
Para: Cada viajero
Asunto: Cancelación de vuelo - [Código CMP-XXXXX]

Contenido:
- Confirmación de cancelación
- Detalles del vuelo cancelado
- Monto a reembolsar
- Tiempo estimado de reembolso (ej: 5-7 días hábiles)
```

### 5. Cancelación de Reserva

```
Para: Cada viajero
Asunto: Cancelación de reserva - [Código RSV-XXXXX]

Contenido:
- Confirmación de cancelación
- Detalles del vuelo
- Agradecimiento
```

## 🗃️ Endpoints del Backend (Resumen)

```javascript
// ========== COMPRAS ==========

// Crear compra
POST /api/compras
Body: { idcliente, idvuelo, fechacompra, totalpagado, estado, metodopago, referenciapago, codigocompra, viajeros, clase }

// Obtener compras de un cliente
GET /api/compras/cliente/:idcliente

// Cancelar compra
PUT /api/compras/:idcompra/cancelar

// ========== RESERVAS ==========

// Crear reserva
POST /api/reservas
Body: { idcliente, idvuelo, fechareserva, vigencia, totalreserva, estado, codigoreserva, viajeros, clase }

// Obtener reservas de un cliente
GET /api/reservas/cliente/:idcliente

// Confirmar reserva (convertir a compra)
POST /api/reservas/:idreserva/confirmar
Body: { idmetodopago }

// Cancelar reserva
PUT /api/reservas/:idreserva/cancelar

// ========== VUELOS ==========

// Verificar disponibilidad
POST /api/vuelos/:idvuelo/disponibilidad
Body: { cantidad, clase }
```

## 🔧 Tareas del Backend

### 1. Crear Tablas de BD

```sql
-- Tabla intermedia para viajeros
CREATE TABLE viajeros_compra (
  idviajeroscompra SERIAL PRIMARY KEY,
  idcompra INT REFERENCES compra(idcompra),
  idreserva INT REFERENCES reserva(idreserva),
  documento VARCHAR(50) NOT NULL,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  fechanacimiento DATE NOT NULL,
  genero VARCHAR(20) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  correo VARCHAR(100) NOT NULL,
  nombrecontacto VARCHAR(100) NOT NULL,
  telefonocontacto VARCHAR(20) NOT NULL,
  numerosilla VARCHAR(10),
  clase VARCHAR(20) NOT NULL
);

-- Tabla de asientos (si no existe)
CREATE TABLE asientos (
  idasiento SERIAL PRIMARY KEY,
  idvuelo INT REFERENCES vuelo(idvuelo),
  numerosilla VARCHAR(10) NOT NULL,
  clase VARCHAR(20) NOT NULL,
  estado VARCHAR(20) DEFAULT 'disponible',
  idcompra INT REFERENCES compra(idcompra),
  idreserva INT REFERENCES reserva(idreserva),
  UNIQUE(idvuelo, numerosilla)
);
```

### 2. Implementar Lógica de Negocio

#### a) Crear Compra

```javascript
async function crearCompra(data) {
  const transaction = await db.beginTransaction();

  try {
    // 1. Verificar disponibilidad
    const disponibilidad = await verificarDisponibilidad(
      data.idvuelo,
      data.viajeros.length,
      data.clase
    );

    if (!disponibilidad.available) {
      throw new Error("Asientos no disponibles");
    }

    // 2. Validar duplicados
    const duplicado = await verificarDuplicadoCliente(
      data.idvuelo,
      data.idcliente
    );

    if (duplicado) {
      throw new Error("El cliente ya tiene una compra/reserva en este vuelo");
    }

    // 3. Validar saldo de tarjeta
    const tarjeta = await obtenerTarjeta(data.metodopago);
    if (tarjeta.saldo < data.totalpagado) {
      throw new Error("Saldo insuficiente");
    }

    // 4. Descontar saldo
    await actualizarSaldoTarjeta(data.metodopago, -data.totalpagado);

    // 5. Asignar asientos
    const asientos = await asignarAsientos(
      data.idvuelo,
      data.viajeros.length,
      data.clase
    );

    // 6. Guardar compra
    const compra = await db.query(
      `
      INSERT INTO compra (idcliente, idvuelo, fechacompra, totalpagado, estado, metodopago, referenciapago, codigocompra)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `,
      [
        data.idcliente,
        data.idvuelo,
        data.fechacompra,
        data.totalpagado,
        data.estado,
        data.metodopago,
        data.referenciapago,
        data.codigocompra,
      ]
    );

    // 7. Guardar viajeros
    for (let i = 0; i < data.viajeros.length; i++) {
      const viajero = data.viajeros[i];
      await db.query(
        `
        INSERT INTO viajeros_compra (idcompra, documento, nombres, apellidos, fechanacimiento, genero, telefono, correo, nombrecontacto, telefonocontacto, numerosilla, clase)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      `,
        [
          compra.idcompra,
          viajero.documento,
          viajero.nombres,
          viajero.apellidos,
          viajero.fechaNacimiento,
          viajero.genero,
          viajero.telefono,
          viajero.correo,
          viajero.nombreContacto,
          viajero.telefonoContacto,
          asientos[i],
          data.clase,
        ]
      );
    }

    // 8. Reducir asientos disponibles
    await reducirAsientosDisponibles(data.idvuelo, data.viajeros.length);

    // 9. Enviar emails
    await enviarEmailsConfirmacion(compra, data.viajeros, asientos);

    await transaction.commit();
    return compra;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}
```

#### b) Crear Reserva

```javascript
async function crearReserva(data) {
  const transaction = await db.beginTransaction();

  try {
    // 1. Verificar disponibilidad
    // 2. Validar duplicados
    // 3. "Bloquear" asientos (marcar como reservados, no reducir disponibilidad real)
    // 4. Guardar reserva
    // 5. Guardar viajeros
    // 6. Programar expiración (24 horas)
    // 7. Enviar emails

    await transaction.commit();
    return reserva;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}
```

#### c) Cron Job para Expirar Reservas

```javascript
const cron = require("node-cron");

// Ejecutar cada hora
cron.schedule("0 * * * *", async () => {
  console.log("🔄 Expirando reservas vencidas...");

  try {
    // Buscar reservas expiradas
    const now = new Date();
    const reservasExpiradas = await db.query(
      `
      UPDATE reserva 
      SET estado = 'expirada' 
      WHERE estado = 'activa' 
      AND (fechareserva + (vigencia || ' hours')::INTERVAL) < $1
      RETURNING *
    `,
      [now]
    );

    // Liberar asientos
    for (const reserva of reservasExpiradas.rows) {
      await db.query(
        `
        UPDATE asientos 
        SET estado = 'disponible', idreserva = NULL 
        WHERE idreserva = $1
      `,
        [reserva.idreserva]
      );

      // Enviar email de notificación
      await enviarEmailExpiracion(reserva);
    }

    console.log(`✅ ${reservasExpiradas.rowCount} reservas expiradas`);
  } catch (error) {
    console.error("❌ Error expirando reservas:", error);
  }
});
```

### 3. Configurar Envío de Emails

```javascript
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransporter({
  service: "gmail", // o el servicio que uses
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

async function enviarEmailConfirmacion(compra, viajeros, asientos) {
  for (let i = 0; i < viajeros.length; i++) {
    const viajero = viajeros[i];
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: viajero.correo,
      subject: `Confirmación de vuelo - ${compra.codigocompra}`,
      html: `
        <h2>¡Tu vuelo está confirmado!</h2>
        <p><strong>Código de compra:</strong> ${compra.codigocompra}</p>
        <p><strong>Pasajero:</strong> ${viajero.nombres} ${viajero.apellidos}</p>
        <p><strong>Asiento:</strong> ${asientos[i]}</p>
        <p><strong>Clase:</strong> ${compra.clase}</p>
        <!-- Agregar más detalles del vuelo -->
      `,
    };

    await transporter.sendMail(mailOptions);
  }
}
```

## 🚀 Siguientes Pasos

1. ✅ **Frontend completado** - Listo para usar
2. ⏳ **Implementar endpoints del backend** siguiendo la documentación
3. ⏳ **Crear tablas de BD** para viajeros y asientos
4. ⏳ **Implementar lógica de asignación de asientos**
5. ⏳ **Configurar sistema de emails**
6. ⏳ **Configurar cron job** para expirar reservas
7. ⏳ **Pruebas end-to-end**
8. 🔮 **Fase 2**: Sistema de check-in
9. 🔮 **Fase 3**: Cambio/selección de asientos

## 📝 Notas Finales

- Todo el frontend está implementado y listo para conectar con el backend
- Los servicios están configurados para llamar a los endpoints correctos
- Se incluyen validaciones completas en el frontend
- El diseño es responsivo y funciona en móviles
- Los errores se muestran de manera clara al usuario
- Las notificaciones son temporales y desaparecen automáticamente

¡El sistema está listo para conectarse con el backend! 🎉
