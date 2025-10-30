import pool from "../database.js";
import { executeQuery } from "../utils/dbUtils.js";

// Crear una nueva reserva
export const createReserva = async (reserva) => {
  const { idCliente, idVuelo, vigencia, totalReserva, codigoReserva } = reserva;

  const result = await executeQuery(
    `INSERT INTO Reserva (idCliente, idVuelo, vigencia, totalReserva, codigoReserva)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [idCliente, idVuelo, vigencia, totalReserva, codigoReserva],
    `createReserva(${codigoReserva})`
  );

  return result.rows[0];
};

// Obtener todas las reservas
export const getAllReservas = async () => {
  const result = await executeQuery("SELECT * FROM Reserva", [], 'getAllReservas');
  return result.rows;
};

// Obtener reserva por ID
export const getReservaById = async (id) => {
  const result = await executeQuery("SELECT * FROM Reserva WHERE idReserva = $1", [id], `getReservaById(${id})`);
  return result.rows[0];
};

// Actualizar estado de la reserva
export const updateReservaEstado = async (id, estado) => {
  const result = await executeQuery(
    "UPDATE Reserva SET estado = $1 WHERE idReserva = $2 RETURNING *",
    [estado, id],
    `updateReservaEstado(${id}, ${estado})`
  );
  return result.rows[0];
};

// Eliminar reserva
export const deleteReserva = async (id) => {
  const result = await executeQuery(
    "DELETE FROM Reserva WHERE idReserva = $1 RETURNING *",
    [id],
    `deleteReserva(${id})`
  );
  return result.rows[0];
};
