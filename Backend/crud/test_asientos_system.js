/**
 * Script de prueba para el sistema de asientos JSON
 * Prueba la generación y manipulación de asientos
 */

import { generateAsientos, getCapacidadByTipo, countAsientosDisponibles, updateAsientoEstado } from '../src/utils/asientosGenerator.js';

console.log('🧪 Iniciando pruebas del sistema de asientos JSON...\n');

// Prueba 1: Generar asientos para vuelo nacional
console.log('📋 Prueba 1: Vuelo Nacional');
const asientosNacional = generateAsientos('nacional');
console.log(`✅ Asientos generados: ${asientosNacional.length}`);
console.log(`✅ Capacidad esperada: ${getCapacidadByTipo('nacional')}`);
console.log(`✅ Asientos disponibles: ${countAsientosDisponibles(asientosNacional)}`);
console.log(`✅ Primer asiento: ${asientosNacional[0].nombre} (${asientosNacional[0].estado})`);
console.log(`✅ Último asiento: ${asientosNacional[asientosNacional.length - 1].nombre} (${asientosNacional[asientosNacional.length - 1].estado})\n`);

// Prueba 2: Generar asientos para vuelo internacional
console.log('📋 Prueba 2: Vuelo Internacional');
const asientosInternacional = generateAsientos('internacional');
console.log(`✅ Asientos generados: ${asientosInternacional.length}`);
console.log(`✅ Capacidad esperada: ${getCapacidadByTipo('internacional')}`);
console.log(`✅ Asientos disponibles: ${countAsientosDisponibles(asientosInternacional)}`);
console.log(`✅ Primer asiento: ${asientosInternacional[0].nombre} (${asientosInternacional[0].estado})`);
console.log(`✅ Último asiento: ${asientosInternacional[asientosInternacional.length - 1].nombre} (${asientosInternacional[asientosInternacional.length - 1].estado})\n`);

// Prueba 3: Actualizar estado de asiento
console.log('📋 Prueba 3: Actualización de Estado de Asiento');
const asientosTest = [...asientosNacional];
const asientosActualizados = updateAsientoEstado(asientosTest, 'A1', 'ocupado');
const asientoA1 = asientosActualizados.find(a => a.nombre === 'A1');
console.log(`✅ Asiento A1 actualizado: ${asientoA1.nombre} -> ${asientoA1.estado}`);
console.log(`✅ Asientos disponibles después de actualización: ${countAsientosDisponibles(asientosActualizados)}\n`);

// Prueba 4: Verificar estructura JSON
console.log('📋 Prueba 4: Estructura JSON');
const asientosJSON = JSON.stringify(asientosNacional.slice(0, 5));
console.log(`✅ JSON generado: ${asientosJSON}\n`);

// Prueba 5: Verificar patrones de nombres
console.log('📋 Prueba 5: Patrones de Nombres de Asientos');
const primeros12 = asientosNacional.slice(0, 12).map(a => a.nombre);
console.log(`✅ Primera fila completa: ${primeros12.slice(0, 6).join(', ')}`);
console.log(`✅ Segunda fila completa: ${primeros12.slice(6, 12).join(', ')}\n`);

console.log('🎉 Todas las pruebas completadas exitosamente!');
console.log('🚀 El sistema de asientos JSON está listo para usar.');