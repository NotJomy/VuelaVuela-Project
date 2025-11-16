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

// Obtener reserva por código con información del vuelo
export const getReservaByCodigo = async (codigo) => {
  const query = `
    SELECT 
      r.*,
      v.origen, v.destino, v.fechasalida, v.horasalida, v.fechallegada, v.horallegada,
      v.aerolinea, v.costo, v.duracion,
      c.nombre as cliente_nombre, c.apellido as cliente_apellido,
      vr.documento, vr.nombres, vr.apellidos, vr.numerosilla, vr.clase
    FROM Reserva r
    JOIN Vuelo v ON r.idVuelo = v.idVuelo
    JOIN Cliente c ON r.idCliente = c.idCliente
    LEFT JOIN viajeros_reserva vr ON r.idReserva = vr.idReserva
    WHERE r.codigoReserva = $1
  `;
  const result = await executeQuery(query, [codigo], `getReservaByCodigo(${codigo})`);
  
  if (result.rows.length === 0) {
    return null;
  }
  
  // Agrupar viajeros si hay múltiples
  const reserva = result.rows[0];
  const viajeros = result.rows.map(row => ({
    documento: row.documento,
    nombres: row.nombres,
    apellidos: row.apellidos,
    numerosilla: row.numerosilla,
    clase: row.clase
  })).filter(v => v.documento);
  
  return {
    ...reserva,
    viajeros
  };
};

// Obtener reservas por documento de viajero
export const getReservasByDocumento = async (documento) => {
  const query = `
    SELECT 
      r.*,
      v.origen, v.destino, v.fechasalida, v.horasalida, v.fechallegada, v.horallegada,
      v.aerolinea, v.costo, v.duracion,
      vr.nombres, vr.apellidos, vr.numerosilla, vr.clase
    FROM viajeros_reserva vr
    JOIN Reserva r ON vr.idReserva = r.idReserva
    JOIN Vuelo v ON r.idVuelo = v.idVuelo
    WHERE vr.documento = $1
    AND r.estado != 'cancelada'
    ORDER BY r.fechareserva DESC
  `;
  const result = await executeQuery(query, [documento], `getReservasByDocumento(${documento})`);
  return result.rows;
};

// Obtener reservas por cliente
export const getReservasByCliente = async (idCliente) => {
  const query = `
    SELECT 
      r.*,
      v.origen, v.destino, v.fechasalida, v.horasalida, v.fechallegada, v.horallegada,
      v.aerolinea, v.costo, v.duracion,
      COUNT(vr.idviajero) as cantidad_viajeros
    FROM Reserva r
    JOIN Vuelo v ON r.idVuelo = v.idVuelo
    LEFT JOIN viajeros_reserva vr ON r.idReserva = vr.idReserva
    WHERE r.idCliente = $1
    AND r.estado != 'cancelada'
    GROUP BY r.idReserva, v.idVuelo
    ORDER BY r.fechareserva DESC
  `;
  const result = await executeQuery(query, [idCliente], `getReservasByCliente(${idCliente})`);
  return result.rows;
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
