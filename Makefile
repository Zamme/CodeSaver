.PHONY: help run build clean publish restore watch debug

help:
	@echo "╔════════════════════════════════════════════════════════════╗"
	@echo "║          Blazor WASM - Comandos Disponibles               ║"
	@echo "╚════════════════════════════════════════════════════════════╝"
	@echo ""
	@echo "Uso: make [comando]"
	@echo ""
	@echo "Comandos disponibles:"
	@echo "  make run       - Ejecuta la aplicación con watch mode"
	@echo "  make build     - Compila el proyecto"
	@echo "  make clean     - Limpia los artefactos de compilación"
	@echo "  make publish   - Publica la aplicación para producción"
	@echo "  make restore   - Restaura los paquetes NuGet"
	@echo "  make watch     - Ejecuta con recarga automática (alias de run)"
	@echo "  make debug     - Ejecuta en modo debug"
	@echo "  make help      - Muestra este mensaje de ayuda"
	@echo ""

run: build
	@echo "🚀 Iniciando aplicación..."
	@dotnet watch run

build:
	@echo "🔨 Compilando proyecto..."
	@dotnet build

clean:
	@echo "🧹 Limpiando compilaciones anteriores..."
	@dotnet clean
	@echo "✓ Limpieza completada"

publish: clean
	@echo "📦 Publicando aplicación..."
	@dotnet publish -c Release
	@echo "✓ Publicación completada en ./publish"

restore:
	@echo "📥 Restaurando paquetes NuGet..."
	@dotnet restore

watch: run

debug: build
	@echo "🐛 Iniciando en modo debug..."
	@dotnet watch run

.DEFAULT_GOAL := help
