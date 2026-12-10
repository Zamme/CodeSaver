#!/bin/bash

# Script de inicio directo sin depender de VS Code Tasks

set -e

PROJECT_DIR="/mnt/e6bd685b-f931-4b61-8806-5cb11171222b/Github/CodeSaver/BlazorApp"

cd "$PROJECT_DIR"

clear

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║          BLAZOR WASM - INICIAR APLICACIÓN                     ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "📍 Proyecto: $PROJECT_DIR"
echo ""

# Verificar .NET
if ! command -v dotnet &> /dev/null; then
    echo "❌ Error: dotnet no está instalado"
    exit 1
fi

echo "🔨 Compilando..."
if ! dotnet build --no-restore -q 2>/dev/null; then
    echo "❌ Error en la compilación"
    exit 1
fi

echo "✓ Compilación exitosa"
echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "🌐 URL de la aplicación:"
echo "   http://localhost:5289"
echo ""
echo "⚙️  Si quieres usar watch mode (recarga automática):"
echo "   Presiona Ctrl+C aquí y ejecuta: dotnet watch run"
echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "Iniciando servidor..."
echo ""

dotnet run --no-build
