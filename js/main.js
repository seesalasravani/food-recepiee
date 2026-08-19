/* =========================================================
   main.js — shared utilities used on every page:
   theme toggle, navbar auth state, toast helper, small
   DOM helpers. Loaded on every page BEFORE page-specific JS.
   ========================================================= */

const STORAGE_KEYS = {
  USERS: 'foodie_users',
  SESSION: 'foodie_session',
  FAVORITES: 'foodie_favorites',
  USER_RECIPES: 'foodie_user_recipes',
  REVIEWS: 'foodie_reviews',
  THEME: 'foodie_theme'
};

/* ---------- generic localStorage helpers ---------- */
function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error('lsGet error for', key, e);
    return fallback;
  }
}
function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.error('lsSet error for', key, e);
    return false;
  }
}

/* ---------- session helpers ---------- */
function getSession() {
  return lsGet(STORAGE_KEYS.SESSION, null);
}
function isLoggedIn() {
  return !!getSession();
}
function getCurrentUser() {
  const session = getSession();
  if (!session) return null;
  const users = lsGet(STORAGE_KEYS.USERS, []);
  return users.find(u => u.email === session.email) || null;
}
function requireLogin(redirectTo) {
  if (!isLoggedIn()) {
    const target = redirectTo || 'login.html';
    window.location.href = target;
    return false;
  }
  return true;
}

/* ---------- toast helper (Bootstrap toasts) ---------- */
function ensureToastContainer() {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = 1080;
    document.body.appendChild(container);
  }
  return container;
}
function showToast(message, type = 'success') {
  const container = ensureToastContainer();
  const iconMap = { success: 'bi-check-circle-fill', danger: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' };
  const bgMap = { success: 'text-bg-success', danger: 'text-bg-danger', info: 'text-bg-secondary' };
  const el = document.createElement('div');
  el.className = `toast align-items-center ${bgMap[type] || bgMap.info} border-0`;
  el.setAttribute('role', 'alert');
  el.innerHTML = `
    <div class="d-flex">
      <div class="toast-body"><i class="bi ${iconMap[type] || iconMap.info} me-2"></i>${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
    </div>`;
  container.appendChild(el);
  const toast = new bootstrap.Toast(el, { delay: 3200 });
  toast.show();
  el.addEventListener('hidden.bs.toast', () => el.remove());
}

/* ---------- theme (dark / light) ---------- */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('.theme-toggle-btn i').forEach(icon => {
    icon.className = theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
  });
}
function initTheme() {
  const saved = lsGet(STORAGE_KEYS.THEME, 'light');
  applyTheme(saved);
  document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      lsSet(STORAGE_KEYS.THEME, next);
    });
  });
}

/* ---------- navbar auth-aware state ---------- */
function initNavbarAuthState() {
  const authArea = document.getElementById('navAuthArea');
  if (!authArea) return;
  const user = getCurrentUser();
  if (user) {
    authArea.innerHTML = `
      <div class="dropdown">
        <button class="icon-btn dropdown-toggle" style="border:none;" type="button" data-bs-toggle="dropdown" aria-expanded="false" title="Account">
          <i class="bi bi-person-circle fs-5"></i>
        </button>
        <ul class="dropdown-menu dropdown-menu-end shadow-sm">
          <li><h6 class="dropdown-header">Hi, ${escapeHtml(user.name.split(' ')[0])} 👋</h6></li>
          <li><a class="dropdown-item" href="profile.html"><i class="bi bi-person me-2"></i>Profile</a></li>
          <li><a class="dropdown-item" href="favorites.html"><i class="bi bi-heart me-2"></i>Favorites</a></li>
          <li><a class="dropdown-item" href="add-recipe.html"><i class="bi bi-plus-circle me-2"></i>Add Recipe</a></li>
          <li><hr class="dropdown-divider"></li>
          <li><button class="dropdown-item text-danger" id="logoutBtn"><i class="bi bi-box-arrow-right me-2"></i>Logout</button></li>
        </ul>
      </div>`;
    document.getElementById('logoutBtn').addEventListener('click', logoutUser);
  } else {
    authArea.innerHTML = `<a href="login.html" class="btn btn-basil btn-sm px-3">Login</a>`;
  }
}

function logoutUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  showToast('You have been logged out.', 'info');
  setTimeout(() => { window.location.href = 'login.html'; }, 600);
}

/* ---------- misc helpers ---------- */
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
function starMarkup(rating = 0) {
  const full = Math.round(rating);
  let html = '';
  for (let i = 1; i <= 5; i++) html += `<i class="bi ${i <= full ? 'bi-star-fill' : 'bi-star'}"></i>`;
  return html;
}
function setActiveNavLink() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-food .nav-link[data-page]').forEach(link => {
    if (link.dataset.page === page) link.classList.add('active');
  });
}
function setFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
}

/* ---------- init on every page ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbarAuthState();
  setActiveNavLink();
  setFooterYear();
});
