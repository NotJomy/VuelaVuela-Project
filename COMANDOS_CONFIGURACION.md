# Comandos para Completar la Configuración

## 1. Instalar Dependencias del Backend

```powershell
cd "Backend\crud"
npm install node-cron nodemailer
```

## 2. Configurar Variables de Entorno

Edita el archivo `.env` en `Backend/crud/.env` y agrega:

```env
# Configuración de Email (Gmail)
EMAIL_USER=tu-email@gmail.com
EMAIL_PASSWORD=tu-password-de-aplicacion

# IMPORTANTE: Para Gmail, debes generar una "Contraseña de Aplicación":
# 1. Ve a https://myaccount.google.com/apppasswords
# 2. Genera una contraseña para "Otra aplicación"
# 3. Usa esa contraseña en EMAIL_PASSWORD
```

**Alternativa con otro servicio SMTP:**

```env
SMTP_HOST=smtp.tuservicio.com
SMTP_PORT=587
SMTP_USER=tu-usuario
SMTP_PASS=tu-password
```

## 3. Ejecutar el Script SQL

### Opción A: Desde PowerShell (si tienes psql instalado)

```powershell
psql -U tu_usuario -d tu_base_de_datos -f "Backend\crud\create_booking_tables.sql"
```

### Opción B: Desde pgAdmin

1. Abre pgAdmin
2. Conecta a tu base de datos
3. Click derecho en tu base de datos → Query Tool
4. Abre el archivo `Backend\crud\create_booking_tables.sql`
5. Ejecuta el script (F5 o botón Execute)

### Opción C: Desde DBeaver

1. Abre DBeaver
2. Conecta a tu base de datos
3. Click derecho en tu base de datos → SQL Editor → Open SQL Script
4. Selecciona el archivo `Backend\crud\create_booking_tables.sql`
5. Ejecuta el script (Ctrl+Enter o botón Execute)

## 4. Verificar que las Tablas se Crearon

Ejecuta esta consulta en tu base de datos:

```sql
-- Verificar tablas creadas
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('viajeros_compra', 'viajeros_reserva', 'asientos', 'recordatorios_enviados')
ORDER BY tablename;

-- Deberías ver 4 filas
```

## 5. Verificar que los Asientos se Generaron

```sql
-- Contar asientos por vuelo
SELECT
  v.idvuelo,
  v.origen || ' → ' || v.destino as ruta,
  COUNT(a.idasiento) as total_asientos,
  COUNT(a.idasiento) FILTER (WHERE a.clase = 'economica') as economica,
  COUNT(a.idasiento) FILTER (WHERE a.clase = 'primera') as primera
FROM vuelo v
LEFT JOIN asientos a ON v.idvuelo = a.idvuelo
GROUP BY v.idvuelo, v.origen, v.destino
ORDER BY v.idvuelo
LIMIT 10;

-- Cada vuelo debería tener 120 asientos económicos y 20 de primera clase
```

## 6. Reiniciar el Backend

```powershell
cd "Backend\crud"
npm run dev
```

### Verificar que todo inició correctamente:

Deberías ver en la consola:

```
✅ Tareas programadas inicializadas correctamente
   - Expiración de reservas: cada 5 minutos
   - Recordatorios: cada 30 minutos
▶️ Ejecutando tareas iniciales...
🔄 [CRON] Ejecutando verificación de reservas expiradas...
✅ [CRON] No hay reservas expiradas
📧 [CRON] Verificando reservas próximas a expirar...
✅ [CRON] No hay reservas próximas a expirar
🚀 Servidor HTTP corriendo en http://localhost:4000/api
```

## 7. Probar que los Endpoints Funcionan

### Prueba rápida con curl (PowerShell):

```powershell
# Probar endpoint de test
curl http://localhost:4000/api/test

# Deberías ver: {"message":"Servidor funcionando correctamente","timestamp":"..."}
```

## 8. Reiniciar el Frontend (si está corriendo)

```powershell
cd "Frontend\my-app"
npm run dev
```

## 9. Probar el Sistema Completo

1. **Abre el navegador:** http://localhost:3000
2. **Inicia sesión** con tu usuario
3. **Busca un vuelo:**
   - Ve a "Buscar Vuelos"
   - Ingresa origen, destino y fecha
   - Click en "Buscar"
4. **Agregar al carrito:**
   - Click en "Agregar al carrito"
   - Selecciona número de pasajeros (1-5)
5. **Hacer una compra:**
   - Ve al carrito
   - Click en "Comprar Ahora"
   - Llena los datos de los viajeros
   - Selecciona método de pago y clase
   - Confirma la compra
   - **Verifica tu email** para ver el mensaje de confirmación
6. **Hacer una reserva:**
   - Repite pasos 3-4
   - Click en "Reservar (24h)"
   - Llena los datos
   - Confirma la reserva
   - **Verifica tu email** con el enlace de pago
7. **Ver mis viajes:**
   - Ve a "Mis Viajes"
   - Deberías ver tu compra y tu reserva
   - Prueba cancelar la reserva
8. **Confirmar una reserva:**
   - En "Mis Viajes", click en "Pagar Ahora" en una reserva
   - Selecciona método de pago
   - Confirma el pago
   - **Verifica tu email** de confirmación

## 10. Verificar Cron Jobs

Espera 5-10 minutos y revisa los logs del backend. Deberías ver:

```
⏰ [CRON] Iniciando tarea: Expirar reservas vencidas
🔄 [CRON] Ejecutando verificación de reservas expiradas...
✅ [CRON] No hay reservas expiradas

⏰ [CRON] Iniciando tarea: Enviar recordatorios
📧 [CRON] Verificando reservas próximas a expirar...
✅ [CRON] No hay reservas próximas a expirar
```

## 🎯 Checklist Final

- [ ] Node modules instalados (node-cron, nodemailer)
- [ ] Variables de entorno configuradas (.env)
- [ ] Script SQL ejecutado exitosamente
- [ ] Tablas verificadas en la base de datos
- [ ] Asientos generados para todos los vuelos
- [ ] Backend reiniciado y funcionando
- [ ] Frontend funcionando
- [ ] Endpoint de test responde correctamente
- [ ] Compra de prueba exitosa
- [ ] Email de confirmación recibido
- [ ] Reserva de prueba exitosa
- [ ] Email de reserva recibido
- [ ] Cron jobs ejecutándose cada 5/30 minutos

## 🆘 Si Algo Sale Mal

### Error: "Cannot find module 'node-cron'"

```powershell
npm install node-cron nodemailer --save
```

### Error: "Authentication failed" (emails)

- Verifica que estés usando una contraseña de aplicación de Gmail, no tu contraseña normal
- O cambia a otro servicio SMTP

### Error: "Table already exists"

- Está bien, significa que ya ejecutaste el script antes
- El script usa `IF NOT EXISTS` para evitar errores

### Error: "No hay asientos disponibles"

```sql
-- Generar asientos manualmente para un vuelo
SELECT generar_asientos_vuelo(
  123,  -- Reemplaza con el ID de tu vuelo
  120,  -- Asientos económicos
  20    -- Asientos primera clase
);
```

### Los cron jobs no se ejecutan

- Verifica que el servidor se haya iniciado correctamente
- Busca en los logs el mensaje "Tareas programadas inicializadas"
- Si no aparece, revisa el archivo `src/index.js`

## 📞 Contacto

Si tienes problemas, revisa:

1. Los logs del backend (terminal donde corre npm run dev)
2. La consola del navegador (F12)
3. Los logs de PostgreSQL
4. El archivo `BACKEND_SETUP_GUIDE.md` para más detalles

¡Éxito con tu proyecto! 🚀✈️
