@echo off
REM Script para ejecutar la aplicación Blazor WASM en Windows

echo.
echo 🚀 Iniciando aplicación Blazor WASM...
echo ════════════════════════════════════════════════════
echo.

REM Verificar si dotnet está instalado
where dotnet >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error: dotnet no está instalado o no está en el PATH
    exit /b 1
)

REM Limpiar compilaciones anteriores (opcional)
set /p CLEAN="¿Deseas limpiar compilaciones anteriores? (s/n) "
if /i "%CLEAN%"=="s" (
    echo Limpiando...
    dotnet clean
)

echo.
echo ✓ Compilando proyecto...
dotnet build --no-restore -q

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Error en la compilación
    exit /b 1
)

echo.
echo ✓ Compilación exitosa
echo.
echo 📱 Iniciando servidor...
echo ════════════════════════════════════════════════════
echo.
echo 🌐 La aplicación estará disponible en:
echo    HTTP:  http://localhost:5289
echo    HTTPS: https://localhost:7099
echo.
echo ⌨️  Presiona Ctrl+C para detener el servidor
echo.
echo ════════════════════════════════════════════════════
echo.

REM Ejecutar la aplicación
dotnet run --no-build

pause
