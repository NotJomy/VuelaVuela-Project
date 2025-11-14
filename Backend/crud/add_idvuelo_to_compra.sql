-- Script para agregar la columna idvuelo a la tabla compra
-- Este campo es esencial para asociar las compras con vuelos específicos

DO $$ 
BEGIN
    -- Verificar si la columna idvuelo ya existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'compra' AND column_name = 'idvuelo') THEN
        
        -- Agregar la columna idvuelo
        ALTER TABLE compra 
        ADD COLUMN idvuelo INTEGER NOT NULL DEFAULT 0;
        
        -- Agregar la foreign key constraint hacia la tabla vuelo
        ALTER TABLE compra 
        ADD CONSTRAINT fk_compra_vuelo 
        FOREIGN KEY (idvuelo) REFERENCES vuelo(idvuelo) ON DELETE RESTRICT;
        
        -- Crear índice para mejorar el rendimiento de las consultas
        CREATE INDEX idx_compra_idvuelo ON compra(idvuelo);
        
        RAISE NOTICE 'Columna idvuelo agregada exitosamente a la tabla compra';
    ELSE
        RAISE NOTICE 'La columna idvuelo ya existe en la tabla compra';
    END IF;
    
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Error al agregar columna idvuelo: %', SQLERRM;
END $$;