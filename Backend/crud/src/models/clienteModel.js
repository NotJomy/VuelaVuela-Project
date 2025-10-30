import pool from "../database.js";
import { executeQuery } from "../utils/dbUtils.js";

// Crear cliente
export const createCliente = async (cliente) => {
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

  const query = `INSERT INTO Cliente (
    cedula, usuario, nombre, apellido, correo, contrasena, fechaNacimiento, genero,
    direccionFacturacion, pais, estado, ciudad, imagen
  ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`;

  const result = await executeQuery(query, parametros, `createCliente(${usuario})`);
  return result.rows[0];
};

// Obtener cliente por usuario (para login)
export const getClienteByUsuario = async (usuario) => {
  const result = await executeQuery("SELECT * FROM Cliente WHERE usuario = $1", [usuario], `getClienteByUsuario(${usuario})`);
  return result.rows[0];
};

// Obtener todos los clientes
export const getAllClientes = async () => {
  const result = await executeQuery("SELECT * FROM Cliente", [], 'getAllClientes');
  return result.rows;
};

// Obtener cliente por ID
export const getClienteById = async (id) => {
  const result = await executeQuery("SELECT * FROM Cliente WHERE idCliente = $1", [id], `getClienteById(${id})`);
  return result.rows[0];
};

// Actualizar cliente (parcial - solo campos proporcionados)
export const updateCliente = async (id, cliente) => {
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
    }
  }

  if (fields.length === 0) {
    throw new Error("No hay campos para actualizar");
  }

  // Agregar el ID al final
  values.push(id);
  
  const query = `UPDATE Cliente SET ${fields.join(', ')} WHERE idCliente=$${paramIndex} RETURNING *`;
  const result = await pool.query(query, values);

  if (result.rows.length === 0) {
    return null;
  }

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

// =====================================================================================
// FUNCIONES DEL CARRITO DE COMPRAS
// =====================================================================================

// Obtener carrito del cliente
export const getClienteCarrito = async (idCliente) => {
  
  const result = await pool.query("SELECT carrito FROM Cliente WHERE idCliente = $1", [idCliente]);
  
  if (result.rows.length === 0) {
    return null;
  }
  
  const carrito = result.rows[0].carrito || [];
  return carrito;
};

// Actualizar carrito completo del cliente
export const updateClienteCarrito = async (idCliente, carrito) => {
  
  const result = await pool.query(
    "UPDATE Cliente SET carrito = $1 WHERE idCliente = $2 RETURNING carrito",
    [JSON.stringify(carrito), idCliente]
  );
  
  if (result.rows.length === 0) {
    return null;
  }
  
  return result.rows[0].carrito;
};

// Agregar vuelo al carrito
export const addVueloToCarrito = async (idCliente, vueloItem) => {
  
  // Obtener carrito actual
  const carritoActual = await getClienteCarrito(idCliente);
  if (carritoActual === null) {
    throw new Error("Cliente no encontrado");
  }
  
  // Verificar si el vuelo ya existe en el carrito
  const vueloExistente = carritoActual.find(item => item.idVuelo === vueloItem.idVuelo);
  
  let nuevoCarrito;
  if (vueloExistente) {
    // Actualizar pasajeros del vuelo existente
    nuevoCarrito = carritoActual.map(item => 
      item.idVuelo === vueloItem.idVuelo 
        ? { ...item, passengers: vueloItem.passengers }
        : item
    );
  } else {
    // Agregar nuevo vuelo al carrito
    nuevoCarrito = [...carritoActual, vueloItem];
  }
  
  return await updateClienteCarrito(idCliente, nuevoCarrito);
};

// Remover vuelo del carrito
export const removeVueloFromCarrito = async (idCliente, idVuelo) => {
  
  // Obtener carrito actual
  const carritoActual = await getClienteCarrito(idCliente);
  if (carritoActual === null) {
    throw new Error("Cliente no encontrado");
  }
  
  // Filtrar el vuelo del carrito
  const nuevoCarrito = carritoActual.filter(item => item.idVuelo !== idVuelo);
  
  return await updateClienteCarrito(idCliente, nuevoCarrito);
};

// Limpiar carrito completo
export const clearClienteCarrito = async (idCliente) => {
  
  return await updateClienteCarrito(idCliente, []);
};
