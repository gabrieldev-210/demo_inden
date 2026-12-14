# INDEN — Demo web institucional

Sitio web moderno, modular y orientado al contacto para el **Instituto Nacional de Diabetes, Endocrinología y Nutrición (INDEN)**.

> **Demo en vivo:** [https://gabrieldev-210.github.io/demo_inden/](https://gabrieldev-210.github.io/demo_inden/)  
> **Repositorio:** [https://github.com/gabrieldev-210/demo_inden](https://github.com/gabrieldev-210/demo_inden)  
> **Aviso:** este proyecto es una demostración técnica y de diseño. No sustituye el sitio oficial de INDEN ni debe usarse para gestionar datos reales de pacientes sin las validaciones correspondientes.

## Finalidad

El objetivo de esta demo es mostrar cómo podría evolucionar la presencia digital del INDEN hacia una web más clara, moderna y centrada en el paciente:

- Facilitar el contacto y la solicitud de citas.
- Organizar especialidades, servicios y directorio médico.
- Dar protagonismo a la educación, la investigación y las noticias.
- Mantener el contenido separado del código para que sea fácil de actualizar.
- Servir como base para un rediseño real o una migración.

## Demo en vivo

La versión publicada en GitHub Pages está disponible en:

**https://gabrieldev-210.github.io/demo_inden/**

Se publica desde la rama `gh-pages` del repositorio y se actualiza con el script `scripts/publish-pages.ps1`.

## Cómo usar

### Requisitos

- Node.js 22 o superior.
- npm.

### Desarrollo local

```bash
npm install
npm run dev
```

La web queda disponible en `http://localhost:4321`.

### Build de producción

```bash
npm run build
npm run preview
```

### Build para GitHub Pages

```bash
npm run build:pages
```

Este comando genera `dist/` y ejecuta `scripts/prepare-pages.mjs`, que adapta los enlaces, imágenes y sitemap a la ruta `/demo_inden/`.

---

## 2. Stack

| Capa | Tecnología |
|---|---|
| Framework | Astro 7 + TypeScript |
| Estilos | CSS modular con tokens + estilos scoped por componente |
| Contenido | Content Collections (Markdown + JSON) |
| Iconos | `lucide-astro` |
| SEO | Sitemap, robots, Open Graph, JSON-LD |
| Formularios | Validación nativa + apertura de WhatsApp |
| Deploy | Cualquier hosting estático (Netlify, Vercel, Cloudflare Pages) |

No se usa base de datos ni servidor propio. El sitio se genera como HTML estático.

---

## 3. Estructura

```text
inden-web/
├── public/
│   ├── images/                 ← logos, fotos, imágenes de contenido
│   ├── favicon.png
│   ├── robots.txt
│   └── site.webmanifest
├── scripts/
│   ├── import-content.mjs      ← importa contenido desde ../inden
│   └── check-assets.mjs        ← valida recursos del build
├── src/
│   ├── components/
│   │   ├── ui/                 ← Button, Section, PageHero, StatGrid, Icon…
│   │   ├── layout/             ← Header, TopBar, Footer, MobileBar, WhatsAppFab
│   │   ├── sections/           ← Hero, SpecialtyGrid, DoctorGrid, ContactCTA…
│   │   ├── cards/              ← SpecialtyCard, ServiceCard, DoctorCard, NewsCard
│   │   └── forms/              ← ContactForm, AppointmentForm
│   ├── content/
│   │   ├── specialties/        ← 25 especialidades en Markdown
│   │   ├── services/           ← 12 servicios en Markdown
│   │   ├── doctors/            ← 44 médicos en JSON
│   │   └── news/               ← 45 noticias en Markdown
│   ├── data/
│   │   ├── site.json           ← datos de contacto, marca y SEO global
│   │   ├── navigation.json     ← menú principal y footer
│   │   └── stats.json          ← cifras institucionales
│   ├── layouts/
│   │   ├── BaseLayout.astro    ← HTML base, SEO, header, footer
│   │   └── ArticleLayout.astro ← plantilla de noticias
│   ├── lib/
│   │   ├── content.ts          ← helpers de colecciones
│   │   └── format.ts           ← fechas y tiempo de lectura
│   ├── pages/                  ← rutas del sitio
│   └── styles/global.css       ← tokens, reset y utilidades
├── astro.config.mjs
├── tsconfig.json
└── package.json
```

---

## 4. Dónde cambiar cada cosa

### Datos de contacto y marca

Todo está en **`src/data/site.json`**:

- Teléfonos, WhatsApp, correos.
- Dirección, ciudad, coordenadas y mapa.
- Horario.
- Redes sociales.
- Logo, imagen OG y descripción.

Cambiar el teléfono allí actualiza la cabecera, el pie, la página de contacto, las fichas y los formularios.

### Menú y enlaces

**`src/data/navigation.json`**:

- `main`: menú principal (con submenús).
- `cta`: botón “Solicitar cita”.
- `footer`: columnas del pie y enlaces legales.

### Especialidades

Un archivo por especialidad en **`src/content/specialties/*.md`**:

```md
---
title: "Nefrología"
slug: "nefrologia"
summary: "Descripción breve para tarjetas y SEO."
image: "/images/specialties/nefrologia.jpg"
icon: "droplets"
featured: true
order: 3
seoTitle: "Nefrología | INDEN"
seoDescription: "Atención especializada en enfermedades renales."
---

Contenido de la especialidad en Markdown.
```

Añadir una especialidad = crear un `.md` con esos campos. La ruta `/especialidades/<slug>/` se genera automáticamente.

### Servicios

Igual que las especialidades, en **`src/content/services/*.md`**.

### Médicos

Un archivo JSON por médico en **`src/content/doctors/*.json`**:

```json
{
  "name": "Dr. Jorge Feliciano",
  "slug": "dr-jorge-feliciano",
  "specialty": "oftalmologia",
  "specialtyLabel": "Oftalmología",
  "role": "Oftalmólogo",
  "phone": "809-385-0451",
  "extension": "264",
  "schedule": "8:00 am – 12:00 m",
  "photo": "/images/doctors/dr-jorge-feliciano.jpg",
  "featured": true,
  "order": 10
}
```

- `specialty` debe coincidir con el `slug` de una especialidad.
- La foto va en `public/images/doctors/`.
- El perfil `/directorio/<slug>/` se genera solo.

### Noticias

Un archivo Markdown por noticia en **`src/content/news/*.md`**:

```md
---
title: "Título de la noticia"
date: "2026-12-01"
category: "Comunidad"
excerpt: "Resumen breve."
cover: "/images/news/mi-noticia.jpg"
featured: false
author: "INDEN"
order: 1
---

Contenido de la noticia…
```

### Colores y tipografía

**`src/styles/global.css`**, bloque `:root`:

- `--color-primary`, `--color-accent`, `--color-sky`.
- `--font-sans`, `--font-display`.
- Radios, sombras y espaciados.

Cambiar un token actualiza todo el sitio.

---

## 5. Cómo funciona la modularidad

- Cada página (`src/pages/...`) solo **compone secciones**.
- Cada sección vive en `src/components/sections/`.
- Cada elemento reutilizable vive en `src/components/ui/` o `cards/`.
- El contenido está fuera de los componentes.
- Los datos globales están en `src/data/`.
- Los formularios están aislados en `src/components/forms/`.

Ejemplo real de página:

```astro
<BaseLayout title="Especialidades">
  <PageHero title="Especialidades para cada necesidad" />
  <Section>
    <SpecialtyExplorer specialties={specialties} />
  </Section>
  <ContactCTA />
</BaseLayout>
```

No hay un archivo de 1.000 líneas: las páginas son composiciones cortas.

---

## 6. Formularios

### Contacto

`ContactForm.astro` valida los campos y abre WhatsApp con el mensaje prellenado. También muestra un enlace de respaldo por correo.

### Cita

`AppointmentForm.astro` es un flujo de 3 pasos:

1. Especialidad y médico.
2. Datos de contacto y preferencia de fecha.
3. Resumen, consentimiento y envío por WhatsApp.

Permite prellenar desde la URL:

```text
/cita/?specialty=nefrologia
/cita/?doctor=dr-ammar-ibrahim
```

### Conectar un backend real

Para enviar los formularios a un servidor en lugar de WhatsApp:

1. Crea un endpoint (Formspree, Netlify Forms, API propia, Resend, etc.).
2. En `ContactForm.astro` y `AppointmentForm.astro`, reemplaza `window.open(waUrl, ...)` por un `fetch` al endpoint.
3. Añade un mensaje de éxito/error.
4. No almacenes datos clínicos sensibles sin las medidas de seguridad adecuadas.

> El número de WhatsApp está en `site.json` como `whatsappPhone`. Verifica que sea el número correcto antes de publicar.

---

## 7. SEO y accesibilidad

Incluido:

- Título y descripción por página.
- Open Graph y Twitter Cards.
- `canonical`.
- JSON-LD de `MedicalOrganization`, `Hospital`, `Physician`, `MedicalWebPage` y `Article`.
- Sitemap automático (`/sitemap-index.xml`).
- `robots.txt`.
- `lang="es"`, jerarquía de encabezados, enlaces semánticos.
- Formularios con `<label>`.
- `alt` en imágenes de contenido.
- Navegación por teclado y `skip link`.
- `prefers-reduced-motion`.

Pendiente recomendado:

- Auditar contraste con Lighthouse.
- Añadir `alt` específicos a todas las fotos.
- Revisar los textos legales con el área jurídica.
- Configurar analítica con consentimiento.

---

## 8. Deploy

### GitHub Pages (demo)

La demo se publica en:

```text
https://gabrieldev-210.github.io/demo_inden/
```

Configuración:

- Rama de publicación: `gh-pages`.
- Comando de build: `npm run build:pages`.
- Directorio de salida: `dist`.
- Script de adaptación: `scripts/prepare-pages.mjs`.
- Ruta base: `/demo_inden/`.

Para actualizar la demo:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/publish-pages.ps1
```

El script genera el build, crea/actualiza la rama `gh-pages` y la sube al repositorio.

Para habilitar Pages en un repositorio nuevo:

1. Ve a **Settings → Pages**.
2. En **Source**, selecciona **Deploy from a branch**.
3. Elige la rama `gh-pages` y la carpeta `/ (root)`.

### Netlify / Vercel / Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Node: 22+

### Dominio

La demo usa el dominio de GitHub Pages. Si se publica en un dominio propio:

1. Cambia `site` en `astro.config.mjs`.
2. Cambia `url` en `src/data/site.json`.
3. Ajusta `BASE_PATH` en `scripts/prepare-pages.mjs` o elimina ese script si el sitio se sirve desde la raíz.

### Redirecciones

Cuando reemplaces la web actual, crea un mapa de redirecciones 301 desde las URLs antiguas a las nuevas. Las noticias conservan `legacyUrl` en su frontmatter para facilitar ese trabajo.

---

## 9. Contenido importado

El contenido inicial se generó desde la carpeta `../inden` (extracción del sitio anterior) con:

```bash
node scripts/import-content.mjs
```

Datos importados:

- 25 especialidades.
- 12 servicios.
- 44 médicos del directorio.
- 45 noticias.
- Imágenes copiadas a `public/images/`.

El script conserva el cuerpo original y copia las imágenes inline. Si vuelves a ejecutarlo, revisa que no sobrescriba cambios editoriales manuales.

---

## 10. Verificación

```bash
npm run build
node scripts/check-assets.mjs
npm run check
```

- `build`: genera 142 páginas estáticas.
- `check-assets`: detecta imágenes o enlaces locales roos en `dist/`.
- `check`: validación de tipos y contenido.

---

## 11. Notas antes de publicar

- Confirmar el **teléfono oficial** (809-384-0451 vs. 809-385-0451).
- Confirmar el **número de WhatsApp** para los formularios.
- Revisar el correo de privacidad.
- Sustituir el logo JPG por una versión SVG si está disponible.
- Revisar textos importados (algunos vienen del sitio anterior con errores).
- Confirmar la dirección escrita de INDEN II (el mapa ya está enlazado).
- Configurar el endpoint real de formularios si no se usará WhatsApp.
- Revisar la política de cookies y añadir banner de consentimiento si se activa analítica.
