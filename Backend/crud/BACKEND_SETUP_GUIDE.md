# Guía de Configuración del Sistema de Reservas y Compras

## 📋 Requisitos Previos

- Node.js v16 o superior
- PostgreSQL 12 o superior
- npm o yarn

## 🚀 Instalación

### 1. Instalar Dependencias

```bash
cd Backend/crud
npm install node-cron nodemailer
```

### 2. Configurar Variables de Entorno

Agrega estas variables a tu archivo `.env`:

```env
# Configuración de Email
EMAIL_USER=tu-email@gmail.com
EMAIL_PASSWORD=tu-password-de-aplicacion

# O si usas otro servicio SMTP
SMTP_HOST=smtp.tuservicio.com
SMTP_PORT=587
SMTP_USER=tu-usuario
SMTP_PASS=tu-password
```

**Nota para Gmail:**

- Necesitas crear una "Contraseña de aplicación" en tu cuenta de Google
- Ve a: https://myaccount.google.com/apppasswords
- Genera una contraseña específica para esta aplicación

### 3. Crear las Tablas en la Base de Datos

Ejecuta el script SQL en tu base de datos PostgreSQL:

```bash
psql -U tu_usuario -d tu_base_de_datos -f Backend/crud/create_booking_tables.sql
```

O desde pgAdmin/DBeaver, ejecuta el contenido del archivo `create_booking_tables.sql`.

### 4. Verificar la Estructura

El script creará automáticamente:

✅ Tabla `viajeros_compra` - Para almacenar información de viajeros en compras
✅ Tabla `viajeros_reserva` - Para almacenar información de viajeros en reservas  
✅ Tabla `asientos` - Para gestionar asientos de cada vuelo
✅ Tabla `recordatorios_enviados` - Para tracking de emails enviados
✅ Funciones de PostgreSQL para generar asientos y expirar reservas
✅ Triggers para generar códigos automáticos
✅ Índices para optimizar consultas
✅ Vistas para consultas rápidas

### 5. Generar Asientos para Vuelos Existentes

Los asientos se generan automáticamente cuando ejecutas el script SQL. Si necesitas generar asientos manualmente para un vuelo específico:

```sql
-- Generar 120 asientos económicos y 20 de primera clase para un vuelo
SELECT generar_asientos_vuelo(
  123,  -- ID del vuelo
  120,  -- Cantidad de asientos económicos
  20    -- Cantidad de asientos primera clase
);
```

## 🔧 Configuración del Backend

### Estructura de Archivos Creados

```
Backend/crud/src/
├── controllers/
│   ├── comprasController.js      ✅ Controlador de compras
│   └── reservasController.js     ✅ Controlador de reservas
├── routes/
│   ├── compras.js                ✅ Rutas de compras
│   └── reservas.js               ✅ Rutas de reservas
└── utils/
    └── cronJobs.js               ✅ Tareas programadas
```

### Endpoints Disponibles

#### **Compras**

1. **Crear Compra**

   - `POST /api/compras`
   - Body: `{ idcliente, idvuelo, totalpagado, metodopago, viajeros[], clase }`

2. **Obtener Compras de un Cliente**

   - `GET /api/compras/cliente/:idcliente`

3. **Cancelar Compra**
   - `PUT /api/compras/:idcompra/cancelar`

#### **Reservas**

1. **Crear Reserva**

   - `POST /api/booking/reservas`
   - Body: `{ idcliente, idvuelo, viajeros[], clase }`

2. **Obtener Reservas de un Cliente**

   - `GET /api/booking/reservas/cliente/:idcliente`

3. **Cancelar Reserva**

   - `PUT /api/booking/reservas/:idreserva/cancelar`

4. **Confirmar Reserva (Convertir a Compra)**
   - `POST /api/booking/reservas/:idreserva/confirmar`
   - Body: `{ metodopago }`

## ⏰ Tareas Programadas (Cron Jobs)

El sistema ejecuta automáticamente dos tareas:

### 1. Expirar Reservas Vencidas

- **Frecuencia:** Cada 5 minutos
- **Función:**
  - Marca reservas como "expiradas" después de 24 horas
  - Libera los asientos bloqueados
  - Devuelve asientos disponibles al vuelo
  - Envía emails de notificación

### 2. Recordatorios de Reservas

- **Frecuencia:** Cada 30 minutos
- **Función:**
  - Busca reservas que expiran en las próximas 2 horas
  - Envía recordatorios para completar el pago
  - Registra emails enviados para evitar duplicados

## 📧 Configuración de Emails

### Tipos de Emails Enviados

1. **Confirmación de Compra** - Al completar una compra
2. **Confirmación de Reserva** - Al crear una reserva
3. **Recordatorio de Expiración** - 2 horas antes de expirar
4. **Notificación de Expiración** - Cuando la reserva expira
5. **Confirmación de Cancelación** - Al cancelar compra/reserva
6. **Confirmación de Pago** - Al confirmar una reserva

### Personalizar Templates

Los templates de email están en los controladores. Para personalizarlos, edita:

- `comprasController.js` - función `enviarEmailConfirmacion()`
- `reservasController.js` - función `crearReserva()` y `confirmarReserva()`
- `cronJobs.js` - funciones de emails de expiración

## 🧪 Probar el Sistema

### 1. Iniciar el Servidor

```bash
cd Backend/crud
npm run dev
```

Deberías ver:

```
✅ Tareas programadas inicializadas correctamente
   - Expiración de reservas: cada 5 minutos
   - Recordatorios: cada 30 minutos
🚀 Servidor HTTP corriendo en http://localhost:4000/api
```

### 2. Probar Crear una Compra

```bash
curl -X POST http://localhost:4000/api/compras \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN" \
  -d '{
    "idcliente": 1,
    "idvuelo": 123,
    "totalpagado": 450000,
    "metodopago": 1,
    "clase": "economica",
    "viajeros": [
      {
        "documento": "1234567890",
        "nombres": "Juan",
        "apellidos": "Pérez",
        "fechaNacimiento": "1990-05-15",
        "genero": "M",
        "telefono": "3001234567",
        "correo": "juan@example.com",
        "nombreContacto": "María Pérez",
        "telefonoContacto": "3009876543"
      }
    ]
  }'
```

### 3. Verificar en la Base de Datos

```sql
-- Ver compras recientes
SELECT * FROM vista_compras_completas ORDER BY fechacompra DESC LIMIT 5;

-- Ver reservas activas
SELECT * FROM vista_reservas_completas WHERE estado = 'pendiente';

-- Ver asientos ocupados
SELECT * FROM asientos WHERE estado = 'ocupado' LIMIT 10;

-- Ver viajeros de una compra
SELECT * FROM viajeros_compra WHERE idcompra = 1;
```

## 🔍 Troubleshooting

### Problema: Los emails no se envían

**Solución:**

1. Verifica las credenciales en `.env`
2. Para Gmail, usa contraseña de aplicación, no tu contraseña normal
3. Revisa los logs del servidor para errores de SMTP
4. Prueba con un servicio SMTP de desarrollo como Mailtrap

### Problema: Las reservas no expiran

**Solución:**

1. Verifica que el cron job esté iniciado (logs en consola)
2. Revisa que la función `expirarReservasVencidas()` se ejecute correctamente
3. Verifica la zona horaria de tu base de datos

### Problema: Error "saldo insuficiente"

**Solución:**

1. Verifica que la tarjeta tenga saldo suficiente en la tabla `metodopago`
2. El campo `saldo` debe ser tipo DECIMAL o NUMERIC con al menos 2 decimales

### Problema: Error "asientos no disponibles"

**Solución:**

1. Ejecuta el script SQL para generar asientos
2. Verifica que el vuelo tenga `asientosdisponibles > 0`
3. Revisa que los asientos no estén bloqueados por reservas activas

## 📊 Monitoreo

### Ver estadísticas del sistema:

```sql
-- Compras por día
SELECT DATE(fechacompra) as fecha, COUNT(*) as total_compras, SUM(totalpagado) as ingresos
FROM compra
WHERE estado = 'confirmada'
GROUP BY DATE(fechacompra)
ORDER BY fecha DESC;

-- Reservas pendientes
SELECT COUNT(*) as reservas_pendientes,
       COUNT(*) FILTER (WHERE fechaexpiracion < NOW() + INTERVAL '2 hours') as proximas_a_expirar
FROM reserva
WHERE estado = 'pendiente';

-- Ocupación de vuelos
SELECT
  v.idvuelo,
  v.origen,
  v.destino,
  v.asientosdisponibles,
  COUNT(a.idasiento) FILTER (WHERE a.estado = 'ocupado') as asientos_vendidos,
  COUNT(a.idasiento) FILTER (WHERE a.estado = 'reservado') as asientos_reservados,
  COUNT(a.idasiento) FILTER (WHERE a.estado = 'disponible') as asientos_libres
FROM vuelo v
LEFT JOIN asientos a ON v.idvuelo = a.idvuelo
GROUP BY v.idvuelo, v.origen, v.destino, v.asientosdisponibles;
```

## 🎯 Próximos Pasos

1. ✅ Probar el flujo completo de compra
2. ✅ Probar el flujo completo de reserva
3. ✅ Verificar que los emails lleguen correctamente
4. ✅ Probar la cancelación de compras
5. ✅ Probar la confirmación de reservas
6. ✅ Verificar que las reservas expiren automáticamente

## 📞 Soporte

Si encuentras algún problema, revisa:

1. Los logs del servidor
2. Los logs de PostgreSQL
3. La consola del navegador (para errores del frontend)
4. Las tablas de la base de datos

¡Feliz coding! 🚀
