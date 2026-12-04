# Portafolio · Luis Pingo

Portafolio de ingeniería de sistemas y desarrollo web. Sitio estático construido con Astro y animaciones en GSAP, desplegado en GitHub Pages.

## Stack

- **Astro** (generación estática)
- **GSAP** (`ScrollTrigger`, `DrawSVG`, `ScrollTo`)
- **CSS & SVG** propios

## Desarrollo local

```bash
npm install
npm run dev
```

Abre `http://localhost:4321`.

Con Docker:

```bash
docker compose up --build
```

## Estructura

```text
src/
├── data/          # Contenido de proyectos, servicios y configuración
├── pages/         # Portada, /work, /servicios y /contact
├── components/    # Escenas SVG, maquetas y componentes UI
├── layouts/       # Layout base
├── scripts/       # Animaciones e interacciones
└── styles/        # Estilos globales
public/projects/   # Capturas de proyectos
```

## Despliegue

El sitio se compila y publica automáticamente en **GitHub Pages** mediante el workflow `.github/workflows/deploy.yml` en cada `push` a `main`.
