// Script de diagnóstico para el error del carrito
// Error: Internal Server Error en updateCart

import pool from "./src/database.js";

async function debugCarritoError() {
  console.log("🔍 === DIAGNÓSTICO DEL ERROR DEL CARRITO ===\n");
  
  try {
    // 1. Verificar conexión a la base de datos
    console.log("1️⃣ Probando conexión a la base de datos...");
    const testConnection = await pool.query('SELECT NOW()');
    console.log("✅ Conexión exitosa:", testConnection.rows[0].now);
    
    // 2. Verificar estructura de la tabla Cliente
    console.log("\n2️⃣ Verificando estructura de la tabla Cliente...");
    const tableStructure = await pool.query(`
      SELECT column_name, data_type, column_default, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'cliente' 
      ORDER BY ordinal_position
    `);
    
    console.log("📋 Estructura de la tabla Cliente:");
    tableStructure.rows.forEach(row => {
      if (row.column_name === 'carrito') {
        console.log(`  🛒 ${row.column_name}: ${row.data_type} (DEFAULT: ${row.column_default}, NULL: ${row.is_nullable})`);
      } else {
        console.log(`  📄 ${row.column_name}: ${row.data_type}`);
      }
    });
    
    // 3. Verificar si existe la columna carrito
    const carritoColumn = tableStructure.rows.find(row => row.column_name === 'carrito');
    if (!carritoColumn) {
      console.log("❌ PROBLEMA: La columna 'carrito' no existe en la tabla Cliente");
      console.log("💡 SOLUCIÓN: Ejecutar la migración add_carrito_column.sql");
      return;
    }
    
    console.log("✅ La columna carrito existe");
    
    // 4. Obtener un cliente de prueba
    console.log("\n3️⃣ Obteniendo cliente de prueba...");
    const clientesResult = await pool.query("SELECT idcliente, nombre, carrito FROM Cliente LIMIT 1");
    
    if (clientesResult.rows.length === 0) {
      console.log("❌ No hay clientes en la base de datos para probar");
      return;
    }
    
    const cliente = clientesResult.rows[0];
    console.log(`👤 Cliente de prueba: ${cliente.nombre} (ID: ${cliente.idcliente})`);
    console.log(`🛒 Carrito actual:`, cliente.carrito);
    
    // 5. Probar operación SELECT del carrito
    console.log("\n4️⃣ Probando SELECT del carrito...");
    const selectResult = await pool.query("SELECT carrito FROM Cliente WHERE idCliente = $1", [cliente.idcliente]);
    console.log("✅ SELECT exitoso:", selectResult.rows[0].carrito);
    
    // 6. Probar operación UPDATE del carrito (la que está fallando)
    console.log("\n5️⃣ Probando UPDATE del carrito...");
    const testCarrito = [
      { idVuelo: 1, passengers: 2 },
      { idVuelo: 2, passengers: 1 }
    ];
    
    try {
      const updateResult = await pool.query(
        "UPDATE Cliente SET carrito = $1 WHERE idCliente = $2 RETURNING carrito",
        [JSON.stringify(testCarrito), cliente.idcliente]
      );
      console.log("✅ UPDATE exitoso:", updateResult.rows[0].carrito);
    } catch (updateError) {
      console.log("❌ ERROR EN UPDATE:", updateError.message);
      console.log("📊 Detalles del error:", updateError);
      
      // Intentar con diferentes enfoques
      console.log("\n6️⃣ Probando UPDATE alternativo...");
      try {
        const altUpdateResult = await pool.query(
          "UPDATE Cliente SET carrito = $1::jsonb WHERE idCliente = $2 RETURNING carrito",
          [JSON.stringify(testCarrito), cliente.idcliente]
        );
        console.log("✅ UPDATE alternativo (jsonb) exitoso:", altUpdateResult.rows[0].carrito);
      } catch (altError) {
        console.log("❌ UPDATE alternativo también falló:", altError.message);
      }
    }
    
    // 7. Verificar versión de PostgreSQL
    console.log("\n7️⃣ Verificando versión de PostgreSQL...");
    const versionResult = await pool.query("SELECT version()");
    console.log("🐘 PostgreSQL:", versionResult.rows[0].version);
    
  } catch (error) {
    console.error("❌ Error durante el diagnóstico:", error);
  } finally {
    // Cerrar la conexión
    await pool.end();
  }
}

// Ejecutar el diagnóstico
debugCarritoError()
  .then(() => {
    console.log("\n🔍 Diagnóstico completado");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Error en el diagnóstico:", error);
    process.exit(1);
  });