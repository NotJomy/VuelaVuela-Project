// Script de prueba para las funciones del carrito
// Sistema: VuelaVuela Project

import * as ClienteModel from "./src/models/clienteModel.js";
import * as VueloModel from "./src/models/vueloModel.js";

async function testCarritoFunctions() {
  console.log("🧪 === PRUEBAS DEL CARRITO ===");
  
  try {
    // 1. Obtener todos los clientes para usar uno de prueba
    console.log("\n1️⃣ Obteniendo clientes...");
    const clientes = await ClienteModel.getAllClientes();
    
    if (clientes.length === 0) {
      console.log("❌ No hay clientes en la base de datos para probar");
      return;
    }
    
    const clientePrueba = clientes[0];
    console.log(`👤 Usando cliente de prueba: ${clientePrueba.nombre} (ID: ${clientePrueba.idcliente})`);

    // 2. Obtener vuelos disponibles
    console.log("\n2️⃣ Obteniendo vuelos disponibles...");
    const vuelos = await VueloModel.getAllVuelos();
    console.log(`✈️ Vuelos disponibles: ${vuelos.length}`);
    
    if (vuelos.length === 0) {
      console.log("❌ No hay vuelos en la base de datos para probar");
      return;
    }

    // 3. Limpiar carrito antes de empezar
    console.log("\n3️⃣ Limpiando carrito...");
    await ClienteModel.clearClienteCarrito(clientePrueba.idcliente);
    console.log("✅ Carrito limpiado");

    // 4. Obtener carrito vacío
    console.log("\n4️⃣ Obteniendo carrito vacío...");
    const carritoVacio = await ClienteModel.getClienteCarrito(clientePrueba.idcliente);
    console.log("🛒 Carrito vacío:", carritoVacio);

    // 5. Agregar primer vuelo al carrito
    console.log("\n5️⃣ Agregando primer vuelo al carrito...");
    const vuelo1 = vuelos[0];
    const itemCarrito1 = {
      idVuelo: vuelo1.idvuelo,
      passengers: 2
    };
    
    await ClienteModel.addVueloToCarrito(clientePrueba.idcliente, itemCarrito1);
    console.log(`✅ Vuelo agregado: ${vuelo1.origen} → ${vuelo1.destino} (2 pasajeros)`);

    // 6. Agregar segundo vuelo (si existe)
    if (vuelos.length > 1) {
      console.log("\n6️⃣ Agregando segundo vuelo al carrito...");
      const vuelo2 = vuelos[1];
      const itemCarrito2 = {
        idVuelo: vuelo2.idvuelo,
        passengers: 1
      };
      
      await ClienteModel.addVueloToCarrito(clientePrueba.idcliente, itemCarrito2);
      console.log(`✅ Vuelo agregado: ${vuelo2.origen} → ${vuelo2.destino} (1 pasajero)`);
    }

    // 7. Obtener carrito con vuelos
    console.log("\n7️⃣ Obteniendo carrito con vuelos...");
    const carritoConVuelos = await ClienteModel.getClienteCarrito(clientePrueba.idcliente);
    console.log("🛒 Carrito con vuelos:", JSON.stringify(carritoConVuelos, null, 2));

    // 8. Actualizar número de pasajeros del primer vuelo
    console.log("\n8️⃣ Actualizando pasajeros del primer vuelo...");
    const itemActualizado = {
      idVuelo: vuelo1.idvuelo,
      passengers: 3
    };
    
    await ClienteModel.addVueloToCarrito(clientePrueba.idcliente, itemActualizado);
    console.log("✅ Pasajeros actualizados a 3");

    // 9. Verificar actualización
    console.log("\n9️⃣ Verificando actualización...");
    const carritoActualizado = await ClienteModel.getClienteCarrito(clientePrueba.idcliente);
    console.log("🛒 Carrito actualizado:", JSON.stringify(carritoActualizado, null, 2));

    // 10. Remover primer vuelo
    console.log("\n🔟 Removiendo primer vuelo...");
    await ClienteModel.removeVueloFromCarrito(clientePrueba.idcliente, vuelo1.idvuelo);
    console.log("✅ Primer vuelo removido");

    // 11. Verificar remoción
    console.log("\n1️⃣1️⃣ Verificando remoción...");
    const carritoSinPrimero = await ClienteModel.getClienteCarrito(clientePrueba.idcliente);
    console.log("🛒 Carrito sin primer vuelo:", JSON.stringify(carritoSinPrimero, null, 2));

    // 12. Limpiar carrito completo
    console.log("\n1️⃣2️⃣ Limpiando carrito completo...");
    await ClienteModel.clearClienteCarrito(clientePrueba.idcliente);
    const carritoFinal = await ClienteModel.getClienteCarrito(clientePrueba.idcliente);
    console.log("🛒 Carrito final (vacío):", carritoFinal);

    console.log("\n🎉 === TODAS LAS PRUEBAS COMPLETADAS EXITOSAMENTE ===");
    
  } catch (error) {
    console.error("❌ Error en las pruebas del carrito:", error);
  }
}

// Ejecutar las pruebas
testCarritoFunctions()
  .then(() => {
    console.log("\n✅ Script de pruebas terminado");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Error ejecutando script de pruebas:", error);
    process.exit(1);
  });