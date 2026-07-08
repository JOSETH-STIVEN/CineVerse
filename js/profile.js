// ===== Lógica de la página "Mi cuenta" =====
document.addEventListener('DOMContentLoaded', () => {
  AUTH.requireAuth();
  initPasswordToggles();
  initUserMenu();

  const user = AUTH.getCurrentUser();
  if (!user) return;

  document.getElementById('profileName').value = user.name;
  document.getElementById('profileEmail').value = user.email;
  paintNavAvatar(user);
  paintProfilePhoto(user);

  document.getElementById('changePhotoBtn').addEventListener('click', () => {
    document.getElementById('photoInput').click();
  });
  document.getElementById('photoInput').addEventListener('change', handlePhotoUpload);
  document.getElementById('removePhotoBtn').addEventListener('click', removePhoto);

  document.getElementById('profileInfoForm').addEventListener('submit', handleInfoSubmit);
  document.getElementById('passwordForm').addEventListener('submit', handlePasswordSubmit);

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

function paintNavAvatar(user) {
  paintAvatar(document.getElementById('avatarInitial'), user);
  document.getElementById('userNameLabel').textContent = user.name;
}

function paintProfilePhoto(user) {
  const el = document.getElementById('profilePhoto');
  if (user.photo) {
    el.innerHTML = `<img src="${user.photo}" alt="${user.name}">`;
  } else {
    el.textContent = user.name.charAt(0).toUpperCase();
  }
}

async function handlePhotoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('Selecciona un archivo de imagen válido.');
    return;
  }
  try {
    const dataUrl = await resizeImageToDataUrl(file, 300, 300);
    AUTH.updateProfile({ photo: dataUrl });
    const user = AUTH.getCurrentUser();
    paintProfilePhoto(user);
    paintNavAvatar(user);
    showToast('Foto de perfil actualizada.');
  } catch (err) {
    showToast('No se pudo procesar la imagen.');
  } finally {
    e.target.value = '';
  }
}

function removePhoto() {
  AUTH.updateProfile({ photo: null });
  const user = AUTH.getCurrentUser();
  paintProfilePhoto(user);
  paintNavAvatar(user);
  showToast('Foto de perfil eliminada.');
}

function handleInfoSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('profileName').value.trim();
  const errorEl = document.getElementById('profileInfoError');
  const successEl = document.getElementById('profileInfoSuccess');
  errorEl.classList.remove('show');
  successEl.classList.remove('show');

  if (name.length < 2) {
    errorEl.textContent = 'El nombre debe tener al menos 2 caracteres.';
    errorEl.classList.add('show');
    return;
  }

  const result = AUTH.updateProfile({ name });
  if (result.ok) {
    successEl.textContent = 'Perfil actualizado correctamente.';
    successEl.classList.add('show');
    paintNavAvatar(AUTH.getCurrentUser());
  } else {
    errorEl.textContent = result.error;
    errorEl.classList.add('show');
  }
}

function handlePasswordSubmit(e) {
  e.preventDefault();
  const current = document.getElementById('currentPassword').value;
  const next = document.getElementById('newPassword').value;
  const confirm = document.getElementById('confirmPassword').value;
  const errorEl = document.getElementById('passwordError');
  const successEl = document.getElementById('passwordSuccess');
  errorEl.classList.remove('show');
  successEl.classList.remove('show');

  if (next !== confirm) {
    errorEl.textContent = 'Las contraseñas nuevas no coinciden.';
    errorEl.classList.add('show');
    return;
  }

  const result = AUTH.changePassword(current, next);
  if (result.ok) {
    successEl.textContent = 'Contraseña actualizada correctamente.';
    successEl.classList.add('show');
    e.target.reset();
  } else {
    errorEl.textContent = result.error;
    errorEl.classList.add('show');
  }
}

// Redimensiona la imagen en un canvas antes de convertirla a dataURL,
// para no llenar el LocalStorage con fotos de varios MB.
function resizeImageToDataUrl(file, maxW, maxH) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxW / width, maxH / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
