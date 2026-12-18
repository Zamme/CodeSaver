# Resolució de problemes

## L'aplicació no s'executa

Comprova la SDK:

```bash
dotnet --version
```

Cal .NET 10.0 SDK o superior compatible amb el projecte.

Per netejar i restaurar:

```bash
dotnet clean
dotnet restore
dotnet build
dotnet run
```

## El navegador no obre l'aplicació

Les URLs per defecte són:

| Protocol | URL |
|---|---|
| HTTP | `http://localhost:5289` |
| HTTPS | `https://localhost:7099` |

Si el port ja està ocupat, atura el procés que el fa servir i torna a executar `dotnet run`. A Linux/macOS pots consultar els processos amb `lsof -i :5289`.

## El certificat HTTPS no és de confiança

És habitual amb el certificat local de desenvolupament. Accepta temporalment l'excepció al navegador i torna a obrir la pàgina.

## La càmera no apareix o no dona permisos

1. Revisa que el navegador té permís de càmera per a `localhost` o per al lloc de GitHub Pages.
2. Tanca altres pàgines o aplicacions que estiguin fent servir la càmera.
3. Torna a obrir l'aplicació i tria la càmera al desplegable.
4. Comprova que el dispositiu té una càmera disponible i connectada.

La càmera només sol funcionar en context segur: `localhost` o HTTPS.

## No es detecten codis

- Millora la il·luminació i evita reflexos.
- Subjecta el codi sense desenfocament i apropa'l gradualment.
- A la càmera en temps real, deixa el codi dins del marc uns segons.
- Prova primer amb una foto guardada si la càmera no detecta la imatge.
- Revisa la consola del navegador (`F12`) per errors de càrrega o permisos.

## No es carreguen les biblioteques de detecció

QuaggaJS, ZXing i Tesseract es carreguen des de CDNs. Comprova:

- Connexió a internet.
- Bloquejadors de contingut o política de xarxa.
- Que no hi hagi errors CORS o de xarxa a la pestanya **Network** de les eines de desenvolupador.

## Els codis guardats han desaparegut

Els codis només existeixen al `localStorage` del navegador i origen concret. Es poden perdre si:

- Es buida l'emmagatzematge del lloc.
- Es fa servir el mode privat/incògnit.
- Es canvia de navegador o de dispositiu.
- Es canvia el domini o el camí base.

## GitHub Pages mostra una pàgina buida

Comprova que:

- GitHub Pages està configurat amb **GitHub Actions**.
- El workflow `Deploy CodeSaver to GitHub Pages` ha finalitzat correctament.
- La branca configurada és `main`.
- Les modificacions s'han pujat al repositori remot.

Si una ruta interna dóna 404, fes una recàrrega completa o torna a obrir la URL publicada des de l'inici.

## Executar des de VS Code

Prem `Ctrl+Shift+D` i tria una configuració de depuració, o prem `Ctrl+Shift+B` per executar la tasca predeterminada.
