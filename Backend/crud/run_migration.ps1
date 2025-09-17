# Script PowerShell para ejecutar la migración de base de datos
# Este script ejecuta la migración SQL para agregar las columnas estado y ciudad

Write-Host "=== Migración de Base de Datos: Agregar campos de ubicación ===" -ForegroundColor Cyan

# Configuración de la base de datos (ajustar según sea necesario)
$serverName = "localhost"
$databaseName = "vuelavuela"  # Ajustar el nombre de la base de datos
$username = "postgres"       # Ajustar el usuario
$migrationFile = ".\src\migrations\add_location_fields.sql"

Write-Host "Servidor: $serverName" -ForegroundColor Yellow
Write-Host "Base de datos: $databaseName" -ForegroundColor Yellow
Write-Host "Usuario: $username" -ForegroundColor Yellow
Write-Host "Archivo de migración: $migrationFile" -ForegroundColor Yellow

# Verificar que el archivo de migración existe
if (-not (Test-Path $migrationFile)) {
    Write-Error "No se encontró el archivo de migración: $migrationFile"
    exit 1
}

Write-Host "`nContenido de la migración:" -ForegroundColor Green
Get-Content $migrationFile

Write-Host "`n=== INSTRUCCIONES PARA EJECUTAR LA MIGRACIÓN ===" -ForegroundColor Magenta
Write-Host "1. Abra pgAdmin o su cliente PostgreSQL preferido" -ForegroundColor White
Write-Host "2. Conéctese a la base de datos '$databaseName'" -ForegroundColor White
Write-Host "3. Ejecute el siguiente SQL:" -ForegroundColor White
Write-Host ""

# Mostrar el contenido del archivo SQL
Write-Host "-- MIGRACIÓN SQL --" -ForegroundColor Cyan
Get-Content $migrationFile | Write-Host -ForegroundColor Gray

Write-Host "`n=== VERIFICACIÓN POST-MIGRACIÓN ===" -ForegroundColor Magenta
Write-Host "Después de ejecutar la migración, verifique que las columnas se agregaron correctamente:" -ForegroundColor White
Write-Host "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'cliente' AND column_name IN ('estado', 'ciudad');" -ForegroundColor Gray

Write-Host "`nMigración preparada. Ejecute el SQL en su cliente PostgreSQL." -ForegroundColor Green