// ===== Lógica de la página de Detalle =====
document.addEventListener('DOMContentLoaded', async () => {
  AUTH.requireAuth();
  const session = AUTH.getSession();
  if (session) {
    document.getElementById('avatarInitial').textContent = session.name.charAt(0).toUpperCase();
    document.getElementById('userNameLabel').textContent = session.name;
  }
  initNavbarScroll();
  initUserMenu();

  const id = getQueryParam('id');
  const mediaType = getQueryParam('type') || 'movie';

  if (!id || !hasValidApiKey()) {
    hidePageLoader();
    return;
  }

  try {
    const data = await tmdb.details(id, mediaType);
    renderDetail(data, mediaType);
  } catch (err) {
    document.getElementById('detailTitle').textContent = 'No se pudo cargar este título.';
  }
  hidePageLoader();
});

function initUserMenu() {
  const menu = document.getElementById('userMenu');
  document.getElementById('avatarBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('open');
  });
  document.addEventListener('click', () => menu.classList.remove('open'));
  document.getElementById('logoutBtn').addEventListener('click', () => AUTH.logout());
}

function renderDetail(data, mediaType) {
  const title = data.title || data.name;
  const releaseDate = data.release_date || data.first_air_date;
  const runtimeMinutes = mediaType === 'movie' ? data.runtime : (data.episode_run_time && data.episode_run_time[0]);

  document.title = `${title} — CineVerse`;
  document.getElementById('detailHero').style.backgroundImage =
    `url('${imgUrl(data.backdrop_path || data.poster_path, CONFIG.BACKDROP_SIZE)}')`;
  document.getElementById('detailPoster').src = imgUrl(data.poster_path);
  document.getElementById('detailPoster').alt = title;
  document.getElementById('detailTitle').textContent = title;
  document.getElementById('detailTagline').textContent = data.tagline || '';
  document.getElementById('detailRating').innerHTML = `<i class="fa-solid fa-star"></i> ${data.vote_average ? data.vote_average.toFixed(1) : 'N/A'}`;
  document.getElementById('detailYear').textContent = formatYear(releaseDate);
  document.getElementById('detailRuntime').textContent = formatRuntime(runtimeMinutes);
  document.getElementById('detailGenres').innerHTML =
    (data.genres || []).map((g) => `<span class="genre-pill">${g.name}</span>`).join('');
  document.getElementById('detailOverview').textContent = data.overview || 'Sin descripción disponible.';

  document.getElementById('playTrailerBtn').addEventListener('click', () => playTrailer(data.id, mediaType));

  setupFavoriteButton(data, mediaType);
  renderCast(data.credits);
  renderSimilar(data.similar, mediaType);

  if (getQueryParam('autoplay') === 'true') playTrailer(data.id, mediaType);
}

function setupFavoriteButton(data, mediaType) {
  const btn = document.getElementById('favToggleBtn');
  const title = data.title || data.name;
  const movieObj = {
    id: data.id,
    title,
    poster_path: data.poster_path,
    vote_average: data.vote_average,
    release_date: data.release_date || data.first_air_date,
    media_type: mediaType,
  };

  function paint() {
    const active = FAVORITES.isFavorite(data.id);
    btn.innerHTML = active
      ? `<i class="fa-solid fa-check"></i> En Mi Lista`
      : `<i class="fa-solid fa-plus"></i> Mi Lista`;
  }
  paint();

  btn.addEventListener('click', () => {
    const added = FAVORITES.toggle(movieObj);
    paint();
    showToast(added ? 'Agregado a Mi Lista' : 'Eliminado de Mi Lista');
    document.dispatchEvent(new CustomEvent('favorites:changed'));
  });
}

function renderCast(credits) {
  const row = document.getElementById('castRow');
  const cast = (credits?.cast || []).slice(0, 12);
  if (cast.length === 0) {
    row.innerHTML = `<p style="color:var(--text-muted);">No hay información de reparto disponible.</p>`;
    return;
  }
  row.innerHTML = cast.map((person) => `
    <div class="cast-card">
      <img src="${person.profile_path ? imgUrl(person.profile_path, 'w200') : 'assets/img/no-poster.svg'}" alt="${person.name}" loading="lazy">
      <p class="name">${person.name}</p>
      <p class="character">${person.character || ''}</p>
    </div>
  `).join('');
}

function renderSimilar(similar, mediaType) {
  const wrapper = document.getElementById('similarWrapper');
  const items = (similar?.results || []).filter((it) => it.poster_path);
  const section = document.querySelector('.similar-section');
  if (items.length === 0) {
    section.style.display = 'none';
    return;
  }
  items.forEach((item) => {
    item.media_type = mediaType;
    const slide = document.createElement('div');
    slide.className = 'swiper-slide';
    slide.style.width = '200px';
    slide.appendChild(createMovieCard(item));
    wrapper.appendChild(slide);
  });

  new Swiper('#similarSwiper', {
    slidesPerView: 'auto',
    spaceBetween: 10,
    navigation: {
      nextEl: '#similarSwiper .swiper-button-next',
      prevEl: '#similarSwiper .swiper-button-prev',
    },
  });
}
