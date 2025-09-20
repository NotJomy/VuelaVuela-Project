-- =====================================================================================
-- MIGRACIÓN COMPLETA: Agregar campos de ubicación (estado y ciudad)
-- Sistema: VuelaVuela Project
-- Fecha: 2025-09-20
-- Descripción: Agrega los campos estado y ciudad a las tablas Cliente y Administrador
-- =====================================================================================

-- Comenzar transacción para asegurar atomicidad
BEGIN;

-- =====================================================================================
-- 1. AGREGAR CAMPOS A LA TABLA CLIENTE
-- =====================================================================================
DO $$
BEGIN
    -- Verificar si las columnas ya existen en Cliente
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'cliente' AND column_name = 'estado') THEN
        ALTER TABLE Cliente ADD COLUMN estado VARCHAR(100);
        RAISE NOTICE 'Columna "estado" agregada a la tabla Cliente';
    ELSE
        RAISE NOTICE 'Columna "estado" ya existe en la tabla Cliente';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'cliente' AND column_name = 'ciudad') THEN
        ALTER TABLE Cliente ADD COLUMN ciudad VARCHAR(100);
        RAISE NOTICE 'Columna "ciudad" agregada a la tabla Cliente';
    ELSE
        RAISE NOTICE 'Columna "ciudad" ya existe en la tabla Cliente';
    END IF;
END $$;

-- =====================================================================================
-- 2. AGREGAR CAMPOS A LA TABLA ADMINISTRADOR
-- =====================================================================================
DO $$
BEGIN
    -- Verificar si las columnas ya existen en Administrador
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'administrador' AND column_name = 'estado') THEN
        ALTER TABLE Administrador ADD COLUMN estado VARCHAR(100);
        RAISE NOTICE 'Columna "estado" agregada a la tabla Administrador';
    ELSE
        RAISE NOTICE 'Columna "estado" ya existe en la tabla Administrador';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'administrador' AND column_name = 'ciudad') THEN
        ALTER TABLE Administrador ADD COLUMN ciudad VARCHAR(100);
        RAISE NOTICE 'Columna "ciudad" agregada a la tabla Administrador';
    ELSE
        RAISE NOTICE 'Columna "ciudad" ya existe en la tabla Administrador';
    END IF;
END $$;

-- =====================================================================================
-- 3. AGREGAR COMENTARIOS PARA DOCUMENTACIÓN
-- =====================================================================================
-- Comentarios para tabla Cliente
COMMENT ON COLUMN Cliente.estado IS 'Estado o provincia de nacimiento del cliente';
COMMENT ON COLUMN Cliente.ciudad IS 'Ciudad de nacimiento del cliente';

-- Comentarios para tabla Administrador  
COMMENT ON COLUMN Administrador.estado IS 'Estado o provincia de nacimiento del administrador';
COMMENT ON COLUMN Administrador.ciudad IS 'Ciudad de nacimiento del administrador';

-- =====================================================================================
-- 4. CREAR ÍNDICES PARA MEJORAR RENDIMIENTO (OPCIONAL)
-- =====================================================================================
-- Índices para búsquedas por ubicación en Cliente
CREATE INDEX IF NOT EXISTS idx_cliente_estado ON Cliente(estado);
CREATE INDEX IF NOT EXISTS idx_cliente_ciudad ON Cliente(ciudad);
CREATE INDEX IF NOT EXISTS idx_cliente_estado_ciudad ON Cliente(estado, ciudad);

-- Índices para búsquedas por ubicación en Administrador
CREATE INDEX IF NOT EXISTS idx_admin_estado ON Administrador(estado);
CREATE INDEX IF NOT EXISTS idx_admin_ciudad ON Administrador(ciudad);
CREATE INDEX IF NOT EXISTS idx_admin_estado_ciudad ON Administrador(estado, ciudad);

-- Confirmar transacción
COMMIT;

-- =====================================================================================
-- 5. VERIFICACIONES POST-MIGRACIÓN
-- =====================================================================================
RAISE NOTICE '=== VERIFICACIÓN DE MIGRACIÓN ===';

-- Verificar columnas en tabla Cliente
SELECT 'CLIENTE' as tabla, column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'cliente' 
AND column_name IN ('estado', 'ciudad')
ORDER BY column_name;

-- Verificar columnas en tabla Administrador
SELECT 'ADMINISTRADOR' as tabla, column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'administrador' 
AND column_name IN ('estado', 'ciudad')
ORDER BY column_name;

-- Verificar índices creados
SELECT 
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename IN ('cliente', 'administrador') 
AND indexname LIKE '%estado%' OR indexname LIKE '%ciudad%'
ORDER BY tablename, indexname;

-- =====================================================================================
-- 6. RESUMEN DE LA MIGRACIÓN
-- =====================================================================================
RAISE NOTICE '=== RESUMEN DE MIGRACIÓN COMPLETADA ===';
RAISE NOTICE '✅ Campos estado y ciudad agregados a tabla Cliente';
RAISE NOTICE '✅ Campos estado y ciudad agregados a tabla Administrador';
RAISE NOTICE '✅ Comentarios de documentación agregados';
RAISE NOTICE '✅ Índices de rendimiento creados';
RAISE NOTICE '✅ Verificaciones post-migración ejecutadas';
RAISE NOTICE '=== MIGRACIÓN FINALIZADA EXITOSAMENTE ===';

-- =====================================================================================
-- NOTAS DE USO:
-- 1. Ejecutar este script en PostgreSQL con privilegios de administrador
-- 2. El script es idempotente: puede ejecutarse múltiples veces sin problemas
-- 3. Se crearon índices para mejorar el rendimiento de búsquedas por ubicación
-- 4. Los campos son VARCHAR(100) y aceptan valores NULL por defecto
-- =====================================================================================