/**
 * Generates a deterministic preparation/cooking time in minutes based on meal ID.
 * @param {string|number} mealId 
 * @returns {number} Time in minutes (between 15 and 65)
 */
export function generatePrepTime(mealId) {
  const id = parseInt(mealId, 10) || 12345;
  // Deterministic time between 15 and 65 minutes, rounded to nearest 5 mins
  const rawTime = ((id % 11) * 5) + 15;
  return rawTime;
}

/**
 * Categorizes a recipe's difficulty based on cooking duration.
 * @param {number} timeInMins 
 * @returns {'Easy' | 'Medium' | 'Hard'}
 */
export function getDifficulty(timeInMins) {
  if (timeInMins <= 25) return 'Easy';
  if (timeInMins <= 45) return 'Medium';
  return 'Hard';
}

/**
 * Deterministically generates a realistic nutritional profile based on meal attributes.
 * @param {string|number} mealId 
 * @param {string} mealName 
 * @returns {{calories: number, protein: number, carbs: number, fat: number}}
 */
export function generateMockNutrition(mealId, mealName) {
  const id = parseInt(mealId, 10) || 54321;
  const lowerName = (mealName || '').toLowerCase();
  
  // Base rates
  let calories = (id % 300) + 350; // 350 to 649 kcal
  let protein = (id % 25) + 12;    // 12 to 36g
  let fat = (id % 18) + 8;         // 8 to 25g
  let carbs = (id % 45) + 25;      // 25 to 69g

  // Specific adjustments for meal types
  if (
    lowerName.includes('beef') || 
    lowerName.includes('chicken') || 
    lowerName.includes('pork') || 
    lowerName.includes('steak') ||
    lowerName.includes('lamb') ||
    lowerName.includes('turkey') ||
    lowerName.includes('fish') ||
    lowerName.includes('salmon') ||
    lowerName.includes('shrimp') ||
    lowerName.includes('seafood')
  ) {
    protein += 15;
    fat += 6;
    carbs = Math.max(10, carbs - 15);
    calories += 120;
  } else if (
    lowerName.includes('cake') || 
    lowerName.includes('dessert') || 
    lowerName.includes('sweet') || 
    lowerName.includes('pie') || 
    lowerName.includes('chocolate') || 
    lowerName.includes('cookie') || 
    lowerName.includes('tart') || 
    lowerName.includes('pudding')
  ) {
    protein = Math.max(3, protein - 8);
    carbs += 40;
    fat += 12;
    calories += 220;
  } else if (
    lowerName.includes('salad') || 
    lowerName.includes('soup') || 
    lowerName.includes('vegetable') || 
    lowerName.includes('vegan') || 
    lowerName.includes('vegetarian') ||
    lowerName.includes('broth')
  ) {
    calories = Math.max(150, calories - 180);
    protein = Math.max(4, protein - 6);
    fat = Math.max(3, fat - 8);
    carbs = Math.max(12, carbs - 15);
  }

  return {
    calories: Math.round(calories),
    protein: Math.round(protein),
    carbs: Math.round(carbs),
    fat: Math.round(fat)
  };
}

/**
 * Standard debounce implementation to limit execution rate.
 * @param {Function} fn 
 * @param {number} delay 
 * @returns {Function}
 */
export function debounce(fn, delay) {
  let timeoutId;
  return function (...args) {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

/**
 * Copies a string to clipboard.
 * @param {string} text 
 * @returns {Promise<boolean>}
 */
export async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const success = document.execCommand('copy');
      textArea.remove();
      return success;
    }
  } catch (err) {
    console.error('Failed to copy text: ', err);
    return false;
  }
}

/**
 * Initiates sharing of a recipe link using Web Share API or copies it as fallback.
 * @param {string} title 
 * @param {string} url 
 * @returns {Promise<'shared' | 'copied' | 'failed'>}
 */
export async function shareRecipe(title, url) {
  if (navigator.share) {
    try {
      await navigator.share({
        title: title,
        text: `Check out this delicious recipe for ${title}!`,
        url: url
      });
      return 'shared';
    } catch (err) {
      if (err.name === 'AbortError') return 'failed'; // User cancelled sharing
      console.warn('Navigator share failed, attempting clipboard copy fallback', err);
    }
  }
  
  // Fallback to copying URL
  const copied = await copyToClipboard(url);
  return copied ? 'copied' : 'failed';
}

/**
 * Formats a description text into a shorter snippet.
 * @param {string} text 
 * @param {number} limit 
 * @returns {string}
 */
export function truncateText(text, limit = 150) {
  if (!text) return '';
  if (text.length <= limit) return text;
  return text.substring(0, limit).trim() + '...';
}
