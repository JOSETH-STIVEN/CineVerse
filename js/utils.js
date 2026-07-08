// ===== Utilidades compartidas =====

function imgUrl(path, size = CONFIG.POSTER_SIZE) {
  if (!path) return 'assets/img/no-poster.svg';
  return `${CONFIG.IMG_BASE}/${size}${path}`;
}

function debounce(fn, delay = 400) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function formatYear(dateStr) {
  return dateStr ? dateStr.split('-')[0] : 'N/D';
}

function formatRuntime(minutes) {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function truncate(str, n) {
  if (!str) return '';
  return str.length > n ? str.slice(0, n).trim() + '…' : str;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

function hidePageLoader() {
  const loader = document.getElementById('pageLoader');
  if (loader) setTimeout(() => loader.classList.add('hide'), 250);
}

function goToDetail(id, mediaType) {
  window.location.href = `detail.html?id=${id}&type=${mediaType}`;
}

// Crea el elemento DOM de una tarjeta de película/serie reutilizable
// en Home, Detalle (similares) y Favoritos.
function createMovieCard(item) {
  const mediaType = item.media_type || item.type || 'movie';
  const title = item.title || item.name || 'Sin título';
  const year = formatYear(item.release_date || item.first_air_date);
  const rating = item.vote_average ? item.vote_average.toFixed(1) : 'N/A';
  const isFav = FAVORITES.isFavorite(item.id);

  const card = document.createElement('div');
  card.className = 'movie-card';
  card.innerHTML = `
    <img src="${imgUrl(item.poster_path)}" alt="${title}" loading="lazy" onerror="this.src='assets/img/no-poster.svg'">
    <div class="card-overlay">
      <p class="card-title">${title}</p>
      <div class="card-meta">
        <span class="card-rating"><i class="fa-solid fa-star"></i> ${rating}</span>
        <span>${year}</span>
      </div>
      <div class="card-actions">
        <button class="card-btn play-btn" title="Ver detalle"><i class="fa-solid fa-circle-info"></i></button>
        <button class="card-btn fav-btn ${isFav ? 'active' : ''}" title="Mi lista">
          <i class="fa-solid ${isFav ? 'fa-check' : 'fa-plus'}"></i>
        </button>
      </div>
    </div>`;

  card.addEventListener('click', () => goToDetail(item.id, mediaType));

  const favBtn = card.querySelector('.fav-btn');
  favBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const added = FAVORITES.toggle({
      id: item.id,
      title,
      poster_path: item.poster_path,
      vote_average: item.vote_average,
      release_date: item.release_date || item.first_air_date,
      media_type: mediaType,
    });
    favBtn.classList.toggle('active', added);
    favBtn.querySelector('i').className = added ? 'fa-solid fa-check' : 'fa-solid fa-plus';
    showToast(added ? 'Agregado a Mi Lista' : 'Eliminado de Mi Lista');
    document.dispatchEvent(new CustomEvent('favorites:changed'));
  });

  return card;
}

function renderCardsInto(container, items) {
  container.innerHTML = '';
  if (!items || items.length === 0) {
    container.innerHTML = `<div class="empty-state"><i class="fa-solid fa-ghost"></i><p>No se encontraron resultados.</p></div>`;
    return;
  }
  items.forEach((item) => {
    if (!item.poster_path && !item.backdrop_path) return;
    container.appendChild(createMovieCard(item));
  });
}

function initNavbarScroll(selector = '.navbar') {
  const nav = document.querySelector(selector);
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll);
  onScroll();
}

function openModal(id) {
  document.getElementById(id)?.classList.add('active');
}
function closeModal(id) {
  document.getElementById(id)?.classList.remove('active');
}

// Busca el tráiler de YouTube de un título y lo reproduce en el modal global.
async function playTrailer(id, mediaType = 'movie') {
  const body = document.getElementById('trailerModalBody');
  if (!body) return;
  body.innerHTML = `<div class="spinner" style="margin:auto;"></div>`;
  openModal('trailerModal');
  try {
    const data = await tmdb.details(id, mediaType);
    const videos = data.videos?.results || [];
    const trailer =
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
      videos.find((v) => v.site === 'YouTube');
    if (!trailer) {
      body.innerHTML = `<div class="empty-state"><i class="fa-solid fa-video-slash"></i><p>No hay tráiler disponible para este título.</p></div>`;
      return;
    }
    body.innerHTML = `<iframe src="https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0" title="Tráiler" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
  } catch (err) {
    body.innerHTML = `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><p>No se pudo cargar el tráiler.</p></div>`;
  }
}

function closeTrailerModal() {
  closeModal('trailerModal');
  const body = document.getElementById('trailerModalBody');
  if (body) body.innerHTML = '';
}

// Activa el botón "ojo" de cualquier campo de contraseña marcado con .toggle-password.
function initPasswordToggles(scope = document) {
  scope.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.innerHTML = showing ? '<i class="fa-solid fa-eye"></i>' : '<i class="fa-solid fa-eye-slash"></i>';
    });
  });
}

// Pinta la foto de perfil del usuario en cualquier contenedor (navbar, página de perfil, etc.).
function paintAvatar(el, user) {
  if (!el) return;
  if (user && user.photo) {
    el.innerHTML = `<img src="${user.photo}" alt="${user.name}">`;
  } else {
    el.textContent = user ? user.name.charAt(0).toUpperCase() : 'U';
  }
}
