# CodeSaver - Blazor WASM

Este proyecto es una aplicación Blazor WebAssembly para escaneo y guardado de códigos.

## Características

✅ Menú principal centralizado y responsivo  
✅ Pantalla de escáner con cámara/webcam y selector de cámara  
✅ Guardado de códigos numéricos con representación en código de barras  
✅ Página **CodisGuardats** para consultar los códigos almacenados  
✅ Interfaz moderna con gradientes y animaciones  
✅ Totalmente responsivo para dispositivos móviles  
✅ Compilado y listo para ejecutar  
✅ Configurado para ejecutarse como VS Code Task  

## Requisitos

- .NET 10.0 SDK o superior
- VS Code (opcional, para ejecutar como task)

## Cómo ejecutar

### Opción 1: Usar Script (Recomendado)

#### En Linux/macOS:
```bash
./run.sh
```

#### En Windows:
```bash
run.bat
```

### Opción 2: Usar VS Code Task

1. Abre el proyecto en VS Code
2. Presiona `Ctrl+Shift+D` (o `Cmd+Shift+D` en macOS) para abrir el panel de Debug
3. Haz clic en **"Ejecutar"** o presiona `F5`

**Alternativa:** Presiona `Ctrl+Shift+B` para ejecutar la tarea "Blazor: Ejecutar (watch)" (tarea por defecto)

### Opción 3: Línea de Comandos Manual

```bash
cd /ruta/al/proyecto/CodeSaver
dotnet watch run
```

## Publicar y ejecutar desde GitHub Pages

El proyecto incluye el workflow [deploy-pages.yml](/mnt/e6bd685b-f931-4b61-8806-5cb11171222b/Github/CodeSaver/BlazorApp/.github/workflows/deploy-pages.yml), que despliega automáticamente al hacer push a `main`.

Pasos en GitHub:

1. Crea un repositorio nuevo y sube este proyecto.
2. Ve a **Settings → Pages**.
3. En **Build and deployment**, selecciona **Source: GitHub Actions**.
4. Haz push a `main` (o lanza manualmente el workflow).

La app quedará en:

```
https://<tu-usuario>.github.io/<nombre-del-repo>/
```

Para este repositorio (`Zamme/CodeSaver`), la URL esperada es:

```
https://zamme.github.io/CodeSaver/
```

Notas:
- El primer despliegue puede tardar 1-3 minutos.
- El workflow crea `.nojekyll` y `404.html` automáticamente para que Blazor WebAssembly funcione correctamente en GitHub Pages (incluyendo rutas internas).

## Acceder a la aplicación

Una vez ejecutada, abre tu navegador en:
```
http://localhost:5289    (HTTP)
https://localhost:7099   (HTTPS)
```

## Tareas disponibles en VS Code

Presiona `Ctrl+Shift+P` y busca "Ejecutar tarea" para acceder a:

- **Blazor: Ejecutar (watch)** - Ejecuta la aplicación con recarga automática
- **Blazor: Compilar** - Compila el proyecto
- **Blazor: Limpiar** - Limpia compilaciones anteriores
- **Blazor: Publicar** - Publica la aplicación para producción

## Descripción de los archivos

- **Pages/Home.razor** - Menú principal
- **Pages/Home.razor.css** - Estilos CSS para el menú (diseño responsivo)
- **Pages/Scanner.razor** - Escáner de códigos con cámara/webcam
- **Pages/CodisGuardats.razor** - Consulta de códigos guardados
- **wwwroot/js/barcodeScanner.js** - Lógica de cámara y detección de códigos
- **wwwroot/js/savedCodes.js** - Persistencia local y generación de código de barras
- **.vscode/tasks.json** - Configuración de tareas de VS Code
- **.vscode/launch.json** - Configuración de debugging
- **.vscode/settings.json** - Configuración del editor
- **.vscode/extensions.json** - Extensiones recomendadas
- **run.sh** - Script para ejecutar en Linux/macOS
- **run.bat** - Script para ejecutar en Windows

## Funcionalidad

- **Botón 1** abre la pantalla de escáner.
- Cada código detectado muestra la opción **Guardar código** cuando es numérico.
- Los códigos guardados quedan persistidos en el navegador (localStorage) y se visualizan en **CodisGuardats** con:
  - valor numérico
  - imagen del código de barras

## Compilación

Para compilar el proyecto sin ejecutarlo:
```bash
dotnet build
```

Para publicar la aplicación:
```bash
dotnet publish -c Release
```

---

¡Tu aplicación Blazor WASM está lista para usar! 🚀
