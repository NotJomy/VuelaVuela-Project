import pool from "../database.js";
import { executeQuery } from "../utils/dbUtils.js";

// Crear una nueva reserva
export const createReserva = async (reserva) => {
  const { idCliente, idVuelo, vigencia, totalReserva, codigoReserva, estado = 'activa' } = reserva;

  const result = await executeQuery(
    `INSERT INTO reserva (idcliente, idvuelo, vigencia, totalreserva, codigoreserva, estado)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [idCliente, idVuelo, vigencia, totalReserva, codigoReserva, estado],
    `createReserva(${codigoReserva})`
  );

  return result.rows[0];
};

// Obtener todas las reservas
export const getAllReservas = async () => {
  const result = await executeQuery("SELECT * FROM reserva", [], 'getAllReservas');
  return result.rows;
};

// Obtener reserva por ID
export const getReservaById = async (id) => {
  const result = await executeQuery("SELECT * FROM reserva WHERE idreserva = $1", [id], `getReservaById(${id})`);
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
    FROM reserva r
    JOIN vuelos v ON r.idvuelo = v.idvuelo
    JOIN clientes c ON r.idcliente = c.idcliente
    LEFT JOIN viajeros_reserva vr ON r.idreserva = vr.idreserva
    WHERE r.codigoreserva = $1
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
    JOIN reserva r ON vr.idreserva = r.idreserva
    JOIN vuelos v ON r.idvuelo = v.idvuelo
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
    FROM reserva r
    JOIN vuelos v ON r.idvuelo = v.idvuelo
    LEFT JOIN viajeros_reserva vr ON r.idreserva = vr.idreserva
    WHERE r.idcliente = $1
    AND r.estado != 'cancelada'
    GROUP BY r.idreserva, v.idvuelo
    ORDER BY r.fechareserva DESC
  `;
  const result = await executeQuery(query, [idCliente], `getReservasByCliente(${idCliente})`);
  return result.rows;
};

// Actualizar estado de la reserva
export const updateReservaEstado = async (id, estado) => {
  const result = await executeQuery(
    "UPDATE reserva SET estado = $1 WHERE idreserva = $2 RETURNING *",
    [estado, id],
    `updateReservaEstado(${id}, ${estado})`
  );
  return result.rows[0];
};

// Eliminar reserva
export const deleteReserva = async (id) => {
  const result = await executeQuery(
    "DELETE FROM reserva WHERE idreserva = $1 RETURNING *",
    [id],
    `deleteReserva(${id})`
  );
  return result.rows[0];
};
