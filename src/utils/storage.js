const KEYS = {
  FAVORITES: 'flavorverse_favorites',
  SEARCH_HISTORY: 'flavorverse_search_history'
};

/**
 * Gets all saved favorites from LocalStorage.
 * @returns {Array<Object>}
 */
export function getFavorites() {
  try {
    const data = localStorage.getItem(KEYS.FAVORITES);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Error reading favorites from localStorage:', err);
    return [];
  }
}

/**
 * Checks if a specific recipe is favorited.
 * @param {string|number} idMeal 
 * @returns {boolean}
 */
export function isFavorite(idMeal) {
  const favorites = getFavorites();
  return favorites.some(fav => String(fav.idMeal) === String(idMeal));
}

/**
 * Toggles the favorite status of a recipe.
 * @param {Object} recipe The recipe object containing idMeal, strMeal, strMealThumb, strCategory, strArea
 * @returns {boolean} True if added, false if removed
 */
export function toggleFavorite(recipe) {
  if (!recipe || !recipe.idMeal) return false;
  
  const favorites = getFavorites();
  const mealId = String(recipe.idMeal);
  const index = favorites.findIndex(fav => String(fav.idMeal) === mealId);
  
  let isAdded = false;
  if (index === -1) {
    // Add essential fields to avoid saving huge instruction strings if we just need card data,
    // but keep instructions/video references if needed, or save the full object.
    // Saving the full object is safer so the detail modal can display favorites offline!
    favorites.push(recipe);
    isAdded = true;
  } else {
    favorites.splice(index, 1);
  }
  
  try {
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(favorites));
  } catch (err) {
    console.error('Error writing favorites to localStorage:', err);
  }
  
  return isAdded;
}

/**
 * Gets recent search terms from history.
 * @returns {Array<string>}
 */
export function getRecentSearches() {
  try {
    const data = localStorage.getItem(KEYS.SEARCH_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Error reading search history:', err);
    return [];
  }
}

/**
 * Adds a query term to search history (max 6 items, no duplicates, LIFO).
 * @param {string} query 
 * @returns {Array<string>}
 */
export function addRecentSearch(query) {
  if (!query || !query.trim()) return getRecentSearches();
  
  const trimmed = query.trim().toLowerCase();
  let history = getRecentSearches();
  
  // Filter out existing and prepend new
  history = history.filter(item => item.toLowerCase() !== trimmed);
  history.unshift(query.trim()); // Keep original casing
  
  // Keep only top 6
  if (history.length > 6) {
    history = history.slice(0, 6);
  }
  
  try {
    localStorage.setItem(KEYS.SEARCH_HISTORY, JSON.stringify(history));
  } catch (err) {
    console.error('Error writing search history:', err);
  }
  
  return history;
}

/**
 * Clears search history.
 */
export function clearRecentSearches() {
  try {
    localStorage.removeItem(KEYS.SEARCH_HISTORY);
  } catch (err) {
    console.error('Error clearing search history:', err);
  }
}
