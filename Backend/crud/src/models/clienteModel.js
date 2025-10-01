import pool from "../database.js";

// Crear cliente
export const createCliente = async (cliente) => {
  console.log("🏗️ === MODELO: createCliente iniciado ===");
  console.log("📦 Objeto cliente recibido en modelo:", cliente);
  
  const {
    cedula,
    usuario,
    nombre,
    apellido,
    correo,
    contrasena,
    fechaNacimiento,
    genero,
    direccionFacturacion,
    pais,
    estado,
    ciudad,
    imagen,
  } = cliente;

  // Log de cada campo destructurado
  console.log("🔍 Campos destructurados:");
  console.log("  cedula:", cedula);
  console.log("  usuario:", usuario);
  console.log("  nombre:", nombre);
  console.log("  apellido:", apellido);
  console.log("  correo:", correo);
  console.log("  contrasena:", contrasena, "(tipo:", typeof contrasena, ")");
  console.log("  fechaNacimiento:", fechaNacimiento);
  console.log("  genero:", genero);
  console.log("  direccionFacturacion:", direccionFacturacion);
  console.log("  pais:", pais);
  console.log("  estado:", estado);
  console.log("  ciudad:", ciudad);

  // Array de parámetros que se enviará a la DB
  const parametros = [
    cedula,
    usuario,
    nombre,
    apellido,
    correo,
    contrasena,
    fechaNacimiento,
    genero,
    direccionFacturacion,
    pais,
    estado,
    ciudad,
    imagen,
  ];

  console.log("📋 Array de parámetros para la query:");
  parametros.forEach((param, index) => {
    console.log(`  $${index + 1}: "${param}" (${typeof param})`);
  });

  const query = `INSERT INTO Cliente (
    cedula, usuario, nombre, apellido, correo, contrasena, fechaNacimiento, genero,
    direccionFacturacion, pais, estado, ciudad, imagen
  ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`;

  console.log("🗃️ Query SQL:", query);
  console.log("🚀 Ejecutando query...");

  const result = await pool.query(query, parametros);

  console.log("✅ Cliente creado exitosamente:", result.rows[0]);
  return result.rows[0];
};

// Obtener cliente por usuario (para login)
export const getClienteByUsuario = async (usuario) => {
  console.log("🔍 Buscando cliente por usuario:", usuario);
  const result = await pool.query("SELECT * FROM Cliente WHERE usuario = $1", [usuario]);
  console.log("📊 Resultado de búsqueda:", result.rows.length > 0 ? "Cliente encontrado" : "Cliente no encontrado");
  return result.rows[0];
};

// Obtener todos los clientes
export const getAllClientes = async () => {
  const result = await pool.query("SELECT * FROM Cliente");
  return result.rows;
};

// Obtener cliente por ID
export const getClienteById = async (id) => {
  console.log("🔍 === MODELO: getClienteById iniciado ===");
  console.log("🆔 Buscando cliente con ID:", id);
  
  const result = await pool.query("SELECT * FROM Cliente WHERE idCliente = $1", [id]);
  
  if (result.rows[0]) {
    console.log("✅ Cliente encontrado:");
    console.log("📋 Campos disponibles:", Object.keys(result.rows[0]));
    console.log("🏠 Dirección de facturación:", result.rows[0].direccionFacturacion || result.rows[0].direccionfacturacion);
    console.log("📦 Objeto completo:", result.rows[0]);
  } else {
    console.log("❌ Cliente no encontrado con ID:", id);
  }
  
  return result.rows[0];
};

// Actualizar cliente (parcial - solo campos proporcionados)
export const updateCliente = async (id, cliente) => {
  console.log("🔄 === MODELO: updateCliente iniciado ===");
  console.log("🆔 ID del cliente:", id);
  console.log("📦 Datos recibidos para actualizar:", cliente);

  // Construir dinámicamente la query solo con los campos proporcionados
  const fields = [];
  const values = [];
  let paramIndex = 1;

  // Mapeo de campos permitidos para actualización
  const allowedFields = {
    cedula: 'cedula',
    usuario: 'usuario', 
    nombre: 'nombre',
    apellido: 'apellido',
    correo: 'correo',
    fechaNacimiento: 'fechaNacimiento',
    genero: 'genero',
    direccionFacturacion: 'direccionFacturacion',
    pais: 'pais',
    estado: 'estado',
    ciudad: 'ciudad',
    imagen: 'imagen'
  };

  // Solo agregar campos que están presentes en el objeto cliente
  for (const [key, dbColumn] of Object.entries(allowedFields)) {
    if (cliente.hasOwnProperty(key) && cliente[key] !== undefined) {
      fields.push(`${dbColumn}=$${paramIndex}`);
      values.push(cliente[key]);
      paramIndex++;
      console.log(`✅ Campo ${key} será actualizado:`, cliente[key]);
    } else {
      console.log(`⚠️ Campo ${key} omitido (no proporcionado)`);
    }
  }

  if (fields.length === 0) {
    console.log("❌ No hay campos para actualizar");
    throw new Error("No hay campos para actualizar");
  }

  // Agregar el ID al final
  values.push(id);
  
  const query = `UPDATE Cliente SET ${fields.join(', ')} WHERE idCliente=$${paramIndex} RETURNING *`;
  
  console.log("🔍 Query construida:", query);
  console.log("🔍 Valores:", values);

  const result = await pool.query(query, values);

  if (result.rows.length === 0) {
    console.log("❌ Cliente no encontrado para actualizar");
    return null;
  }

  console.log("✅ Cliente actualizado exitosamente");
  return result.rows[0];
};

// Eliminar cliente
export const deleteCliente = async (id) => {
  const result = await pool.query("DELETE FROM Cliente WHERE idCliente=$1 RETURNING *", [id]);
  return result.rows[0];
};

// Actualizar solo la contraseña del cliente
export const updateClientePassword = async (id, hashedPassword) => {
  const result = await pool.query(
    "UPDATE Cliente SET contrasena=$1 WHERE idCliente=$2 RETURNING *",
    [hashedPassword, id]
  );
  return result.rows[0];
};
