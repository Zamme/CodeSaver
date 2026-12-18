# Inici ràpid

## 1. Requisits

- .NET 10.0 SDK
- Navegador modern
- Permís de càmera per al lloc web

Comprova la SDK:

```bash
dotnet --version
```

## 2. Executar en local

Des de la carpeta del projecte:

```bash
dotnet run
```

Alternatives:

```bash
dotnet watch run
./run.sh
make run
```

Obre `http://localhost:5289`. Per HTTPS, utilitza `https://localhost:7099`.

## 3. Utilitzar l'aplicació

1. A la pàgina inicial, tria **Detectar Codis**.
2. Tria un dels tres modes:
   - **Des de foto guardada**
   - **Des de foto a fer**
   - **Des de càmera en temps real**
3. Revisa els codis detectats.
4. Els codis alfanumèrics vàlids es guarden localment al navegador.
5. Vés a **Veure Guardats** per consultar-los o eliminar-los.

## 4. Compilar i publicar

```bash
dotnet build
dotnet publish -c Release
```

## 5. Desplegar a GitHub Pages

Amb la pàgina configurada per usar **GitHub Actions**, fes:

```bash
git add .
git commit -m "Actualitzar aplicació"
git push origin main
```

El workflow `.github/workflows/deploy-pages.yml` compilarà i publicarà l'aplicació a:

`https://zamme.github.io/CodeSaver/`
