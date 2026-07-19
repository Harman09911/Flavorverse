import { generatePrepTime, getDifficulty, generateMockNutrition, copyToClipboard, shareRecipe } from '../utils/helpers.js';
import { isFavorite, toggleFavorite } from '../utils/storage.js';

/**
 * Parses and formats instructions text into step objects.
 * @param {string} instructions 
 * @returns {Array<string>}
 */
function parseInstructions(instructions) {
  if (!instructions) return [];
  
  // Split by line breaks, carriage returns, or step markers
  return instructions
    .split(/\r?\n+/)
    .map(step => step.trim())
    // Filter out very short lines or raw numbers
    .filter(step => step.length > 5 && !step.match(/^\d+\.?$/))
    // Clean up starting step numbers (e.g. "1. Heat oven" -> "Heat oven")
    .map(step => step.replace(/^\d+\.\s*/, ''));
}

/**
 * Extracts and groups ingredients and measurements.
 * @param {Object} recipe 
 * @returns {Array<{name: string, measure: string}>}
 */
function getIngredientsList(recipe) {
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = recipe[`strIngredient${i}`];
    const measure = recipe[`strMeasure${i}`];
    
    if (ingredient && ingredient.trim() !== '') {
      list.push({
        name: ingredient.trim(),
        measure: measure ? measure.trim() : ''
      });
    }
  }
  return list;
}

/**
 * Builds the inner HTML template for the recipe modal.
 * @param {Object} recipe 
 * @returns {string} HTML string
 */
export function renderModalContent(recipe) {
  const { idMeal, strMeal, strMealThumb, strCategory, strArea, strYoutube, strInstructions } = recipe;
  
  const time = generatePrepTime(idMeal);
  const diff = getDifficulty(time);
  const nutrition = generateMockNutrition(idMeal, strMeal);
  const ingredients = getIngredientsList(recipe);
  const steps = parseInstructions(strInstructions);
  const isFav = isFavorite(idMeal);

  // Format YouTube embed URL if exists
  let youtubeEmbedUrl = '';
  if (strYoutube && strYoutube.includes('v=')) {
    const videoId = strYoutube.split('v=')[1].split('&')[0];
    youtubeEmbedUrl = `https://www.youtube.com/embed/${videoId}`;
  }

  // Ingredients HTML list
  const ingredientsHtml = ingredients.map((ing, idx) => `
    <li class="ingredient-item" data-index="${idx}">
      <input type="checkbox" id="ing-check-${idx}" class="ingredient-checkbox" />
      <label for="ing-check-${idx}" class="ingredient-text">
        <span class="ingredient-measure">${escapeHtml(ing.measure)}</span> ${escapeHtml(ing.name)}
      </label>
    </li>
  `).join('');

  // Steps HTML list
  const stepsHtml = steps.map((step, idx) => `
    <div class="step-card">
      <div class="step-number">${idx + 1}</div>
      <p class="step-text">${escapeHtml(step)}</p>
    </div>
  `).join('');

  // YouTube section
  const youtubeSectionHtml = youtubeEmbedUrl ? `
    <div class="video-section">
      <h3 class="modal-section-title">
        <svg viewBox="0 0 24 24"><path d="M23 12c0 6.075-4.925 11-11 11S1 18.075 1 12 5.925 1 12 1s11 4.925 11 11zm-15.5 4.5l8-4.5-8-4.5v9z"/></svg>
        Watch Preparation
      </h3>
      <div class="video-wrapper">
        <iframe 
          src="${youtubeEmbedUrl}" 
          title="${escapeHtml(strMeal)} preparation video" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowfullscreen>
        </iframe>
      </div>
    </div>
  ` : '';

  return `
    <button class="modal-close-btn" id="modal-close" aria-label="Close modal">
      <svg viewBox="0 0 24 24">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
      </svg>
    </button>
    
    <div class="modal-hero-banner">
      <img src="${strMealThumb}" class="modal-hero-img" alt="${escapeHtml(strMeal)}" />
      <div class="modal-hero-overlay">
        <div class="modal-title-wrapper">
          <div class="modal-category-chips">
            <span class="modal-chip">${escapeHtml(strCategory || 'Recipe')}</span>
            <span class="modal-chip">${escapeHtml(strArea || 'Gourmet')}</span>
          </div>
          <h2 class="modal-title">${escapeHtml(strMeal)}</h2>
        </div>
      </div>
    </div>
    
    <div class="modal-body">
      <!-- Quick Info Stats -->
      <div class="modal-metrics-bar">
        <div class="modal-metric-card">
          <div class="metric-label">Prep Time</div>
          <div class="metric-value">${time} mins</div>
        </div>
        <div class="modal-metric-card">
          <div class="metric-label">Difficulty</div>
          <div class="metric-value">${diff}</div>
        </div>
        <div class="modal-metric-card">
          <div class="metric-label">Servings</div>
          <div class="metric-value">2 - 3</div>
        </div>
        <div class="modal-metric-card">
          <div class="metric-label">Est. Cost</div>
          <div class="metric-value">Budget</div>
        </div>
      </div>
      
      <!-- Content Grid -->
      <div class="modal-grid">
        <!-- Sidebar: Ingredients -->
        <aside class="modal-sidebar">
          <h3 class="modal-section-title">
            <svg viewBox="0 0 24 24"><path d="M11 2v20c-5.07 0-9.22-3.82-9.92-8.73A1.002 1.002 0 0 1 2 12c0-.58.11-1.12.31-1.63C3.07 5.7 7.42 2.19 12.35 2.02c.07-.01.15-.02.22-.02L11 2zm11 10c0 4.14-3.36 7.5-7.5 7.5S7 16.14 7 12s3.36-7.5 7.5-7.5S22 7.86 22 12z"/></svg>
            Ingredients
          </h3>
          <p style="font-size: 0.85rem; color: var(--color-text-secondary); margin-bottom: 1.25rem;">
            Check off items as you gather them:
          </p>
          <ul class="ingredients-list">
            ${ingredientsHtml}
          </ul>
        </aside>
        
        <!-- Main: Instructions -->
        <main class="modal-main">
          <h3 class="modal-section-title">
            <svg viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
            Instructions
          </h3>
          <div class="instructions-steps">
            ${stepsHtml || `<p class="step-text">${escapeHtml(strInstructions)}</p>`}
          </div>
        </main>
      </div>

      <!-- Nutrition Dashboard -->
      <div class="nutrition-dashboard">
        <h3 class="modal-section-title" style="margin-bottom: 0.5rem;">
          <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/></svg>
          Estimated Nutrition Info
        </h3>
        <p style="font-size: 0.85rem; color: var(--color-text-secondary); margin-bottom: 1.25rem;">
          Approximate values computed per serving:
        </p>
        <div class="nutrition-grid">
          <div class="nutrition-item">
            <span class="nutrition-value">${nutrition.calories} kcal</span>
            <span class="nutrition-label">Calories</span>
          </div>
          <div class="nutrition-item">
            <span class="nutrition-value">${nutrition.protein}g</span>
            <span class="nutrition-label">Protein</span>
          </div>
          <div class="nutrition-item">
            <span class="nutrition-value">${nutrition.carbs}g</span>
            <span class="nutrition-label">Carbs</span>
          </div>
          <div class="nutrition-item">
            <span class="nutrition-value">${nutrition.fat}g</span>
            <span class="nutrition-label">Fat</span>
          </div>
        </div>
      </div>

      <!-- Video Section (if URL valid) -->
      ${youtubeSectionHtml}

      <!-- Bottom Actions Toolbar -->
      <footer class="modal-toolbar">
        <div class="modal-action-group">
          <button class="toolbar-btn primary" id="modal-fav-toggle">
            <svg viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
            <span id="modal-fav-text">${isFav ? 'Remove Favorite' : 'Save to Favorites'}</span>
          </button>
          
          <button class="toolbar-btn secondary" id="modal-share-btn">
            <svg viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.8 2.04.8 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92c0-1.61-1.31-2.92-2.92-2.92z"/></svg>
            Share Recipe
          </button>
        </div>
        
        <div class="modal-action-group">
          <button class="toolbar-btn secondary" id="modal-copy-btn">
            <svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
            Copy Ingredients
          </button>
          
          <button class="toolbar-btn secondary" id="modal-print-btn">
            <svg viewBox="0 0 24 24"><path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg>
            Print
          </button>
        </div>
      </footer>
    </div>
  `;
}

/**
 * Escapes characters for HTML.
 */
function escapeHtml(str) {
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
}

/**
 * Binds interactivity to the modal buttons and checkboxes.
 * @param {Object} recipe 
 * @param {Function} onFavoriteToggle Callback triggered when favoritism changes
 * @param {Function} showToast Helper to show status toasts
 */
export function initModalInteractivity(recipe, onFavoriteToggle, showToast) {
  const closeBtn = document.getElementById('modal-close');
  const favToggle = document.getElementById('modal-fav-toggle');
  const favText = document.getElementById('modal-fav-text');
  const shareBtn = document.getElementById('modal-share-btn');
  const copyBtn = document.getElementById('modal-copy-btn');
  const printBtn = document.getElementById('modal-print-btn');
  const backdrop = document.getElementById('recipe-modal-backdrop');

  // Close functionality
  const closeModal = () => {
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  };

  closeBtn.addEventListener('click', closeModal);
  
  // Close on overlay click
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  // Close on Escape key press
  const escHandler = (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeModal();
      window.removeEventListener('keydown', escHandler);
    }
  };
  window.addEventListener('keydown', escHandler);

  // Favorite toggle event
  favToggle.addEventListener('click', () => {
    const isAdded = toggleFavorite(recipe);
    favToggle.classList.toggle('active', isAdded);
    favText.textContent = isAdded ? 'Remove Favorite' : 'Save to Favorites';
    
    // Toggle active state class of the corresponding button
    if (isAdded) {
      favToggle.classList.add('primary');
      favToggle.classList.remove('secondary');
      showToast(`Saved "${recipe.strMeal}" to favorites!`, 'success');
    } else {
      favToggle.classList.remove('primary');
      favToggle.classList.add('secondary');
      showToast(`Removed "${recipe.strMeal}" from favorites`, 'info');
    }

    if (onFavoriteToggle) {
      onFavoriteToggle(recipe.idMeal, isAdded);
    }
  });

  // Share recipe link
  shareBtn.addEventListener('click', async () => {
    const url = `${window.location.origin}${window.location.pathname}#recipe-${recipe.idMeal}`;
    const result = await shareRecipe(recipe.strMeal, url);
    if (result === 'shared') {
      showToast('Recipe shared successfully!', 'success');
    } else if (result === 'copied') {
      showToast('Recipe link copied to clipboard!', 'success');
    } else {
      showToast('Could not share recipe.', 'error');
    }
  });

  // Copy ingredients summary to clipboard
  copyBtn.addEventListener('click', async () => {
    let ingText = `Ingredients for ${recipe.strMeal}:\n\n`;
    for (let i = 1; i <= 20; i++) {
      const ing = recipe[`strIngredient${i}`];
      const meas = recipe[`strMeasure${i}`];
      if (ing && ing.trim() !== '') {
        ingText += `- ${meas ? meas.trim() + ' ' : ''}${ing.trim()}\n`;
      }
    }
    
    const copied = await copyToClipboard(ingText);
    if (copied) {
      showToast('Ingredients list copied to clipboard!', 'success');
    } else {
      showToast('Could not copy ingredients.', 'error');
    }
  });

  // Print button
  printBtn.addEventListener('click', () => {
    window.print();
  });
}
