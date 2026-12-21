# Documentación del Developer Portal

Guías del CI y del CD del Developer Portal en inglés y español, hechas con Vue 3 + Vite y publicadas en AWS Amplify (app `docs-devportal`).

## Requisitos

- Node.js 22.18 o superior (el build de Amplify usa Node 24).
- AWS CLI v2 al día, con `aws amplifygen3`, para desplegar.

## Comandos

```sh
npm ci            # dependencias
npm run dev       # servidor local con recarga
npm run build     # comprueba los tipos y genera dist/
npm run preview   # sirve dist/ en local
npm run lint      # oxlint + ESLint
```

## Estructura

| Ruta | Qué hay |
|---|---|
| `src/content/pages/<idioma>/<página>.html` | El contenido de cada página |
| `src/content/pages.json` | Orden, título, grupo y guía de cada página, y "Agregado recientemente" |
| `src/content/search.<idioma>.json` | Texto de cada página para el buscador |
| `src/content/home.html`, `footer.html` | Portada y pie, en los dos idiomas |
| `src/i18n.ts` | Textos de la interfaz |
| `src/lib/` | Datos de las páginas, estado del diseño, bloques de código y Markdown |
| `src/components/`, `src/views/` | Barra superior, encabezado, buscador, menú lateral, portada y página |
| `public/` | Fuentes e imágenes |
| `amplify.jsonc` | Configuración de Amplify (build y `spa_fallback` para las rutas limpias) |

Las rutas son `/<idioma>/<página>`, por ejemplo `/es/cd-tutorial`; `/` abre la portada en el último idioma usado.

## Contenido

El contenido salió de la wiki de un solo archivo con `npm run extract` (`scripts/extract-wiki.mjs`). Ese script vuelve a escribir todo `src/content/`: desde ahora el contenido se edita aquí y el script no se vuelve a correr.

Para agregar una página: su `.html` en cada idioma, su entrada en `pages.json` (en el orden del menú) y su texto en `search.<idioma>.json`.

## Despliegue

```sh
aws amplifygen3 deploy                 # ambiente preview
aws amplifygen3 deploy -e production   # producción
```

Sin access control, toda URL de Amplify es pública: el sitio se protege con login (access control de Amplify con Cognito) antes de desplegar el contenido.
