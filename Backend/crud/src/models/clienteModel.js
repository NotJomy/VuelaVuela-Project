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
    contraseña,
    fechaNacimiento,
    genero,
    direccionFacturacion,
    telefono,
    pais,
    ciudad,
    codigoPostal,
    imagen,
  } = cliente;

  // Log de cada campo destructurado
  console.log("🔍 Campos destructurados:");
  console.log("  cedula:", cedula);
  console.log("  usuario:", usuario);
  console.log("  nombre:", nombre);
  console.log("  apellido:", apellido);
  console.log("  correo:", correo);
  console.log("  contraseña:", contraseña, "(tipo:", typeof contraseña, ")");
  console.log("  fechaNacimiento:", fechaNacimiento);
  console.log("  genero:", genero);

  // Array de parámetros que se enviará a la DB
  const parametros = [
    cedula,
    usuario,
    nombre,
    apellido,
    correo,
    contraseña,
    fechaNacimiento,
    genero,
    direccionFacturacion,
    telefono,
    pais,
    ciudad,
    codigoPostal,
    imagen,
  ];

  console.log("📋 Array de parámetros para la query:");
  parametros.forEach((param, index) => {
    console.log(`  $${index + 1}: "${param}" (${typeof param})`);
  });

  const query = `INSERT INTO Cliente (
    cedula, usuario, nombre, apellido, correo, contraseña, fechaNacimiento, genero,
    direccionFacturacion, telefono, pais, ciudad, codigoPostal, imagen
  ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`;

  console.log("🗃️ Query SQL:", query);
  console.log("🚀 Ejecutando query...");

  const result = await pool.query(query, parametros);

  console.log("✅ Cliente creado exitosamente:", result.rows[0]);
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
    telefono,
    pais,
    ciudad,
    codigoPostal,
    imagen,
  } = cliente;

  const result = await pool.query(
    `UPDATE Cliente
     SET cedula=$1, usuario=$2, nombre=$3, apellido=$4, correo=$5, fechaNacimiento=$6, genero=$7,
         direccionFacturacion=$8, telefono=$9, pais=$10, ciudad=$11, codigoPostal=$12, imagen=$13
     WHERE idCliente=$14 RETURNING *`,
    [
      cedula,
      usuario,
      nombre,
      apellido,
      correo,
      fechaNacimiento,
      genero,
      direccionFacturacion,
      telefono,
      pais,
      ciudad,
      codigoPostal,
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
