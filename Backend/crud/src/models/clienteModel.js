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
  const result = await pool.query("SELECT * FROM Cliente WHERE idCliente = $1", [id]);
  return result.rows[0];
};

// Actualizar cliente
export const updateCliente = async (id, cliente) => {
  const {
    cedula,
    usuario,
    nombre,
    apellido,
    correo,
    fechaNacimiento,
    genero,
    direccionFacturacion,
    pais,
    estado,
    ciudad,
    imagen,
  } = cliente;

  const result = await pool.query(
    `UPDATE Cliente
     SET cedula=$1, usuario=$2, nombre=$3, apellido=$4, correo=$5, fechaNacimiento=$6, genero=$7,
         direccionFacturacion=$8, pais=$9, estado=$10, ciudad=$11, imagen=$12
     WHERE idCliente=$13 RETURNING *`,
    [
      cedula,
      usuario,
      nombre,
      apellido,
      correo,
      fechaNacimiento,
      genero,
      direccionFacturacion,
      pais,
      estado,
      ciudad,
      imagen,
      id,
    ]
  );

  return result.rows[0];
};

// Eliminar cliente
export const deleteCliente = async (id) => {
  const result = await pool.query("DELETE FROM Cliente WHERE idCliente=$1 RETURNING *", [id]);
  return result.rows[0];
};
