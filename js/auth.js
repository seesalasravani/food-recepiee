/* =========================================================
   auth.js — signup + login validation and localStorage-based
   session handling. Included only on login.html / signup.html
   (protected-page guards live inline on the pages that need
   them, using requireLogin() from main.js).
   ========================================================= */

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return score; // 0-5
}

/* ---------- SIGNUP ---------- */
function initSignupForm() {
  const form = document.getElementById('signupForm');
  if (!form) return;

  const pwInput = document.getElementById('signupPassword');
  const strengthBar = document.getElementById('strengthBar');
  if (pwInput && strengthBar) {
    pwInput.addEventListener('input', () => {
      const score = passwordStrength(pwInput.value);
      const pct = (score / 5) * 100;
      strengthBar.style.width = pct + '%';
      strengthBar.style.background = score <= 2 ? 'var(--paprika)' : score <= 3 ? 'var(--saffron-dark)' : 'var(--basil)';
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.classList.add('was-validated');

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('signupConfirm').value;

    let valid = true;

    if (name.length < 2) {
      setFieldError('signupName', 'Please enter your full name.');
      valid = false;
    } else setFieldValid('signupName');

    if (!isValidEmail(email)) {
      setFieldError('signupEmail', 'Please enter a valid email address.');
      valid = false;
    } else setFieldValid('signupEmail');

    if (!password || password.length < 6) {
      setFieldError('signupPassword', 'Password must be at least 6 characters.');
      valid = false;
    } else setFieldValid('signupPassword');

    if (confirm !== password || !confirm) {
      setFieldError('signupConfirm', 'Passwords do not match.');
      valid = false;
    } else setFieldValid('signupConfirm');

    if (!valid) return;

    const users = lsGet(STORAGE_KEYS.USERS, []);
    if (users.some(u => u.email === email)) {
      setFieldError('signupEmail', 'An account with this email already exists.');
      showToast('This email is already registered. Try logging in.', 'danger');
      return;
    }

    const newUser = {
      id: 'u_' + Date.now(),
      name,
      email,
      password, // plain-text is fine for this front-end-only demo project
      bio: '',
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    lsSet(STORAGE_KEYS.USERS, users);

    showToast('Account created! Redirecting to login…', 'success');
    form.reset();
    setTimeout(() => { window.location.href = 'login.html'; }, 1200);
  });
}

/* ---------- LOGIN ---------- */
function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    const remember = document.getElementById('rememberMe')?.checked;
    const errorBox = document.getElementById('loginError');

    const users = lsGet(STORAGE_KEYS.USERS, []);
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      if (errorBox) {
        errorBox.classList.remove('d-none');
        errorBox.textContent = 'Incorrect email or password. Please try again.';
      }
      showToast('Login failed — check your credentials.', 'danger');
      return;
    }

    if (errorBox) errorBox.classList.add('d-none');
    lsSet(STORAGE_KEYS.SESSION, { email: user.email, remember: !!remember, loggedInAt: Date.now() });
    showToast(`Welcome back, ${user.name.split(' ')[0]}!`, 'success');

    const params = new URLSearchParams(window.location.search);
    const redirect = params.get('redirect') || 'index.html';
    setTimeout(() => { window.location.href = redirect; }, 700);
  });
}

/* ---------- field validation helpers ---------- */
function setFieldError(id, message) {
  const field = document.getElementById(id);
  if (!field) return;
  field.classList.add('is-invalid');
  field.classList.remove('is-valid');
  const feedback = field.parentElement.querySelector('.invalid-feedback') || field.closest('.mb-3')?.querySelector('.invalid-feedback');
  if (feedback) feedback.textContent = message;
}
function setFieldValid(id) {
  const field = document.getElementById(id);
  if (!field) return;
  field.classList.remove('is-invalid');
  field.classList.add('is-valid');
}

/* ---------- toggle password visibility ---------- */
function initPasswordToggles() {
  document.querySelectorAll('.pw-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const isPw = input.type === 'password';
      input.type = isPw ? 'text' : 'password';
      btn.querySelector('i').className = isPw ? 'bi bi-eye-slash' : 'bi bi-eye';
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initSignupForm();
  initLoginForm();
  initPasswordToggles();

  // If already logged in, redirecting away from login/signup avoids confusion
  if ((document.getElementById('loginForm') || document.getElementById('signupForm')) && isLoggedIn()) {
    // allow the page to render normally; no forced redirect so users can still switch accounts.
  }
});
