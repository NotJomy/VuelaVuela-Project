import { pool } from "../config/database.js";

// Crear un nuevo cliente
export const createCliente = async (cliente) => {
  const { idUsuario, direccionFacturacion, telefono, pais, ciudad, codigoPostal, imagen } = cliente;

  const result = await pool.query(
    `INSERT INTO Cliente (idUsuario, direccionFacturacion, telefono, pais, ciudad, codigoPostal, imagen)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [idUsuario, direccionFacturacion, telefono, pais, ciudad, codigoPostal, imagen]
  );

  return result.rows[0];
};

// Obtener cliente por ID
export const getClienteById = async (id) => {
  const result = await pool.query("SELECT * FROM Cliente WHERE idUsuario = $1", [id]);
  return result.rows[0];
};

// Actualizar cliente (incluyendo imagen opcional)
export const updateCliente = async (id, cliente) => {
  const { direccionFacturacion, telefono, pais, ciudad, codigoPostal, imagen } = cliente;

  const result = await pool.query(
    `UPDATE Cliente 
     SET direccionFacturacion=$1, telefono=$2, pais=$3, ciudad=$4, codigoPostal=$5, imagen=$6
     WHERE idUsuario=$7 RETURNING *`,
    [direccionFacturacion, telefono, pais, ciudad, codigoPostal, imagen, id]
  );

  return result.rows[0];
};
