// ===== Autenticación simulada con LocalStorage =====
// No hay backend: esto es solo para fines demostrativos/educativos.
const AUTH = {
  USERS_KEY: 'cineverse_users',
  SESSION_KEY: 'cineverse_session',

  _encode(pw) {
    return btoa(unescape(encodeURIComponent(pw)));
  },

  getUsers() {
    return JSON.parse(localStorage.getItem(this.USERS_KEY)) || [];
  },
  saveUsers(users) {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  },

  register(name, email, password) {
    const users = this.getUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: 'Ya existe una cuenta con este correo.' };
    }
    users.push({ name, email, password: this._encode(password) });
    this.saveUsers(users);
    return this.login(email, password);
  },

  login(email, password) {
    const users = this.getUsers();
    const user = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === this._encode(password)
    );
    if (!user) return { ok: false, error: 'Correo o contraseña incorrectos.' };
    localStorage.setItem(this.SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
    return { ok: true };
  },

  logout() {
    localStorage.removeItem(this.SESSION_KEY);
    window.location.href = 'login.html';
  },

  getSession() {
    return JSON.parse(localStorage.getItem(this.SESSION_KEY));
  },

  requireAuth() {
    if (!this.getSession()) window.location.href = 'login.html';
  },
};
