#!/bin/bash

# Script para ejecutar la aplicación Blazor WASM

echo "🚀 Iniciando aplicación Blazor WASM..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Verificar si dotnet está instalado
if ! command -v dotnet &> /dev/null; then
    echo "❌ Error: dotnet no está instalado o no está en el PATH"
    exit 1
fi

# Limpiar compilaciones anteriores (opcional)
read -p "¿Deseas limpiar compilaciones anteriores? (s/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Ss]$ ]]; then
    echo "Limpiando..."
    dotnet clean
fi

echo ""
echo -e "${GREEN}✓ Compilando proyecto...${NC}"
dotnet build --no-restore -q

if [ $? -ne 0 ]; then
    echo "❌ Error en la compilación"
    exit 1
fi

echo -e "${GREEN}✓ Compilación exitosa${NC}"
echo ""
echo -e "${YELLOW}📱 Iniciando servidor...${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${BLUE}🌐 La aplicación estará disponible en:${NC}"
echo -e "   ${BLUE}HTTP:  http://localhost:5289${NC}"
echo -e "   ${BLUE}HTTPS: https://localhost:7099${NC}"
echo ""
echo "⌨️  Presiona Ctrl+C para detener el servidor"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Ejecutar la aplicación
dotnet run --no-build

