const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';
const cache = new Map();

/**
 * Executes a fetch call with cache lookup and network checking.
 * @param {string} endpointUrl 
 * @param {boolean} useCache 
 * @returns {Promise<any>}
 */
async function fetchFromApi(endpointUrl, useCache = true) {
  if (useCache && cache.has(endpointUrl)) {
    return cache.get(endpointUrl);
  }

  if (!navigator.onLine) {
    throw new Error('OFFLINE');
  }

  try {
    const response = await fetch(endpointUrl);
    if (!response.ok) {
      throw new Error(`API_ERROR: ${response.status}`);
    }
    const data = await response.json();
    
    if (useCache && data) {
      cache.set(endpointUrl, data);
    }
    return data;
  } catch (err) {
    if (err.message === 'Failed to fetch' || err.code === 'ENOTFOUND') {
      throw new Error('OFFLINE');
    }
    throw err;
  }
}

/**
 * Searches meals by name query.
 * @param {string} query 
 * @returns {Promise<Array<Object>|null>}
 */
export async function searchMealsByName(query) {
  const url = `${BASE_URL}/search.php?s=${encodeURIComponent(query)}`;
  const data = await fetchFromApi(url, true);
  return data.meals;
}

/**
 * Fetches a single meal detail by its unique ID.
 * @param {string|number} id 
 * @returns {Promise<Object|null>}
 */
export async function getMealById(id) {
  const url = `${BASE_URL}/lookup.php?i=${id}`;
  const data = await fetchFromApi(url, true);
  return data.meals ? data.meals[0] : null;
}

/**
 * Fetches a single random meal details.
 * @returns {Promise<Object|null>}
 */
export async function getRandomMeal() {
  const url = `${BASE_URL}/random.php`;
  // No caching for random queries, as we want new meals
  const data = await fetchFromApi(url, false);
  return data.meals ? data.meals[0] : null;
}

/**
 * Lists all meal categories available on TheMealDB.
 * @returns {Promise<Array<Object>>}
 */
export async function listCategories() {
  const url = `${BASE_URL}/categories.php`;
  const data = await fetchFromApi(url, true);
  return data.categories || [];
}

/**
 * Lists all geographic food areas (cuisines).
 * @returns {Promise<Array<string>>}
 */
export async function listAreas() {
  const url = `${BASE_URL}/list.php?a=list`;
  const data = await fetchFromApi(url, true);
  return data.meals ? data.meals.map(item => item.strArea) : [];
}

/**
 * Filters meals by category name.
 * @param {string} category 
 * @returns {Promise<Array<Object>>}
 */
export async function filterByCategory(category) {
  const url = `${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`;
  const data = await fetchFromApi(url, true);
  return data.meals || [];
}

/**
 * Filters meals by area (cuisine).
 * @param {string} area 
 * @returns {Promise<Array<Object>>}
 */
export async function filterByArea(area) {
  const url = `${BASE_URL}/filter.php?a=${encodeURIComponent(area)}`;
  const data = await fetchFromApi(url, true);
  return data.meals || [];
}

/**
 * Filters meals by main ingredient name.
 * @param {string} ingredient 
 * @returns {Promise<Array<Object>>}
 */
export async function filterByIngredient(ingredient) {
  const url = `${BASE_URL}/filter.php?i=${encodeURIComponent(ingredient)}`;
  const data = await fetchFromApi(url, true);
  return data.meals || [];
}
