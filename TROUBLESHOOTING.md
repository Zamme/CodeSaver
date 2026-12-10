# 🔧 Solución de Problemas

## ❌ "La aplicación no se ejecuta"

### Verificar que .NET está instalado

```bash
dotnet --version
```

Si no está instalado, descárgalo desde: https://dotnet.microsoft.com/download

---

## ✅ ¿Cómo sé que se está ejecutando correctamente?

Cuando ejecutas `dotnet run` o `./run.sh`, deberías ver algo como:

```
Using launch settings from .../launchSettings.json...
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5289
info: Microsoft.Hosting.Lifetime[0]
      Application started. Press Ctrl+C to shut down.
```

Esto significa que **está funcionando correctamente**.

---

## 🌐 URLs Correctas

| Protocolo | URL | Notas |
|-----------|-----|-------|
| **HTTP** | `http://localhost:5289` | Acceso seguro (básico) |
| **HTTPS** | `https://localhost:7099` | Acceso seguro (certificado de desarrollo) |

> **Importante:** Las URLs correctas son **5289** (HTTP) y **7099** (HTTPS), NO 5001

---

## 🚫 Problemas Comunes

### Error: "Port already in use"
Si el puerto 5289 ya está en uso:

```bash
# En Linux/macOS, encontrar el proceso:
lsof -i :5289

# Matar el proceso (reemplazar PID):
kill -9 <PID>

# O cambiar el puerto en launchSettings.json
```

### Error: "Certificate is not trusted"
Es normal en HTTPS local. Haz clic en "Continuar" o "Avanzado" en el navegador.

### No se recarga automáticamente
Usa `dotnet watch run` en lugar de `dotnet run`

### "dotnet: command not found"
.NET no está en tu PATH. Reinstala desde:
https://dotnet.microsoft.com/download

---

## 📋 Verificación de la Compilación

```bash
# Compilar sin ejecutar:
dotnet build

# Compilar y limpiar primero:
dotnet clean && dotnet build

# Compilar en modo Release:
dotnet build -c Release
```

---

## 🐛 Debugging

### Opción 1: Desde VS Code
1. Presiona **F5** o **Ctrl+Shift+D**
2. Selecciona "Blazor WASM" como configuración
3. Se abrirá automáticamente con debugging activado

### Opción 2: Desde línea de comandos
```bash
dotnet run --configuration Debug
```

---

## 📂 Logs y Errores

Para ver logs más detallados:

```bash
# Con información de debug:
dotnet run --environment Development --verbose
```

---

## 🌍 Acceder desde otros dispositivos

Si necesitas acceder desde otro PC o móvil en tu red:

1. Abre `Properties/launchSettings.json`
2. Busca `applicationUrl`
3. Cambia `localhost` por tu IP local (ej: 192.168.1.100)
4. Accede como: `http://192.168.1.100:5289`

---

## 🆘 Si nada funciona

Intenta estos pasos de "nuclear reset":

```bash
# 1. Ir al directorio del proyecto
cd /path/to/BlazorApp

# 2. Limpiar todo
dotnet clean
rm -rf bin obj

# 3. Restaurar dependencias
dotnet restore

# 4. Compilar desde cero
dotnet build

# 5. Ejecutar
dotnet run
```

---

¿Aún no funciona? Revisa la consola para mensajes de error específicos y busca por el mensaje de error exacto en Google o Stack Overflow.
