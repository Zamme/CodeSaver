# CodeSaver

CodeSaver és una aplicació Blazor WebAssembly per detectar i guardar codis de barres i codis alfanumèrics.

## Funcionalitats

- **Càmera en temps real**: selecció de càmera i detecció mentre es mostra el vídeo.
- **Foto de la càmera**: fer una fotografia i processar-la.
- **Foto guardada**: carregar una imatge des del dispositiu.
- **Detecció múltiple**: processen grups de codis detectats a la mateixa imatge.
- **Guardat local**: els codis es guarden al navegador mitjançant `localStorage`.
- **Visualització**: cada codi guardat mostra el valor i una representació en codi de barres.
- **Gestió**: permet esborrar un codi o tots els codis guardats.

## Tecnologia

- **.NET 10** i **Blazor WebAssembly**
- JavaScript interop per accedir a càmera i detecció
- QuaggaJS, ZXing JS, ZXing-WASM i BarcodeDetector quan estan disponibles
- Tesseract.js com a lectura OCR complementària
- Desplegament estàtic a GitHub Pages

Les biblioteques carregades com a CDN es descarreguen únicament quan l'escaneig les necessita. Una connexió a internet pot ser necessària per a aquesta funcionalitat.

## Requisits

- .NET 10.0 SDK
- Navegador modern amb suport de càmera
- Permisos de càmera activats per al lloc web

## Iniciar el projecte

Des de l'arrel del projecte:

```bash
dotnet run
```

URLs configurades:

- HTTP: `http://localhost:5289`
- HTTPS: `https://localhost:7099`

Amb recàrrega automàtica:

```bash
dotnet watch run
```

Scripts disponibles:

- Linux/macOS: `./run.sh`
- Windows: `run.bat`
- Totes les plataformes amb Make: `make run`

Consulta [QUICK_START.md](QUICK_START.md) per a instruccions detallades i [TROUBLESHOOTING.md](TROUBLESHOOTING.md) si apareix algun problema.

## Compilar i publicar

```bash
dotnet build
dotnet publish -c Release
```

La publicació local queda sota `bin/Release/net10.0/publish/wwwroot/`.

## GitHub Pages

El repositori desplega l'aplicació amb GitHub Actions quan hi ha un push a `main`.

- Workflow: `.github/workflows/deploy-pages.yml`
- Aplicació publicada: `https://zamme.github.io/CodeSaver/`

Per habilitar-ho al repositori:

1. Vés a **Settings → Pages**.
2. A **Build and deployment**, tria **GitHub Actions**.
3. Fes un push a `main` o executa el workflow manualment.

El workflow calcula el camí base del repositori, publica la versió Release i crea els fitxers `.nojekyll` i `404.html` necessaris perquè les rutes de Blazor WebAssembly funcionin.

## Estructura principal

| Fitxer o carpeta | Descripció |
|---|---|
| `Pages/Home.razor` | Menú principal |
| `Pages/Scanner.razor` | Modes d'escaneig i gestió dels codis detectats |
| `Pages/CodisGuardats.razor` | Consulta i eliminació dels codis guardats |
| `wwwroot/js/barcodeScanner.js` | Càmera, detecció, OCR i processament d'imatges |
| `wwwroot/js/savedCodes.js` | Persistència amb `localStorage` i generació d'imatges |
| `.github/workflows/deploy-pages.yml` | Desplegament automàtic a GitHub Pages |
| `.vscode/tasks.json` | Tasques de compilació i execució |

## Privacitat i dades

Les imatges i codis es processen al navegador. Els codis detectats es guarden al navegador del dispositiu i no s'envien a cap servidor propi. L'eliminació dels codis o les dades del lloc elimina aquestes dades locals.
