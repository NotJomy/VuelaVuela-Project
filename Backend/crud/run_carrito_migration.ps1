#!/usr/bin/env powershell

# Script para ejecutar la migración del carrito
# Sistema: VuelaVuela Project
# Descripción: Agrega la columna carrito a la tabla Cliente

Write-Host "🚀 Iniciando migración del carrito..." -ForegroundColor Green

# Verificar que estamos en el directorio correcto
$currentPath = Get-Location
Write-Host "📍 Directorio actual: $currentPath" -ForegroundColor Blue

# Ruta del archivo de migración
$migrationPath = "src/migrations/add_carrito_column.sql"

if (-not (Test-Path $migrationPath)) {
    Write-Host "❌ Error: No se encontró el archivo de migración en $migrationPath" -ForegroundColor Red
    Write-Host "💡 Asegúrate de estar en el directorio Backend/crud/" -ForegroundColor Yellow
    exit 1
}

Write-Host "📄 Archivo de migración encontrado: $migrationPath" -ForegroundColor Blue

# Ejecutar la migración usando la configuración de la base de datos
Write-Host "🔧 Ejecutando migración..." -ForegroundColor Yellow

try {
    # Opción 1: Si tienes psql instalado
    # psql -h $env:DB_HOST -p $env:DB_PORT -U $env:DB_USER -d $env:DB_NAME -f $migrationPath
    
    # Opción 2: Usando Node.js con el pool de conexiones existente
    node -e "
    const fs = require('fs');
    const pool = require('./src/database.js').default;
    
    async function runMigration() {
        try {
            const sqlContent = fs.readFileSync('$migrationPath', 'utf8');
            console.log('📝 Contenido SQL:', sqlContent);
            
            const result = await pool.query(sqlContent);
            console.log('✅ Migración ejecutada exitosamente');
            console.log('📊 Resultado:', result);
            
            // Verificar que la columna se agregó correctamente
            const verifyQuery = `
                SELECT column_name, data_type, column_default, is_nullable
                FROM information_schema.columns 
                WHERE table_name = 'cliente' AND column_name = 'carrito'
            `;
            
            const verification = await pool.query(verifyQuery);
            if (verification.rows.length > 0) {
                console.log('🎉 Columna carrito agregada exitosamente:');
                console.log(verification.rows[0]);
            } else {
                console.log('⚠️  No se pudo verificar la columna carrito');
            }
        } catch (error) {
            console.error('❌ Error ejecutando migración:', error);
            process.exit(1);
        } finally {
            await pool.end();
        }
    }
    
    runMigration();
    "
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Migración completada exitosamente!" -ForegroundColor Green
        Write-Host "🎉 La columna 'carrito' ha sido agregada a la tabla Cliente" -ForegroundColor Green
        Write-Host "" -ForegroundColor White
        Write-Host "📋 Próximos pasos:" -ForegroundColor Yellow
        Write-Host "  1. Reinicia el servidor backend si está ejecutándose" -ForegroundColor White
        Write-Host "  2. Prueba las nuevas funcionalidades del carrito en el frontend" -ForegroundColor White
        Write-Host "  3. Verifica que el carrito se persisteix correctamente en la base de datos" -ForegroundColor White
    } else {
        Write-Host "❌ Error ejecutando la migración" -ForegroundColor Red
        exit 1
    }
    
} catch {
    Write-Host "❌ Error ejecutando la migración: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "💡 Verifica:" -ForegroundColor Yellow
    Write-Host "  - Que la base de datos esté ejecutándose" -ForegroundColor White
    Write-Host "  - Que las variables de entorno estén configuradas correctamente" -ForegroundColor White
    Write-Host "  - Que tengas los permisos necesarios" -ForegroundColor White
    exit 1
}