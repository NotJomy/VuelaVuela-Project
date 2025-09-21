# Sistema de Validación de Campos Únicos - VuelaVuela

## 🛡️ Problema Resuelto

**Antes**: Era posible registrar un cliente y un administrador con el mismo email, username o cédula.

**Ahora**: El sistema valida que email, username y cédula sean únicos entre **ambas tablas** (Cliente y Administrador).

## 🔧 Implementación Backend

### Modelo de Validación (`validationModel.js`)

```javascript
// Funciones implementadas:
-checkEmailExists(email) - // Busca email en ambas tablas
  checkUsernameExists(username) - // Busca username en ambas tablas
  checkCedulaExists(cedula) - // Busca cédula en ambas tablas
  validateUniqueFields(email, username, cedula); // Valida todo junto
```

### Controladores Actualizados

**Cliente Controller**: Valida antes de crear cliente
**Admin Controller**: Valida antes de crear administrador

```javascript
// Ejemplo de validación automática:
const validation = await ValidationModel.validateUniqueFields(
  req.body.correo,
  req.body.usuario,
  req.body.cedula
);

if (!validation.isValid) {
  return res.status(400).json({
    error: "Datos duplicados encontrados",
    details: validation.errors,
  });
}
```

## 🌐 Endpoints de Validación

### Verificar campos individuales:

```bash
GET /api/validation/email/juan@email.com
GET /api/validation/username/juan123
GET /api/validation/cedula/12345678
```

### Verificar múltiples campos:

```bash
POST /api/validation/validate-fields
{
  "email": "juan@email.com",
  "username": "juan123",
  "cedula": 12345678
}
```

## 📱 Uso en Frontend

### Validación en Tiempo Real

```typescript
// Verificar email mientras el usuario escribe
const checkEmail = async (email: string) => {
  try {
    const result = await apiService.checkEmailAvailability(email);
    if (!result.available) {
      setEmailError(result.message); // "Email ya registrado como cliente"
    }
  } catch (error) {
    setEmailError("Error al verificar email");
  }
};

// Validación completa antes de enviar formulario
const validateForm = async () => {
  const validation = await apiService.validateUniqueFields(
    formData.email,
    formData.username,
    formData.cedula
  );

  if (!validation.isValid) {
    // Mostrar errores específicos por campo
    validation.errors.forEach((error) => {
      console.log(`${error.field}: ${error.message}`);
    });
  }
};
```

### Integración con React Hook Form

```typescript
// Validación asíncrona personalizada
const validateEmail = async (email: string) => {
  try {
    const result = await apiService.checkEmailAvailability(email);
    return result.available || result.message;
  } catch (error) {
    return "Error al verificar email";
  }
};

// En el formulario
const form = useForm({
  resolver: zodResolver(schema),
  mode: "onBlur", // Validar al perder foco
});

<TextField
  {...form.register("email", {
    validate: validateEmail,
  })}
/>;
```

## 🔄 Flujo de Validación

### Durante Registro:

1. **Usuario ingresa datos** → Frontend valida formato
2. **Usuario pierde foco** → Frontend verifica disponibilidad
3. **Usuario envía formulario** → Backend valida todo nuevamente
4. **Si hay duplicados** → Backend rechaza con detalles específicos

### Respuestas del Sistema:

**✅ Campo disponible:**

```json
{
  "available": true,
  "message": "Email disponible"
}
```

**❌ Campo duplicado:**

```json
{
  "available": false,
  "message": "Email ya registrado como administrador",
  "details": { "table": "administrador" }
}
```

**❌ Múltiples errores:**

```json
{
  "isValid": false,
  "errors": [
    {
      "field": "email",
      "message": "El correo electrónico ya está registrado como cliente",
      "table": "cliente"
    },
    {
      "field": "username",
      "message": "El nombre de usuario ya está registrado como administrador",
      "table": "administrador"
    }
  ]
}
```

## 🎯 Casos de Uso Cubiertos

### ❌ **Antes (Problemático):**

- Cliente: juan@email.com, usuario: juan123
- Admin: juan@email.com, usuario: juan123
- ✅ Ambos se registran sin problemas → **PROBLEMA**

### ✅ **Ahora (Solucionado):**

- Cliente: juan@email.com, usuario: juan123 ✅ Se registra
- Admin: juan@email.com, usuario: admin123 ❌ Error: "Email ya registrado como cliente"
- Admin: maria@email.com, usuario: juan123 ❌ Error: "Username ya registrado como cliente"
- Admin: maria@email.com, usuario: admin123 ✅ Se registra

## 🚀 Beneficios

1. **Integridad de Datos**: No hay duplicados entre tablas
2. **Seguridad**: Previene suplantación de identidad
3. **UX Mejorada**: Validación en tiempo real
4. **Debugging**: Mensajes específicos sobre conflictos
5. **Escalabilidad**: Fácil de extender a más campos/tablas

## 🔧 Mantenimiento

### Para agregar nuevas validaciones:

1. Añadir función en `validationModel.js`
2. Crear endpoint en `validation_controller.js`
3. Agregar ruta en `validation_routes.js`
4. Implementar en frontend en `api.ts`

### Para nuevas tablas:

Modificar las funciones `check*Exists` para incluir la nueva tabla en las consultas.
