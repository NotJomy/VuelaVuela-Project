-- =====================================================================================
-- SCRIPT DE INICIALIZACIÓN COMPLETA PARA CLEVER CLOUD
-- Sistema: VuelaVuela Project
-- Descripción: Crea todas las tablas necesarias en la nueva base de datos
-- =====================================================================================

-- Crear tabla Cliente
CREATE TABLE IF NOT EXISTS Cliente (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    fecha_nacimiento DATE,
    genero VARCHAR(10),
    estado VARCHAR(100),
    ciudad VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla Administrador
CREATE TABLE IF NOT EXISTS Administrador (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    password VARCHAR(255) NOT NULL,
    fecha_nacimiento DATE,
    genero VARCHAR(10),
    estado VARCHAR(100),
    ciudad VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla Root
CREATE TABLE IF NOT EXISTS Root (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla Vuelo
CREATE TABLE IF NOT EXISTS Vuelo (
    id SERIAL PRIMARY KEY,
    numero_vuelo VARCHAR(20) UNIQUE NOT NULL,
    origen VARCHAR(100) NOT NULL,
    destino VARCHAR(100) NOT NULL,
    fecha_salida TIMESTAMP NOT NULL,
    fecha_llegada TIMESTAMP NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    asientos_disponibles INTEGER NOT NULL DEFAULT 0,
    asientos_totales INTEGER NOT NULL DEFAULT 0,
    estado VARCHAR(20) DEFAULT 'programado',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla Reserva
CREATE TABLE IF NOT EXISTS Reserva (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES Cliente(id),
    vuelo_id INTEGER REFERENCES Vuelo(id),
    fecha_reserva TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(20) DEFAULT 'confirmada',
    numero_asiento VARCHAR(10),
    precio_pagado DECIMAL(10,2),
    metodo_pago VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla CodigosRecuperacion
CREATE TABLE IF NOT EXISTS CodigosRecuperacion (
    id SERIAL PRIMARY KEY,
    email VARCHAR(150) NOT NULL,
    codigo VARCHAR(6) NOT NULL,
    tipo_usuario VARCHAR(20) NOT NULL CHECK (tipo_usuario IN ('cliente', 'admin', 'root')),
    usado BOOLEAN DEFAULT FALSE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_expiracion TIMESTAMP NOT NULL
);

-- Crear tabla CodigosValidacion
CREATE TABLE IF NOT EXISTS CodigosValidacion (
    id SERIAL PRIMARY KEY,
    email VARCHAR(150) NOT NULL,
    codigo VARCHAR(6) NOT NULL,
    usado BOOLEAN DEFAULT FALSE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_expiracion TIMESTAMP NOT NULL
);

-- Crear índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_cliente_email ON Cliente(email);
CREATE INDEX IF NOT EXISTS idx_admin_email ON Administrador(email);
CREATE INDEX IF NOT EXISTS idx_vuelo_fecha ON Vuelo(fecha_salida);
CREATE INDEX IF NOT EXISTS idx_reserva_cliente ON Reserva(cliente_id);
CREATE INDEX IF NOT EXISTS idx_reserva_vuelo ON Reserva(vuelo_id);
CREATE INDEX IF NOT EXISTS idx_codigos_recuperacion_email ON CodigosRecuperacion(email);
CREATE INDEX IF NOT EXISTS idx_codigos_validacion_email ON CodigosValidacion(email);

-- Mensaje de finalización
SELECT 'Base de datos inicializada correctamente para VuelaVuela Project' AS status;