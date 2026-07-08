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

  // Devuelve el registro completo del usuario logueado (incluye foto).
  getCurrentUser() {
    const session = this.getSession();
    if (!session) return null;
    return this.getUsers().find((u) => u.email.toLowerCase() === session.email.toLowerCase()) || null;
  },

  // Actualiza nombre y/o foto (dataURL). Pasa photo:null para quitarla.
  updateProfile({ name, photo } = {}) {
    const session = this.getSession();
    if (!session) return { ok: false, error: 'No hay sesión activa.' };
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === session.email.toLowerCase());
    if (idx === -1) return { ok: false, error: 'Usuario no encontrado.' };

    if (name) users[idx].name = name;
    if (photo !== undefined) users[idx].photo = photo;
    this.saveUsers(users);
    localStorage.setItem(this.SESSION_KEY, JSON.stringify({ name: users[idx].name, email: users[idx].email }));
    return { ok: true };
  },

  changePassword(currentPassword, newPassword) {
    const session = this.getSession();
    if (!session) return { ok: false, error: 'No hay sesión activa.' };
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === session.email.toLowerCase());
    if (idx === -1) return { ok: false, error: 'Usuario no encontrado.' };
    if (users[idx].password !== this._encode(currentPassword)) {
      return { ok: false, error: 'La contraseña actual no es correcta.' };
    }
    users[idx].password = this._encode(newPassword);
    this.saveUsers(users);
    return { ok: true };
  },
};
