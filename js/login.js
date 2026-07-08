// ===== Lógica de Login / Registro =====
document.addEventListener('DOMContentLoaded', () => {
  if (AUTH.getSession()) {
    window.location.href = 'home.html';
    return;
  }

  initPasswordToggles();

  const emailFromLanding = getQueryParam('email');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const authTitle = document.getElementById('authTitle');

  if (emailFromLanding) {
    document.getElementById('registerEmail').value = emailFromLanding;
    showRegisterView();
  } else {
    document.getElementById('loginEmail').value = '';
  }

  document.getElementById('showRegister').addEventListener('click', showRegisterView);
  document.getElementById('showLogin').addEventListener('click', showLoginView);

  function showRegisterView() {
    loginForm.style.display = 'none';
    registerForm.style.display = 'flex';
    document.getElementById('toggleToRegisterWrap').style.display = 'none';
    document.getElementById('toggleToLoginWrap').style.display = 'block';
    authTitle.textContent = 'Crear cuenta';
  }
  function showLoginView() {
    registerForm.style.display = 'none';
    loginForm.style.display = 'flex';
    document.getElementById('toggleToLoginWrap').style.display = 'none';
    document.getElementById('toggleToRegisterWrap').style.display = 'block';
    authTitle.textContent = 'Iniciar sesión';
  }

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const result = AUTH.login(email, password);
    const errorEl = document.getElementById('loginError');
    if (result.ok) {
      window.location.href = 'home.html';
    } else {
      errorEl.textContent = result.error;
      errorEl.classList.add('show');
    }
  });

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const result = AUTH.register(name, email, password);
    const errorEl = document.getElementById('registerError');
    if (result.ok) {
      window.location.href = 'home.html';
    } else {
      errorEl.textContent = result.error;
      errorEl.classList.add('show');
    }
  });
});
