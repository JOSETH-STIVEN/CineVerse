# CineVerse 🎬

Clon inspirado en Netflix, hecho con **HTML, CSS y JavaScript puro** (sin frameworks ni build tools), consumiendo datos reales de películas y series desde **TMDB (The Movie Database)**.

> Proyecto educativo. No afiliado a Netflix.

## Características

- Landing page con hero dinámico, secciones de features, pasos y FAQ.
- Login y registro simulados con **LocalStorage** (sin backend).
- Home con hero rotativo, carruseles por categoría (Swiper.js), buscador en vivo, filtros por tipo/género/orden y sección "Mi Lista".
- Página de detalle con reparto, tráiler de YouTube en modal y títulos similares.
- Favoritos persistentes en LocalStorage.
- Totalmente responsive (escritorio, tablet, móvil).

## Estructura del proyecto

```
CineVerse/
├── index.html          # Landing page
├── login.html           # Login / Registro
├── home.html             # Página principal (tras iniciar sesión)
├── detail.html           # Detalle de película/serie + reproductor de tráiler
├── css/
│   ├── base.css          # Reset, variables, navbar, botones, tarjetas, modal, toast
│   ├── landing.css
│   ├── login.css
│   ├── home.css
│   └── detail.css
├── js/
│   ├── config.js         # API Key y configuración de TMDB
│   ├── utils.js          # Helpers, tarjetas de película, modal de tráiler
│   ├── api.js             # Cliente de la API de TMDB
│   ├── auth.js            # Registro / login / sesión (LocalStorage)
│   ├── favorites.js       # Mi Lista (LocalStorage)
│   ├── landing.js
│   ├── login.js
│   ├── home.js
│   └── detail.js
└── assets/img/
    └── no-poster.svg
```

## Configuración (paso obligatorio)

1. Crea una cuenta gratuita en [themoviedb.org](https://www.themoviedb.org/signup).
2. Ve a **Configuración → API** y genera tu **API Key (v3 auth)**.
3. Abre [js/config.js](js/config.js) y reemplaza:

```js
TMDB_API_KEY: 'TU_API_KEY_AQUI',
```

por tu clave real.

## Cómo ejecutarlo

Recomendado: sirve la carpeta con un servidor local (evita restricciones de `file://` en algunos navegadores).

```bash
# Con Node.js
npx serve .

# o con la extensión "Live Server" de VS Code
```

Luego abre `http://localhost:PORT/index.html`.

## Flujo de la app

1. **index.html** → botón "Iniciar sesión" o "Empezar" con tu correo.
2. **login.html** → crea una cuenta (se guarda en LocalStorage) o inicia sesión.
3. **home.html** → explora tendencias, categorías, busca, filtra y agrega a Mi Lista.
4. **detail.html** → mira la ficha completa, reparto, títulos similares y el tráiler oficial en YouTube.

## Tecnologías

- HTML5 + CSS3 (Grid/Flexbox, variables CSS)
- JavaScript (ES6+, Fetch API, LocalStorage)
- [Swiper.js](https://swiperjs.com/) para los carruseles
- [TMDB API](https://www.themoviedb.org/documentation/api) para el catálogo
- Font Awesome + Google Fonts (Bebas Neue / Inter)

## Notas

- No hay backend: la autenticación y "Mi Lista" viven únicamente en el LocalStorage del navegador. No uses contraseñas reales.
- Los tráilers se reproducen embebidos desde YouTube usando los videos oficiales que TMDB asocia a cada título.
