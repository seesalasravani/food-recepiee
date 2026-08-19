/* =========================================================
   add-recipe.js — add-recipe.html page logic
   ========================================================= */

function initAddRecipeForm() {
  const form = document.getElementById('addRecipeForm');
  if (!form) return;

  if (!requireLogin('login.html?redirect=add-recipe.html')) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.classList.add('was-validated');

    const name = document.getElementById('recipeName').value.trim();
    const image = document.getElementById('recipeImage').value.trim();
    const category = document.getElementById('recipeCategory').value;
    const cuisine = document.getElementById('recipeCuisine').value.trim();
    const cookTime = Number(document.getElementById('recipeTime').value);
    const difficulty = document.getElementById('recipeDifficulty').value;
    const servings = Number(document.getElementById('recipeServings').value);
    const ingredientsRaw = document.getElementById('recipeIngredients').value.trim();
    const instructionsRaw = document.getElementById('recipeInstructions').value.trim();

    let valid = true;
    if (name.length < 3) { setFieldError('recipeName', 'Please enter a recipe name (min 3 characters).'); valid = false; } else setFieldValid('recipeName');
    if (!category) { setFieldError('recipeCategory', 'Please choose a category.'); valid = false; } else setFieldValid('recipeCategory');
    if (!cookTime || cookTime <= 0) { setFieldError('recipeTime', 'Enter a valid cooking time in minutes.'); valid = false; } else setFieldValid('recipeTime');
    if (!servings || servings <= 0) { setFieldError('recipeServings', 'Enter a valid number of servings.'); valid = false; } else setFieldValid('recipeServings');
    if (!ingredientsRaw) { setFieldError('recipeIngredients', 'List at least one ingredient (one per line).'); valid = false; } else setFieldValid('recipeIngredients');
    if (!instructionsRaw) { setFieldError('recipeInstructions', 'List at least one cooking step (one per line).'); valid = false; } else setFieldValid('recipeInstructions');

    if (!valid) { showToast('Please fix the highlighted fields.', 'danger'); return; }

    const user = getCurrentUser();
    const newRecipe = {
      id: 'u-' + Date.now(),
      source: 'user',
      name,
      image: image || recipeImage(category),
      category,
      cuisine: cuisine || 'Homestyle',
      cookTime,
      difficulty,
      servings,
      rating: 5,
      ingredients: ingredientsRaw.split('\n').map(s => s.trim()).filter(Boolean),
      instructions: instructionsRaw.split('\n').map(s => s.trim()).filter(Boolean),
      addedBy: user.email
    };

    const store = lsGet(STORAGE_KEYS.USER_RECIPES, {});
    const list = store[user.email] || [];
    list.push(newRecipe);
    store[user.email] = list;
    lsSet(STORAGE_KEYS.USER_RECIPES, store);

    showToast('Recipe added! Redirecting to your new recipe…', 'success');
    form.reset();
    form.classList.remove('was-validated');
    setTimeout(() => { window.location.href = `recipe-details.html?id=${encodeURIComponent(newRecipe.id)}`; }, 1000);
  });
}

document.addEventListener('DOMContentLoaded', initAddRecipeForm);
