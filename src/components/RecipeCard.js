import { generatePrepTime, getDifficulty } from '../utils/helpers.js';

/**
 * Renders a single recipe card HTML string.
 * @param {Object} recipe The recipe object from TheMealDB (strMeal, idMeal, strMealThumb, etc.)
 * @param {boolean} isFav Whether this card is in the user's favorites
 * @returns {string} HTML string
 */
export function renderRecipeCard(recipe, isFav = false) {
  const { idMeal, strMeal, strMealThumb, strCategory, strArea } = recipe;
  
  const time = generatePrepTime(idMeal);
  const diff = getDifficulty(time);
  
  const categoryLabel = strCategory || 'Recipe';
  const areaLabel = strArea || 'World';
  
  const diffClass = diff.toLowerCase(); // easy, medium, hard
  
  return `
    <article class="recipe-card animate-scale-in" data-id="${idMeal}" id="recipe-card-${idMeal}">
      <div class="recipe-card-img-wrapper">
        <img 
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3C/svg%3E"
          data-src="${strMealThumb}" 
          class="recipe-card-img lazy-load-img" 
          alt="${escapeHtml(strMeal)}"
          loading="lazy"
        />
        <div class="card-action-overlay">
          <button 
            class="fav-btn-round ${isFav ? 'active' : ''}" 
            data-id="${idMeal}" 
            aria-label="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
            title="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
          >
            <svg viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </button>
        </div>
      </div>
      
      <div class="recipe-card-content">
        <div class="recipe-card-tags">
          <span class="recipe-card-tag category">${escapeHtml(categoryLabel)}</span>
          <span class="recipe-card-tag cuisine">${escapeHtml(areaLabel)}</span>
        </div>
        
        <h3 class="recipe-card-title" title="${escapeHtml(strMeal)}">
          ${escapeHtml(strMeal)}
        </h3>
        
        <div class="recipe-card-stats">
          <div class="card-stat time">
            <svg viewBox="0 0 24 24">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
            </svg>
            <span>${time} mins</span>
          </div>
          
          <div class="card-stat difficulty ${diffClass}">
            <svg viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10H7v-2h10v2z"/>
            </svg>
            <span>${diff}</span>
          </div>
        </div>
        
        <div class="card-footer-action">
          <button class="quick-view-btn" data-id="${idMeal}">
            Quick View
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
            </svg>
          </button>
        </div>
      </div>
    </article>
  `;
}

/**
 * Escapes characters for HTML protection.
 */
function escapeHtml(str) {
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
}
