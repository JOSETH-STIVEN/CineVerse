// ===== Cliente de la API de TMDB (The Movie Database) =====
const tmdb = {
  async _get(endpoint, params = {}) {
    const url = new URL(`${CONFIG.TMDB_BASE_URL}${endpoint}`);
    url.searchParams.set('api_key', CONFIG.TMDB_API_KEY);
    url.searchParams.set('language', CONFIG.LANGUAGE);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Error de TMDB: ${res.status}`);
    return res.json();
  },

  trending(mediaType = 'all', window = 'week') {
    return this._get(`/trending/${mediaType}/${window}`);
  },
  popular(mediaType = 'movie', page = 1) {
    return this._get(`/${mediaType}/popular`, { page });
  },
  topRated(mediaType = 'movie', page = 1) {
    return this._get(`/${mediaType}/top_rated`, { page });
  },
  nowPlaying(page = 1) {
    return this._get('/movie/now_playing', { page });
  },
  discover(mediaType = 'movie', params = {}) {
    return this._get(`/discover/${mediaType}`, { sort_by: 'popularity.desc', ...params });
  },
  genres(mediaType = 'movie') {
    return this._get(`/genre/${mediaType}/list`);
  },
  search(query, page = 1) {
    return this._get('/search/multi', { query, page, include_adult: false });
  },
  // append_to_response trae en una sola llamada videos, créditos y similares
  details(id, mediaType = 'movie') {
    return this._get(`/${mediaType}/${id}`, { append_to_response: 'videos,credits,similar' });
  },
};
