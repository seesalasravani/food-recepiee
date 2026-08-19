/* =========================================================
   recipes.js — recipe data layer + rendering.
   - DUMMY_RECIPES: always-available fallback data
  - fetchApiRecipes(): pulls from TheMealDB (free, no key)
   - getAllRecipes(): merges dummy + api + user-added, cached
   - render helpers for cards used on index / recipes / favorites
   - full logic for the recipe-details page (ingredients,
     steps, favorites, ratings & reviews)
   ========================================================= */

const MEALDB_BASE = 'https://www.themealdb.com/api/json/v1/1';
const MEALDB_IMAGE_BASE = 'https://www.themealdb.com/images/media/meals/';
const DEFAULT_RECIPE_IMAGE = `${MEALDB_IMAGE_BASE}rwuyqx1511383174.jpg`;
const CATEGORY_RECIPE_IMAGES = {
  Breakfast: `${MEALDB_IMAGE_BASE}rwuyqx1511383174.jpg`,
  Lunch: `${MEALDB_IMAGE_BASE}1549542994.jpg`,
  Dinner: `${MEALDB_IMAGE_BASE}xxrxux1503070723.jpg`,
  Vegetarian: `${MEALDB_IMAGE_BASE}z458v91763817681.jpg`,
  Dessert: `${MEALDB_IMAGE_BASE}swttys1511385853.jpg`,
  Snacks: `${MEALDB_IMAGE_BASE}ypxvwv1505333929.jpg`,
  Drinks: `${MEALDB_IMAGE_BASE}pjbaq11784731571.jpg`
};

function recipeImage(category = 'Dinner') {
  return CATEGORY_RECIPE_IMAGES[category] || DEFAULT_RECIPE_IMAGE;
}

/* ---------- Dummy fallback recipes ---------- */
const DUMMY_RECIPES = [
  { id: 'd1', source: 'dummy', name: 'Fluffy Buttermilk Pancakes', image: `${MEALDB_IMAGE_BASE}rwuyqx1511383174.jpg`, category: 'Breakfast', cuisine: 'American', cookTime: 20, difficulty: 'Easy', servings: 4, rating: 4.6,
    ingredients: ['2 cups all-purpose flour', '2 tbsp sugar', '2 tsp baking powder', '1/2 tsp salt', '2 eggs', '1 3/4 cups buttermilk', '1/4 cup melted butter'],
    instructions: ['Whisk the dry ingredients together in a large bowl.', 'In another bowl, beat eggs, buttermilk and melted butter.', 'Pour wet mix into dry mix and stir until just combined — a few lumps are fine.', 'Heat a lightly greased griddle over medium heat.', 'Pour 1/4 cup batter per pancake; flip once bubbles form on top.', 'Serve warm with syrup and fresh berries.'] },
  { id: 'd2', source: 'dummy', name: 'Avocado Toast with Poached Egg', image: `${MEALDB_IMAGE_BASE}1549542994.jpg`, category: 'Breakfast', cuisine: 'Modern', cookTime: 15, difficulty: 'Easy', servings: 2, rating: 4.4,
    ingredients: ['2 slices sourdough bread', '1 ripe avocado', '2 eggs', '1 tsp vinegar', 'Chili flakes', 'Salt & pepper'],
    instructions: ['Toast the sourdough until golden.', 'Mash the avocado with salt, pepper and a squeeze of lemon.', 'Bring water to a gentle simmer, add vinegar, and poach eggs for 3 minutes.', 'Spread avocado on toast, top with poached egg.', 'Finish with chili flakes and cracked pepper.'] },
  { id: 'd3', source: 'dummy', name: 'Classic Grilled Chicken Caesar Salad', image: `${MEALDB_IMAGE_BASE}1549542994.jpg`, category: 'Lunch', cuisine: 'Italian', cookTime: 25, difficulty: 'Medium', servings: 3, rating: 4.5,
    ingredients: ['2 chicken breasts', 'Romaine lettuce', '1/2 cup parmesan', 'Croutons', 'Caesar dressing'],
    instructions: ['Season and grill chicken breasts until cooked through, then slice.', 'Toss chopped romaine with caesar dressing and half the parmesan.', 'Top with sliced chicken, croutons and remaining parmesan.', 'Serve immediately.'] },
  { id: 'd4', source: 'dummy', name: 'Spicy Chickpea Buddha Bowl', image: `${MEALDB_IMAGE_BASE}z458v91763817681.jpg`, category: 'Vegetarian', cuisine: 'Fusion', cookTime: 30, difficulty: 'Easy', servings: 2, rating: 4.7,
    ingredients: ['1 can chickpeas', '1 cup quinoa', '1 sweet potato', 'Spinach', 'Tahini', 'Smoked paprika'],
    instructions: ['Roast cubed sweet potato and spiced chickpeas at 200°C for 25 minutes.', 'Cook quinoa according to package directions.', 'Assemble bowls with quinoa, roasted veg and fresh spinach.', 'Drizzle with tahini dressing before serving.'] },
  { id: 'd5', source: 'dummy', name: 'One-Pot Creamy Mushroom Risotto', image: `${MEALDB_IMAGE_BASE}xxrxux1503070723.jpg`, category: 'Dinner', cuisine: 'Italian', cookTime: 40, difficulty: 'Medium', servings: 4, rating: 4.8,
    ingredients: ['1.5 cups arborio rice', '300g mushrooms', '1L vegetable stock', '1/2 cup white wine', 'Parmesan', 'Butter'],
    instructions: ['Sauté mushrooms in butter until golden; set aside.', 'Toast rice for a minute, then deglaze with wine.', 'Add warm stock one ladle at a time, stirring until absorbed.', 'Once rice is creamy and al dente, fold in mushrooms and parmesan.', 'Rest for 2 minutes before serving.'] },
  { id: 'd6', source: 'dummy', name: 'Smoky Paprika Beef Tacos', image: `${MEALDB_IMAGE_BASE}ypxvwv1505333929.jpg`, category: 'Dinner', cuisine: 'Mexican', cookTime: 35, difficulty: 'Medium', servings: 4, rating: 4.6,
    ingredients: ['500g ground beef', 'Smoked paprika', 'Cumin', 'Corn tortillas', 'Lime', 'Fresh cilantro', 'Diced onion'],
    instructions: ['Brown beef with paprika, cumin and a pinch of salt.', 'Warm tortillas on a dry skillet.', 'Fill tortillas with beef, onion and cilantro.', 'Finish with a squeeze of lime.'] },
  { id: 'd7', source: 'dummy', name: 'Molten Chocolate Lava Cake', image: `${MEALDB_IMAGE_BASE}f9qog11784574376.jpg`, category: 'Dessert', cuisine: 'French', cookTime: 25, difficulty: 'Hard', servings: 4, rating: 4.9,
    ingredients: ['200g dark chocolate', '200g butter', '4 eggs', '100g sugar', '60g flour'],
    instructions: ['Melt chocolate and butter together until smooth.', 'Whisk eggs and sugar until pale and thick.', 'Fold in melted chocolate, then flour.', 'Divide into buttered ramekins and bake at 200°C for 11-12 minutes.', 'Turn out immediately and serve with vanilla ice cream.'] },
  { id: 'd8', source: 'dummy', name: 'No-Bake Strawberry Cheesecake Cups', image: `${MEALDB_IMAGE_BASE}swttys1511385853.jpg`, category: 'Dessert', cuisine: 'American', cookTime: 20, difficulty: 'Easy', servings: 6, rating: 4.5,
    ingredients: ['250g cream cheese', '1 cup whipped cream', '1/2 cup sugar', 'Digestive biscuits', 'Fresh strawberries'],
    instructions: ['Crush biscuits and press into the base of small cups.', 'Beat cream cheese and sugar until smooth, fold in whipped cream.', 'Pipe over the biscuit base and chill for 2 hours.', 'Top with sliced strawberries before serving.'] },
  { id: 'd9', source: 'dummy', name: 'Crispy Baked Sweet Potato Fries', image: `${MEALDB_IMAGE_BASE}xj9sa81764788866.jpg`, category: 'Snacks', cuisine: 'American', cookTime: 30, difficulty: 'Easy', servings: 3, rating: 4.3,
    ingredients: ['2 large sweet potatoes', '2 tbsp cornstarch', 'Olive oil', 'Smoked paprika', 'Salt'],
    instructions: ['Cut sweet potatoes into even wedges.', 'Toss with cornstarch, oil, paprika and salt.', 'Spread in a single layer on a baking tray.', 'Bake at 220°C for 25-30 minutes, flipping halfway.'] },
  { id: 'd10', source: 'dummy', name: 'Homemade Loaded Nachos', image: `${MEALDB_IMAGE_BASE}ypxvwv1505333929.jpg`, category: 'Snacks', cuisine: 'Mexican', cookTime: 20, difficulty: 'Easy', servings: 4, rating: 4.4,
    ingredients: ['Tortilla chips', '1 cup shredded cheese', 'Black beans', 'Jalapeños', 'Sour cream', 'Salsa'],
    instructions: ['Spread tortilla chips on a baking tray.', 'Scatter cheese, beans and jalapeños evenly.', 'Bake at 200°C until cheese melts, about 8 minutes.', 'Top with sour cream and salsa before serving.'] },
  { id: 'd11', source: 'dummy', name: 'Iced Mango Turmeric Smoothie', image: `${MEALDB_IMAGE_BASE}pjbaq11784731571.jpg`, category: 'Drinks', cuisine: 'Fusion', cookTime: 10, difficulty: 'Easy', servings: 2, rating: 4.6,
    ingredients: ['1.5 cups frozen mango', '1 banana', '1 cup coconut milk', '1/2 tsp turmeric', 'Honey'],
    instructions: ['Add all ingredients to a blender.', 'Blend until smooth and creamy.', 'Taste and adjust sweetness with honey.', 'Pour over ice and serve immediately.'] },
  { id: 'd12', source: 'dummy', name: 'Spiced Masala Chai', image: `${MEALDB_IMAGE_BASE}pjbaq11784731571.jpg`, category: 'Drinks', cuisine: 'Indian', cookTime: 15, difficulty: 'Easy', servings: 2, rating: 4.7,
    ingredients: ['2 cups water', '1 cup milk', '2 tbsp black tea leaves', 'Cardamom, cinnamon, ginger', 'Sugar to taste'],
    instructions: ['Simmer water with crushed spices for 5 minutes.', 'Add tea leaves and simmer for 2 more minutes.', 'Pour in milk and bring to a gentle boil.', 'Strain into cups and sweeten to taste.'] }
];

/* ---------- caches ---------- */
let _apiCache = null;
let _allCache = null;

/* ---------- normalize TheMealDB record into our shape ---------- */
function normalizeMeal(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ing && ing.trim()) ingredients.push(`${measure ? measure.trim() + ' ' : ''}${ing.trim()}`);
  }
  const instructions = (meal.strInstructions || '')
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);

  return {
    id: 'api-' + meal.idMeal,
    source: 'api',
    name: meal.strMeal,
    image: meal.strMealThumb,
    category: meal.strCategory || 'Dinner',
    cuisine: meal.strArea || 'International',
    cookTime: 30,
    difficulty: 'Medium',
    servings: 4,
    rating: 4.2,
    ingredients,
    instructions: instructions.length ? instructions : ['Instructions not provided — use your favourite technique for this dish!']
  };
}

/* ---------- fetch from TheMealDB with graceful fallback ---------- */
async function fetchApiRecipes() {
  if (_apiCache) return _apiCache;
  try {
    const letters = ['c', 'b', 'p']; // a few starting letters to get a decent spread
    const requests = letters.map(l => fetch(`${MEALDB_BASE}/search.php?f=${l}`).then(r => {
      if (!r.ok) throw new Error('API response not OK');
      return r.json();
    }));
    const results = await Promise.all(requests);
    const meals = results.flatMap(r => r.meals || []);
    _apiCache = meals.slice(0, 18).map(normalizeMeal);
    return _apiCache;
  } catch (err) {
    console.warn('Recipe API unavailable, falling back to dummy data only.', err);
    _apiCache = [];
    return _apiCache;
  }
}

function getUserRecipes() {
  const store = lsGet(STORAGE_KEYS.USER_RECIPES, {});
  return Object.values(store).flat();
}

/** Merge dummy + API + user recipes into one array (cached after first call). */
async function getAllRecipes(forceRefresh = false) {
  if (_allCache && !forceRefresh) return _allCache;
  const apiRecipes = await fetchApiRecipes();
  _allCache = [...DUMMY_RECIPES, ...apiRecipes, ...getUserRecipes()];
  return _allCache;
}

function findRecipeById(id) {
  return _allCache ? _allCache.find(r => r.id === id) : null;
}

/* ---------- favorites helpers (shared with favorites.js) ---------- */
function getFavoriteIds(email) {
  const all = lsGet(STORAGE_KEYS.FAVORITES, {});
  return all[email] || [];
}
function isFavorite(recipeId) {
  const user = getCurrentUser();
  if (!user) return false;
  return getFavoriteIds(user.email).includes(recipeId);
}
function toggleFavorite(recipeId) {
  const user = getCurrentUser();
  if (!user) {
    showToast('Please login to save favorites.', 'info');
    setTimeout(() => window.location.href = 'login.html', 700);
    return false;
  }
  const all = lsGet(STORAGE_KEYS.FAVORITES, {});
  const list = all[user.email] || [];
  const idx = list.indexOf(recipeId);
  let nowFavorite;
  if (idx >= 0) { list.splice(idx, 1); nowFavorite = false; }
  else { list.push(recipeId); nowFavorite = true; }
  all[user.email] = list;
  lsSet(STORAGE_KEYS.FAVORITES, all);
  showToast(nowFavorite ? 'Added to favorites ❤️' : 'Removed from favorites', nowFavorite ? 'success' : 'info');
  return nowFavorite;
}

/* ---------- card rendering ---------- */
function recipeCardHtml(r) {
  const fav = isFavorite(r.id);
  return `
  <div class="col-sm-6 col-lg-4 col-xl-3 recipe-col" data-category="${escapeHtml(r.category)}" data-difficulty="${escapeHtml(r.difficulty)}" data-cuisine="${escapeHtml(r.cuisine)}" data-time="${r.cookTime}" data-name="${escapeHtml(r.name.toLowerCase())}" data-rating="${r.rating}">
    <div class="recipe-card">
      <div class="thumb-wrap">
        <a href="recipe-details.html?id=${encodeURIComponent(r.id)}">
          <img src="${r.image || recipeImage(r.category)}" alt="${escapeHtml(r.name)}" loading="lazy" onerror="this.onerror=null;this.src='${recipeImage(r.category)}'">
        </a>
        <span class="cat-badge">${escapeHtml(r.category)}</span>
        <button class="fav-btn ${fav ? 'active' : ''}" data-fav-id="${r.id}" title="Save to favorites">
          <i class="bi ${fav ? 'bi-heart-fill' : 'bi-heart'}"></i>
        </button>
      </div>
      <div class="body">
        <h3><a href="recipe-details.html?id=${encodeURIComponent(r.id)}" class="text-decoration-none" style="color:inherit;">${escapeHtml(r.name)}</a></h3>
        <div class="stars">${starMarkup(r.rating)} <span class="muted">(${r.rating.toFixed ? r.rating.toFixed(1) : r.rating})</span></div>
        <div class="meta">
          <span><i class="bi bi-clock"></i> ${r.cookTime} min</span>
          <span><i class="bi bi-bar-chart"></i> ${escapeHtml(r.difficulty)}</span>
          <span><i class="bi bi-egg-fried"></i> ${escapeHtml(r.cuisine)}</span>
        </div>
        <a href="recipe-details.html?id=${encodeURIComponent(r.id)}" class="btn btn-outline-basil btn-sm mt-2">View Recipe</a>
      </div>
    </div>
  </div>`;
}

function bindFavoriteButtons(container) {
  container.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.dataset.favId;
      const nowFav = toggleFavorite(id);
      if (getCurrentUser()) {
        btn.classList.toggle('active', nowFav);
        btn.querySelector('i').className = `bi ${nowFav ? 'bi-heart-fill' : 'bi-heart'}`;
      }
    });
  });
}

/* =========================================================
   PAGE: index.html — popular recipes preview + category filter links
   ========================================================= */
async function initHomeRecipes() {
  const grid = document.getElementById('popularRecipesGrid');
  if (!grid) return;
  grid.innerHTML = loadingStateHtml();
  const all = await getAllRecipes();
  const popular = [...all].sort((a, b) => b.rating - a.rating).slice(0, 8);
  grid.innerHTML = popular.map(recipeCardHtml).join('');
  bindFavoriteButtons(grid);
}

function loadingStateHtml() {
  return `<div class="col-12 text-center py-5"><div class="spinner-food"></div><p class="muted mt-3">Fetching tasty ideas…</p></div>`;
}
function emptyStateHtml(message, icon = 'bi-emoji-frown') {
  return `<div class="col-12"><div class="state-block"><i class="bi ${icon}"></i><h5>${message}</h5></div></div>`;
}

/* =========================================================
   PAGE: recipes.html — full listing with search / filter / sort
   ========================================================= */
let _listingState = { search: '', category: 'all', cuisine: 'all', difficulty: 'all', time: 'all', sort: 'rating-desc', visibleCount: 8 };

async function initRecipeListing() {
  const grid = document.getElementById('recipesGrid');
  if (!grid) return;

  grid.innerHTML = loadingStateHtml();
  const all = await getAllRecipes();

  // pre-fill search from URL (?search= or ?category=)
  const params = new URLSearchParams(window.location.search);
  if (params.get('search')) {
    _listingState.search = params.get('search');
    const searchInput = document.getElementById('recipeSearchInput');
    if (searchInput) searchInput.value = _listingState.search;
  }
  if (params.get('category')) {
    _listingState.category = params.get('category');
  }

  populateFilterOptions(all);
  syncFilterControlsToState();
  renderListing(all);

  document.getElementById('recipeSearchInput')?.addEventListener('input', (e) => {
    _listingState.search = e.target.value;
    _listingState.visibleCount = 8;
    renderListing(all);
  });
  document.querySelectorAll('[data-filter-type]').forEach(el => {
    el.addEventListener('change', (e) => {
      _listingState[e.target.dataset.filterType] = e.target.value;
      _listingState.visibleCount = 8;
      renderListing(all);
    });
  });
  document.getElementById('sortSelect')?.addEventListener('change', (e) => {
    _listingState.sort = e.target.value;
    renderListing(all);
  });
  document.getElementById('clearFiltersBtn')?.addEventListener('click', () => {
    _listingState = { search: '', category: 'all', cuisine: 'all', difficulty: 'all', time: 'all', sort: 'rating-desc', visibleCount: 8 };
    syncFilterControlsToState();
    const searchInput = document.getElementById('recipeSearchInput');
    if (searchInput) searchInput.value = '';
    renderListing(all);
  });
  document.getElementById('loadMoreBtn')?.addEventListener('click', () => {
    _listingState.visibleCount += 8;
    renderListing(all);
  });
}

function populateFilterOptions(all) {
  const categorySelect = document.getElementById('categoryFilter');
  const cuisineSelect = document.getElementById('cuisineFilter');
  if (categorySelect && categorySelect.options.length <= 1) {
    [...new Set(all.map(r => r.category))].sort().forEach(cat => {
      categorySelect.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`);
    });
  }
  if (cuisineSelect && cuisineSelect.options.length <= 1) {
    [...new Set(all.map(r => r.cuisine))].sort().forEach(c => {
      cuisineSelect.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`);
    });
  }
}

function syncFilterControlsToState() {
  const map = { category: 'categoryFilter', cuisine: 'cuisineFilter', difficulty: 'difficultyFilter', time: 'timeFilter', sort: 'sortSelect' };
  Object.entries(map).forEach(([stateKey, id]) => {
    const el = document.getElementById(id);
    if (el) el.value = _listingState[stateKey];
  });
}

function renderListing(all) {
  const grid = document.getElementById('recipesGrid');
  const countLabel = document.getElementById('resultCount');
  let filtered = all.filter(r => {
    const s = _listingState.search.trim().toLowerCase();
    if (s && !r.name.toLowerCase().includes(s)) return false;
    if (_listingState.category !== 'all' && r.category !== _listingState.category) return false;
    if (_listingState.cuisine !== 'all' && r.cuisine !== _listingState.cuisine) return false;
    if (_listingState.difficulty !== 'all' && r.difficulty !== _listingState.difficulty) return false;
    if (_listingState.time !== 'all') {
      if (_listingState.time === 'under20' && r.cookTime >= 20) return false;
      if (_listingState.time === '20to40' && (r.cookTime < 20 || r.cookTime > 40)) return false;
      if (_listingState.time === 'over40' && r.cookTime <= 40) return false;
    }
    return true;
  });

  switch (_listingState.sort) {
    case 'rating-desc': filtered.sort((a, b) => b.rating - a.rating); break;
    case 'time-asc': filtered.sort((a, b) => a.cookTime - b.cookTime); break;
    case 'name-asc': filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
    default: break;
  }

  if (countLabel) countLabel.textContent = `${filtered.length} recipe${filtered.length !== 1 ? 's' : ''} found`;

  if (!filtered.length) {
    grid.innerHTML = emptyStateHtml('No recipes match your filters — try broadening your search.', 'bi-search');
    document.getElementById('loadMoreBtn')?.classList.add('d-none');
    return;
  }

  const visible = filtered.slice(0, _listingState.visibleCount);
  grid.innerHTML = visible.map(recipeCardHtml).join('');
  bindFavoriteButtons(grid);

  const loadMoreBtn = document.getElementById('loadMoreBtn');
  if (loadMoreBtn) loadMoreBtn.classList.toggle('d-none', visible.length >= filtered.length);
}

/* =========================================================
   PAGE: recipe-details.html
   ========================================================= */
async function initRecipeDetails() {
  const wrap = document.getElementById('recipeDetailWrap');
  if (!wrap) return;
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const all = await getAllRecipes();
  const recipe = all.find(r => r.id === id);

  if (!recipe) {
    wrap.innerHTML = `<div class="state-block"><i class="bi bi-exclamation-triangle"></i><h5>Recipe not found</h5><p class="muted">It may have been removed. Browse more recipes instead.</p><a href="recipes.html" class="btn btn-basil mt-2">Browse Recipes</a></div>`;
    return;
  }

  document.title = `${recipe.name} · FoodieRecipe`;
  const fav = isFavorite(recipe.id);

  wrap.innerHTML = `
    <div class="row g-4">
      <div class="col-lg-7">
        <img src="${recipe.image || recipeImage(recipe.category)}" alt="${escapeHtml(recipe.name)}" class="detail-hero-img" onerror="this.onerror=null;this.src='${recipeImage(recipe.category)}'">
      </div>
      <div class="col-lg-5">
        <span class="cat-badge" style="position:static; display:inline-block;">${escapeHtml(recipe.category)}</span>
        <h1 class="mt-2">${escapeHtml(recipe.name)}</h1>
        <div class="stars mb-2">${starMarkup(recipe.rating)} <span class="muted" id="avgRatingLabel">(${recipe.rating.toFixed(1)} avg)</span></div>
        <div class="detail-meta-row">
          <span class="detail-meta-pill"><i class="bi bi-clock text-basil"></i> ${recipe.cookTime} min</span>
          <span class="detail-meta-pill"><i class="bi bi-bar-chart text-basil"></i> ${escapeHtml(recipe.difficulty)}</span>
          <span class="detail-meta-pill"><i class="bi bi-people text-basil"></i> ${recipe.servings} servings</span>
          <span class="detail-meta-pill"><i class="bi bi-geo-alt text-basil"></i> ${escapeHtml(recipe.cuisine)}</span>
        </div>
        <div class="d-flex gap-2 mt-3">
          <button class="btn btn-paprika" id="detailFavBtn"><i class="bi ${fav ? 'bi-heart-fill' : 'bi-heart'} me-1"></i>${fav ? 'Saved' : 'Save to Favorites'}</button>
          <button class="btn btn-outline-basil" id="shareBtn"><i class="bi bi-share me-1"></i>Share</button>
          <button class="btn btn-saffron-ghost" onclick="history.back()"><i class="bi bi-arrow-left me-1"></i>Back</button>
        </div>
      </div>
    </div>

    <div class="row g-4 mt-2">
      <div class="col-lg-5">
        <div class="stitch-card p-4">
          <h4><i class="bi bi-basket text-paprika me-2"></i>Ingredients</h4>
          <ul class="ingredient-list mt-3">
            ${recipe.ingredients.map(i => `<li><i class="bi bi-check-circle"></i>${escapeHtml(i)}</li>`).join('')}
          </ul>
        </div>
      </div>
      <div class="col-lg-7">
        <div class="stitch-card p-4">
          <h4><i class="bi bi-list-ol text-paprika me-2"></i>Cooking Instructions</h4>
          <ol class="steps-list mt-3">
            ${recipe.instructions.map(step => `<li>${escapeHtml(step)}</li>`).join('')}
          </ol>
        </div>
      </div>
    </div>

    <div class="row mt-4">
      <div class="col-12">
        <div class="card-plain p-4" id="reviewsSection">
          <h4><i class="bi bi-chat-heart text-paprika me-2"></i>Ratings &amp; Reviews</h4>
          <div id="reviewFormArea" class="mt-3"></div>
          <div id="reviewsList" class="mt-4"></div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('detailFavBtn').addEventListener('click', function () {
    const nowFav = toggleFavorite(recipe.id);
    if (getCurrentUser()) {
      this.innerHTML = `<i class="bi ${nowFav ? 'bi-heart-fill' : 'bi-heart'} me-1"></i>${nowFav ? 'Saved' : 'Save to Favorites'}`;
    }
  });
  document.getElementById('shareBtn').addEventListener('click', async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: recipe.name, url }); } catch (e) { /* user cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      showToast('Link copied to clipboard!', 'info');
    }
  });

  renderReviews(recipe);
}

/* ---------- reviews & ratings ---------- */
function renderReviews(recipe) {
  const formArea = document.getElementById('reviewFormArea');
  const listArea = document.getElementById('reviewsList');
  const user = getCurrentUser();
  const allReviews = lsGet(STORAGE_KEYS.REVIEWS, {});
  const reviews = allReviews[recipe.id] || [];

  if (user) {
    const already = reviews.find(r => r.email === user.email);
    if (already) {
      formArea.innerHTML = `<p class="muted mb-0"><i class="bi bi-check2-circle text-basil me-1"></i>You already reviewed this recipe — thank you!</p>`;
    } else {
      formArea.innerHTML = `
        <form id="reviewForm">
          <label class="form-label d-block">Your rating</label>
          <div class="star-input mb-2" id="starInput">
            ${[1,2,3,4,5].map(n => `<i class="bi bi-star" data-star="${n}"></i>`).join('')}
          </div>
          <input type="hidden" id="reviewRatingValue" value="0">
          <textarea class="form-control mb-2" id="reviewText" rows="2" placeholder="Share your thoughts on this recipe…" required></textarea>
          <button type="submit" class="btn btn-basil btn-sm">Submit Review</button>
        </form>`;
      const starEls = formArea.querySelectorAll('#starInput .bi');
      starEls.forEach(star => {
        star.addEventListener('click', () => {
          const val = Number(star.dataset.star);
          document.getElementById('reviewRatingValue').value = val;
          starEls.forEach(s => s.classList.toggle('active', Number(s.dataset.star) <= val));
        });
      });
      document.getElementById('reviewForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const rating = Number(document.getElementById('reviewRatingValue').value);
        const text = document.getElementById('reviewText').value.trim();
        if (!rating) { showToast('Please select a star rating.', 'danger'); return; }
        if (!text) { showToast('Please write a short review.', 'danger'); return; }

        const store = lsGet(STORAGE_KEYS.REVIEWS, {});
        const list = store[recipe.id] || [];
        list.push({ email: user.email, name: user.name, rating, text, date: new Date().toISOString() });
        store[recipe.id] = list;
        lsSet(STORAGE_KEYS.REVIEWS, store);
        showToast('Thanks for your review!', 'success');
        renderReviews(recipe);
      });
    }
  } else {
    formArea.innerHTML = `<p class="muted mb-0"><a href="login.html">Login</a> to leave a rating and review.</p>`;
  }

  if (!reviews.length) {
    listArea.innerHTML = `<p class="muted mb-0 mt-2">No reviews yet — be the first to share your experience!</p>`;
  } else {
    listArea.innerHTML = reviews.slice().reverse().map(r => `
      <div class="review-item d-flex gap-3">
        <div class="review-avatar">${escapeHtml(r.name.charAt(0).toUpperCase())}</div>
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between flex-wrap">
            <strong>${escapeHtml(r.name)}</strong>
            <span class="muted small">${new Date(r.date).toLocaleDateString()}</span>
          </div>
          <div class="stars small mb-1">${starMarkup(r.rating)}</div>
          <p class="mb-0">${escapeHtml(r.text)}</p>
        </div>
      </div>`).join('');
  }
}

/* =========================================================
   Category quick-filter links on the home page
   ========================================================= */
function initCategoryLinks() {
  document.querySelectorAll('[data-category-link]').forEach(el => {
    el.addEventListener('click', () => {
      window.location.href = `recipes.html?category=${encodeURIComponent(el.dataset.categoryLink)}`;
    });
  });
}

/* ---------- hero + navbar search boxes push to recipes.html ---------- */
function initGlobalSearchBoxes() {
  document.querySelectorAll('[data-global-search]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const q = input.value.trim();
      window.location.href = `recipes.html?search=${encodeURIComponent(q)}`;
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHomeRecipes();
  initRecipeListing();
  initRecipeDetails();
  initCategoryLinks();
  initGlobalSearchBoxes();
});
