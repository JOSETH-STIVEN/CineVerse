// ===== Lógica de la Landing Page =====
document.addEventListener('DOMContentLoaded', async () => {
  initNavbarScroll('.landing-navbar');
  initFaq();
  initEmailForms();
  await setHeroBackground();
});

function initFaq() {
  document.querySelectorAll('.faq-item').forEach((item) => {
    item.querySelector('.faq-question').addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((i) => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
}

function initEmailForms() {
  ['emailForm', 'emailForm2'].forEach((formId) => {
    const form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.querySelector('input[type="email"]').value.trim();
      window.location.href = `login.html?email=${encodeURIComponent(email)}`;
    });
  });
}

async function setHeroBackground() {
  if (!hasValidApiKey()) return;
  try {
    const data = await tmdb.trending('movie', 'week');
    const pick = data.results.find((m) => m.backdrop_path);
    if (!pick) return;
    const hero = document.getElementById('heroLanding');
    hero.style.backgroundImage = `linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.3) 50%, rgba(20,20,20,1) 100%), url('${imgUrl(pick.backdrop_path, CONFIG.BACKDROP_SIZE)}')`;
    hero.classList.add('has-bg');
  } catch (err) {
    console.warn('No se pudo cargar el fondo dinámico:', err.message);
  }
}
