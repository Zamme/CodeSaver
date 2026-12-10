#!/bin/bash

# Script para abrir el proyecto en VS Code correctamente

WORKSPACE_PATH="/mnt/e6bd685b-f931-4b61-8806-5cb11171222b/Github/CodeSaver/BlazorApp"

echo "🚀 Abriendo proyecto Blazor en VS Code..."
echo ""

# Verificar si VS Code está instalado
if ! command -v code &> /dev/null; then
    echo "❌ VS Code no está instalado o no está en el PATH"
    echo ""
    echo "Puedes abrirlo manualmente con:"
    echo "  code $WORKSPACE_PATH"
    exit 1
fi

# Abrir VS Code con el workspace
code "$WORKSPACE_PATH"

echo "✓ VS Code se abrirá en unos segundos..."
echo ""
echo "Una vez abierto:"
echo "  1. Espera a que carguen todas las extensiones"
echo "  2. Presiona Ctrl+Shift+B para ejecutar"
echo ""
