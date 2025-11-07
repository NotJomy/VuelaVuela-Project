# 📅 Validación de Fecha de Salida - Máximo 2 Años

## ✅ Validación Implementada

Se ha implementado una validación que **limita la fecha de salida de los vuelos a un máximo de 2 años desde la fecha actual**.

### 🔧 Cambios Realizados

#### 1. **Validación en el DatePicker (UI)**
- **`minDate={dayjs()}`**: Previene seleccionar fechas pasadas
- **`maxDate={dayjs().add(2, 'year')}`**: Previene seleccionar fechas superiores a 2 años
- **Helper Text Dinámico**: Muestra las fechas exactas del rango permitido

#### 2. **Validación en el Submit (Backend)**
Validaciones adicionales en la función `handleSubmit`:
```typescript
// Validar fecha de salida dentro del rango permitido
const fechaSalida = dayjs(formData.fechaSalida);
const fechaActual = dayjs();
const fechaMaxima = fechaActual.add(2, 'year');

if (fechaSalida.isBefore(fechaActual, 'day')) {
  throw new Error('La fecha de salida no puede ser anterior a hoy.');
}

if (fechaSalida.isAfter(fechaMaxima, 'day')) {
  throw new Error('La fecha de salida no puede ser superior a 2 años desde la fecha actual.');
}
```

### 📊 Ejemplo de Funcionamiento

**Si hoy es:** `07/11/2025`

- **✅ Fecha mínima permitida:** `07/11/2025` (hoy)
- **✅ Fecha máxima permitida:** `07/11/2027` (2 años desde hoy)
- **❌ Fechas no permitidas:**
  - `06/11/2025` (ayer - fecha pasada)
  - `08/11/2027` (más de 2 años)

### 🎯 Experiencia de Usuario

1. **Calendario Limitado**: El DatePicker no permite seleccionar fechas fuera del rango
2. **Mensaje Informativo**: Helper text muestra: `"Fecha entre 07/11/2025 y 07/11/2027 (máximo 2 años)"`
3. **Validación al Enviar**: Si se intenta enviar con fecha inválida, muestra error específico
4. **Retroalimentación Clara**: Mensajes de error explican exactamente cuál es el problema

### 💡 Beneficios

- ✅ **Gestión Realista**: Evita vuelos programados muy lejos en el futuro
- ✅ **Planeación Adecuada**: Fomenta la programación de vuelos dentro de un marco temporal razonable
- ✅ **Prevención de Errores**: Evita fechas accidentales muy futuras
- ✅ **Experiencia Intuitiva**: Restricciones claras y visibles para el usuario

### 🔍 Validaciones Completas del Sistema

La página ahora valida:

1. **Fecha de Salida**:
   - ❌ No puede ser anterior a hoy
   - ❌ No puede ser superior a 2 años desde hoy
   - ✅ Debe estar en formato válido

2. **Ruta**:
   - ✅ Debe tener duración predeterminada configurada
   - ✅ Origen y destino deben ser diferentes

3. **Duración**:
   - ✅ Se establece automáticamente según la ruta
   - ✅ Debe ser mayor a 0 minutos

4. **Otros campos**:
   - ✅ Código de vuelo único automático
   - ✅ Precio dentro del rango permitido

---

**📍 Ubicación de la implementación:**
`/Frontend/my-app/app/panel-admin/create-flight/page.tsx`

**🔄 Actualización automática:**
Las fechas del helper text se actualizan automáticamente cada día, siempre mostrando el rango correcto desde la fecha actual.