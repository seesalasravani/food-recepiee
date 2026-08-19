/* =========================================================
   favorites.js — favorites.html page logic.
   Relies on helpers already defined in main.js and recipes.js
   (getAllRecipes, recipeCardHtml, bindFavoriteButtons, etc.)
   ========================================================= */

async function initFavoritesPage() {
  const grid = document.getElementById('favoritesGrid');
  if (!grid) return;

  if (!requireLogin('login.html?redirect=favorites.html')) return;

  grid.innerHTML = loadingStateHtml();
  const user = getCurrentUser();
  const favIds = getFavoriteIds(user.email);
  const all = await getAllRecipes();
  const favRecipes = all.filter(r => favIds.includes(r.id));

  const countLabel = document.getElementById('favCount');
  if (countLabel) countLabel.textContent = `${favRecipes.length} saved recipe${favRecipes.length !== 1 ? 's' : ''}`;

  if (!favRecipes.length) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="state-block">
          <i class="bi bi-heart"></i>
          <h5>No favorites yet</h5>
          <p class="muted">Tap the heart icon on any recipe to save it here for later.</p>
          <a href="recipes.html" class="btn btn-basil mt-2">Browse Recipes</a>
        </div>
      </div>`;
    return;
  }

  grid.innerHTML = favRecipes.map(recipeCardHtml).join('');
  bindFavoriteButtons(grid);

  // live-remove card from view when un-favorited
  grid.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setTimeout(() => {
        const stillFav = getFavoriteIds(getCurrentUser().email).includes(btn.dataset.favId);
        if (!stillFav) {
          const col = btn.closest('.recipe-col');
          col?.remove();
          const remaining = grid.querySelectorAll('.recipe-col').length;
          if (countLabel) countLabel.textContent = `${remaining} saved recipe${remaining !== 1 ? 's' : ''}`;
          if (!remaining) initFavoritesPage();
        }
      }, 50);
    });
  });
}

document.addEventListener('DOMContentLoaded', initFavoritesPage);
