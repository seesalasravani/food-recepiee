/* =========================================================
   profile.js — profile.html page logic
   ========================================================= */

async function initProfilePage() {
  const wrap = document.getElementById('profileWrap');
  if (!wrap) return;
  if (!requireLogin('login.html?redirect=profile.html')) return;

  const user = getCurrentUser();
  const favIds = getFavoriteIds(user.email);
  const userRecipesStore = lsGet(STORAGE_KEYS.USER_RECIPES, {});
  const myRecipes = userRecipesStore[user.email] || [];

  document.getElementById('profileInitial').textContent = user.name.charAt(0).toUpperCase();
  document.getElementById('profileName').textContent = user.name;
  document.getElementById('profileEmail').textContent = user.email;
  document.getElementById('profileBio').textContent = user.bio || 'No bio added yet — tell other cooks about yourself!';
  document.getElementById('statFavorites').textContent = favIds.length;
  document.getElementById('statRecipes').textContent = myRecipes.length;
  document.getElementById('statJoined').textContent = user.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : '—';

  // edit form prefill
  document.getElementById('editName').value = user.name;
  document.getElementById('editBio').value = user.bio || '';

  document.getElementById('editProfileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const newName = document.getElementById('editName').value.trim();
    const newBio = document.getElementById('editBio').value.trim();
    if (newName.length < 2) { showToast('Please enter a valid name.', 'danger'); return; }

    const users = lsGet(STORAGE_KEYS.USERS, []);
    const idx = users.findIndex(u => u.email === user.email);
    if (idx >= 0) {
      users[idx].name = newName;
      users[idx].bio = newBio;
      lsSet(STORAGE_KEYS.USERS, users);
      showToast('Profile updated!', 'success');
      const modalEl = document.getElementById('editProfileModal');
      bootstrap.Modal.getInstance(modalEl)?.hide();
      initProfilePage();
      initNavbarAuthState();
    }
  });

  document.getElementById('profileLogoutBtn')?.addEventListener('click', logoutUser);

  // tabs content
  const all = await getAllRecipes();
  const favGrid = document.getElementById('profileFavGrid');
  const myGrid = document.getElementById('profileMyRecipesGrid');

  const favRecipes = all.filter(r => favIds.includes(r.id));
  favGrid.innerHTML = favRecipes.length
    ? favRecipes.map(recipeCardHtml).join('')
    : emptyStateHtml('No favorite recipes yet.', 'bi-heart');
  bindFavoriteButtons(favGrid);

  myGrid.innerHTML = myRecipes.length
    ? myRecipes.map(recipeCardHtml).join('')
    : emptyStateHtml('You haven\'t added any recipes yet.', 'bi-journal-plus');
  bindFavoriteButtons(myGrid);
}

document.addEventListener('DOMContentLoaded', initProfilePage);
