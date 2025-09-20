# Módulo de Recuperación de Contraseña - VuelaVuela

## 🚀 Configuración del Sistema

### 1. Configuración del Email (Backend)

Para que el sistema de recuperación funcione, necesitas configurar las credenciales de email en el archivo `.env`:

```env
# Email Configuration
EMAIL_USER=tu_email@gmail.com
EMAIL_PASSWORD=tu_contraseña_de_aplicacion
```

#### Configuración de Gmail:

1. Ve a tu cuenta de Google → Seguridad
2. Activa la verificación en 2 pasos
3. Ve a "Contraseñas de aplicación"
4. Genera una nueva contraseña de aplicación para "Correo"
5. Usa esa contraseña en `EMAIL_PASSWORD`

### 2. Inicialización de la Base de Datos

Antes del primer uso, ejecuta este endpoint para crear la tabla de códigos:

```bash
POST http://localhost:4000/api/recovery/initialize
```

### 3. Endpoints Disponibles

#### Paso 1: Solicitar código de recuperación

```bash
POST http://localhost:4000/api/recovery/forgot-password
Content-Type: application/json

{
  "email": "usuario@email.com"
}
```

#### Paso 2: Verificar código

```bash
POST http://localhost:4000/api/recovery/verify-code
Content-Type: application/json

{
  "email": "usuario@email.com",
  "code": "123456"
}
```

#### Paso 3: Cambiar contraseña

```bash
POST http://localhost:4000/api/recovery/reset-password
Content-Type: application/json

{
  "email": "usuario@email.com",
  "code": "123456",
  "newPassword": "nuevaContraseña123"
}
```

## 🎯 Características del Sistema

### Seguridad

- ✅ Códigos de 6 dígitos únicos y aleatorios
- ✅ Expiración automática en 15 minutos
- ✅ Códigos de un solo uso
- ✅ Limpieza automática de códigos expirados
- ✅ Encriptación de contraseñas con bcrypt
- ✅ No revela si un email existe en el sistema

### Funcionalidades

- ✅ Funciona para clientes y administradores
- ✅ Emails HTML con diseño responsive
- ✅ Interfaz de usuario en 3 pasos
- ✅ Validación en tiempo real
- ✅ Indicadores de progreso visuales
- ✅ Mensajes de error y éxito

### Base de Datos

La tabla `CodigosRecuperacion` se crea automáticamente con:

- `id`: Identificador único
- `email`: Email del usuario
- `codigo`: Código de 6 dígitos
- `tipo_usuario`: 'cliente' o 'administrador'
- `expires_at`: Fecha de expiración
- `usado`: Estado del código
- `created_at`: Fecha de creación
- `used_at`: Fecha de uso

## 🖥️ Uso en el Frontend

### Acceso a la página

La página de recuperación está disponible en:

```
/password/forgot-password
```

### Integración con login

Agregar un enlace en la página de login:

```tsx
<Button href="/password/forgot-password">¿Olvidaste tu contraseña?</Button>
```

## 📱 Flujo de Usuario

1. **Solicitud**: Usuario ingresa su email
2. **Email**: Sistema envía código de 6 dígitos
3. **Verificación**: Usuario ingresa el código recibido
4. **Cambio**: Usuario establece nueva contraseña
5. **Confirmación**: Sistema confirma el cambio y redirige al login

## 🔧 Mantenimiento

### Limpiar códigos expirados

```bash
DELETE http://localhost:4000/api/recovery/cleanup
```

### Logs del sistema

El sistema incluye logs detallados para debugging:

- 🔐: Procesos de seguridad
- 📧: Envío de emails
- 🔍: Verificaciones
- ✅: Operaciones exitosas
- ❌: Errores

## 🚨 Troubleshooting

### Email no se envía

1. Verifica las credenciales en `.env`
2. Asegúrate de usar contraseña de aplicación de Gmail
3. Revisa los logs del servidor

### Código no válido

- Los códigos expiran en 15 minutos
- Solo se pueden usar una vez
- Solicita un nuevo código si es necesario

### Error de base de datos

- Ejecuta el endpoint `/initialize` primero
- Verifica la conexión a PostgreSQL
