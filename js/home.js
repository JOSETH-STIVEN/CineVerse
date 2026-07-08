// ===== Lógica de la página principal (Home) =====

const ROW_DEFINITIONS = [
  { title: 'Tendencias de la semana', fetch: () => tmdb.trending('all', 'week') },
  { title: 'Películas populares', fetch: () => tmdb.popular('movie'), mediaType: 'movie' },
  { title: 'Series populares', fetch: () => tmdb.popular('tv'), mediaType: 'tv' },
  { title: 'Mejor valoradas', fetch: () => tmdb.topRated('movie'), mediaType: 'movie' },
  { title: 'Acción', fetch: () => tmdb.discover('movie', { with_genres: 28 }), mediaType: 'movie' },
  { title: 'Comedia', fetch: () => tmdb.discover('movie', { with_genres: 35 }), mediaType: 'movie' },
  { title: 'Terror', fetch: () => tmdb.discover('movie', { with_genres: 27 }), mediaType: 'movie' },
  { title: 'Animación', fetch: () => tmdb.discover('movie', { with_genres: 16 }), mediaType: 'movie' },
  { title: 'Documentales', fetch: () => tmdb.discover('movie', { with_genres: 99 }), mediaType: 'movie' },
];

const state = {
  heroItems: [],
  heroIndex: 0,
  heroTimer: null,
  explorePage: 1,
};

document.addEventListener('DOMContentLoaded', async () => {
  AUTH.requireAuth();
  const session = AUTH.getSession();
  if (session) {
    document.getElementById('avatarInitial').textContent = session.name.charAt(0).toUpperCase();
    document.getElementById('userNameLabel').textContent = session.name;
  }

  initNavbarScroll();
  initUserMenu();
  initHamburger();
  initSearch();
  initNavShortcuts();

  if (!hasValidApiKey()) {
    document.getElementById('apiWarning').innerHTML = `
      <div class="api-key-warning">
        <strong>Falta configurar tu API Key de TMDB.</strong>
        Abre <code>js/config.js</code> y reemplaza <code>TU_API_KEY_AQUI</code> por tu clave gratuita de
        <a href="https://www.themoviedb.org/settings/api" target="_blank" style="text-decoration:underline;">themoviedb.org</a>.
      </div>`;
    hidePageLoader();
    renderFavorites();
    return;
  }

  await Promise.all([initHero(), initRows(), initFilters()]);
  renderFavorites();
  document.addEventListener('favorites:changed', renderFavorites);
  hidePageLoader();
});

// ===== Navbar / menú de usuario =====
function initUserMenu() {
  const menu = document.getElementById('userMenu');
  document.getElementById('avatarBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('open');
  });
  document.addEventListener('click', () => menu.classList.remove('open'));
  document.getElementById('logoutBtn').addEventListener('click', () => AUTH.logout());
}

function initHamburger() {
  const links = document.querySelector('.nav-links');
  document.getElementById('hamburgerBtn').addEventListener('click', () => {
    links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
    links.style.position = 'absolute';
    links.style.top = 'var(--nav-height)';
    links.style.left = '0';
    links.style.right = '0';
    links.style.background = 'var(--bg)';
    links.style.flexDirection = 'column';
    links.style.padding = '1rem 4%';
  });
}

function initNavShortcuts() {
  document.getElementById('navInicio').addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.getElementById('navPeliculas').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('filterType').value = 'movie';
    document.getElementById('filterType').dispatchEvent(new Event('change'));
    document.getElementById('exploreSection').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('navSeries').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('filterType').value = 'tv';
    document.getElementById('filterType').dispatchEvent(new Event('change'));
    document.getElementById('exploreSection').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('navMiLista').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('favoritesSection').scrollIntoView({ behavior: 'smooth' });
  });
}

// ===== Buscador =====
function initSearch() {
  const box = document.getElementById('searchBox');
  const input = document.getElementById('searchInput');
  const toggleBtn = document.getElementById('searchToggle');

  toggleBtn.addEventListener('click', () => {
    box.classList.toggle('open');
    if (box.classList.contains('open')) input.focus();
    else { input.value = ''; exitSearchMode(); }
  });

  const runSearch = debounce(async (query) => {
    if (!query) { exitSearchMode(); return; }
    if (!hasValidApiKey()) return;
    try {
      const data = await tmdb.search(query);
      enterSearchMode();
      renderCardsInto(document.getElementById('searchGrid'), data.results);
    } catch (err) {
      showToast('Error al buscar. Intenta de nuevo.');
    }
  }, 450);

  input.addEventListener('input', (e) => runSearch(e.target.value.trim()));
}

function enterSearchMode() {
  document.getElementById('searchResultsSection').classList.remove('section-hidden');
  document.getElementById('rowsContainer').classList.add('section-hidden');
  document.getElementById('exploreSection').classList.add('section-hidden');
  document.getElementById('heroDynamic').classList.add('section-hidden');
}
function exitSearchMode() {
  document.getElementById('searchResultsSection').classList.add('section-hidden');
  document.getElementById('rowsContainer').classList.remove('section-hidden');
  document.getElementById('exploreSection').classList.remove('section-hidden');
  document.getElementById('heroDynamic').classList.remove('section-hidden');
}

// ===== Hero dinámico =====
async function initHero() {
  const hero = document.getElementById('heroDynamic');
  try {
    const data = await tmdb.trending('movie', 'day');
    state.heroItems = data.results.filter((m) => m.backdrop_path).slice(0, 5);
  } catch (err) {
    hero.innerHTML = `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><p>No se pudo cargar el contenido destacado.</p></div>`;
    return;
  }
  if (state.heroItems.length === 0) return;

  hero.innerHTML = `
    ${state.heroItems.map((item, i) => `
      <div class="hero-slide ${i === 0 ? 'active' : ''}" style="background-image:url('${imgUrl(item.backdrop_path, CONFIG.BACKDROP_SIZE)}')"></div>
    `).join('')}
    <div class="hero-content">
      <h1 id="heroTitle"></h1>
      <div class="hero-meta">
        <span class="match" id="heroRating"></span>
        <span id="heroYear"></span>
      </div>
      <p class="hero-overview" id="heroOverview"></p>
      <div class="hero-buttons">
        <button class="btn btn-light" id="heroPlayBtn"><i class="fa-solid fa-play"></i> Reproducir</button>
        <button class="btn btn-secondary" id="heroInfoBtn"><i class="fa-solid fa-circle-info"></i> Más información</button>
      </div>
    </div>
    <div class="hero-dots" id="heroDots">
      ${state.heroItems.map((_, i) => `<span class="${i === 0 ? 'active' : ''}" data-index="${i}"></span>`).join('')}
    </div>`;

  updateHeroContent(0);
  document.querySelectorAll('#heroDots span').forEach((dot) => {
    dot.addEventListener('click', () => setHeroSlide(parseInt(dot.dataset.index, 10)));
  });
  startHeroRotation();
}

function updateHeroContent(index) {
  const item = state.heroItems[index];
  document.getElementById('heroTitle').textContent = item.title || item.name;
  document.getElementById('heroRating').innerHTML = `<i class="fa-solid fa-star"></i> ${item.vote_average.toFixed(1)}`;
  document.getElementById('heroYear').textContent = formatYear(item.release_date);
  document.getElementById('heroOverview').textContent = truncate(item.overview, 200);

  const playBtn = document.getElementById('heroPlayBtn');
  const infoBtn = document.getElementById('heroInfoBtn');
  playBtn.onclick = () => playTrailer(item.id, 'movie');
  infoBtn.onclick = () => goToDetail(item.id, 'movie');
}

function setHeroSlide(index) {
  state.heroIndex = index;
  document.querySelectorAll('.hero-slide').forEach((el, i) => el.classList.toggle('active', i === index));
  document.querySelectorAll('#heroDots span').forEach((el, i) => el.classList.toggle('active', i === index));
  updateHeroContent(index);
}

function startHeroRotation() {
  clearInterval(state.heroTimer);
  state.heroTimer = setInterval(() => {
    setHeroSlide((state.heroIndex + 1) % state.heroItems.length);
  }, 8000);
}

// ===== Carruseles por categoría =====
async function initRows() {
  const container = document.getElementById('rowsContainer');
  const results = await Promise.allSettled(ROW_DEFINITIONS.map((row) => row.fetch()));

  results.forEach((result, i) => {
    if (result.status !== 'fulfilled') return;
    const row = ROW_DEFINITIONS[i];
    const items = result.value.results.filter((it) => it.poster_path);
    if (items.length === 0) return;

    const section = document.createElement('div');
    section.className = 'row-section';
    section.innerHTML = `
      <h2 class="row-title">${row.title}</h2>
      <div class="swiper swiper-row">
        <div class="swiper-wrapper"></div>
        <div class="swiper-button-next"></div>
        <div class="swiper-button-prev"></div>
      </div>`;
    const wrapper = section.querySelector('.swiper-wrapper');
    items.forEach((item) => {
      if (row.mediaType) item.media_type = row.mediaType;
      const slide = document.createElement('div');
      slide.className = 'swiper-slide';
      slide.appendChild(createMovieCard(item));
      wrapper.appendChild(slide);
    });
    container.appendChild(section);

    new Swiper(section.querySelector('.swiper-row'), {
      slidesPerView: 'auto',
      spaceBetween: 10,
      navigation: {
        nextEl: section.querySelector('.swiper-button-next'),
        prevEl: section.querySelector('.swiper-button-prev'),
      },
    });
  });
}

// ===== Filtros / Explorar catálogo =====
async function initFilters() {
  const typeSelect = document.getElementById('filterType');
  const genreSelect = document.getElementById('filterGenre');
  const sortSelect = document.getElementById('filterSort');
  const loadMoreBtn = document.getElementById('loadMoreBtn');

  async function loadGenres() {
    const data = await tmdb.genres(typeSelect.value);
    genreSelect.innerHTML = `<option value="">Todos los géneros</option>` +
      data.genres.map((g) => `<option value="${g.id}">${g.name}</option>`).join('');
  }

  async function loadResults(reset = true) {
    if (reset) { state.explorePage = 1; document.getElementById('exploreGrid').innerHTML = ''; }
    const data = await tmdb.discover(typeSelect.value, {
      with_genres: genreSelect.value || undefined,
      sort_by: sortSelect.value,
      page: state.explorePage,
    });
    const grid = document.getElementById('exploreGrid');
    data.results.forEach((item) => {
      item.media_type = typeSelect.value;
      if (item.poster_path) grid.appendChild(createMovieCard(item));
    });
  }

  typeSelect.addEventListener('change', async () => { await loadGenres(); await loadResults(true); });
  genreSelect.addEventListener('change', () => loadResults(true));
  sortSelect.addEventListener('change', () => loadResults(true));
  loadMoreBtn.addEventListener('click', () => { state.explorePage += 1; loadResults(false); });

  await loadGenres();
  await loadResults(true);
}

// ===== Mi Lista (favoritos) =====
function renderFavorites() {
  const favs = FAVORITES.getAll();
  const section = document.getElementById('favoritesSection');
  const grid = document.getElementById('favoritesGrid');
  if (favs.length === 0) {
    grid.innerHTML = `<div class="empty-state"><i class="fa-solid fa-heart-crack"></i><p>Tu lista está vacía. Agrega títulos con el botón "+" en cualquier tarjeta.</p></div>`;
    return;
  }
  renderCardsInto(grid, favs);
}
