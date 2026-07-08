// ===== Configuración global de CineVerse =====
// Consigue tu API Key gratis en https://www.themoviedb.org/settings/api
// y pégala abajo, reemplazando el texto TU_API_KEY_AQUI.
const CONFIG = {
  TMDB_API_KEY: 'f0c701046c120192c12d900a754454ae',
  TMDB_BASE_URL: 'https://api.themoviedb.org/3',
  IMG_BASE: 'https://image.tmdb.org/t/p',
  POSTER_SIZE: 'w500',
  BACKDROP_SIZE: 'original',
  LANGUAGE: 'es-ES',
};

function hasValidApiKey() {
  return Boolean(CONFIG.TMDB_API_KEY) && CONFIG.TMDB_API_KEY !== 'TU_API_KEY_AQUI';
}
