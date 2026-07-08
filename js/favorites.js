// ===== Favoritos (Mi Lista) con LocalStorage =====
const FAVORITES = {
  KEY: 'cineverse_favorites',

  getAll() {
    return JSON.parse(localStorage.getItem(this.KEY)) || [];
  },

  isFavorite(id) {
    return this.getAll().some((m) => m.id === id);
  },

  // Agrega o quita según el estado actual; devuelve true si quedó agregado.
  toggle(movie) {
    let favs = this.getAll();
    if (this.isFavorite(movie.id)) {
      favs = favs.filter((m) => m.id !== movie.id);
    } else {
      favs.unshift(movie);
    }
    localStorage.setItem(this.KEY, JSON.stringify(favs));
    return this.isFavorite(movie.id);
  },

  remove(id) {
    localStorage.setItem(this.KEY, JSON.stringify(this.getAll().filter((m) => m.id !== id)));
  },
};
