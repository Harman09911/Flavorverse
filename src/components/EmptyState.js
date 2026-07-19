/**
 * Generates custom HTML empty state widgets with inline SVG.
 * @param {'no-results'|'no-favorites'|'api-error'|'offline'|'search-empty'} type 
 * @param {string} customMsg Optional custom secondary messaging
 * @returns {string} HTML string
 */
export function renderEmptyState(type, customMsg = '') {
  let iconSvg = '';
  let title = '';
  let message = '';
  let buttonHtml = '';

  switch (type) {
    case 'no-results':
      iconSvg = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          <line x1="8" y1="11" x2="14" y2="11"></line>
        </svg>
      `;
      title = 'No Recipes Found';
      message = customMsg || "We couldn't find any recipes matching your search keywords or combined filters. Try checking your spelling or adjusting active tags.";
      buttonHtml = `<button class="search-btn" id="empty-state-reset-btn">Reset All Filters</button>`;
      break;

    case 'no-favorites':
      iconSvg = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          <line x1="12" y1="5" x2="12" y2="19" stroke-dasharray="3 3"></line>
        </svg>
      `;
      title = 'No Saved Favorites';
      message = customMsg || 'Your saved favorites will appear here! Tap the heart icon on any recipe card to start building your custom cookbook.';
      buttonHtml = `<a href="#home" class="search-btn text-decoration-none" style="text-decoration:none;" id="empty-state-explore-btn">Browse Recipes</a>`;
      break;

    case 'api-error':
      iconSvg = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      `;
      title = 'Service Unavailable';
      message = customMsg || 'We encountered an error connecting to TheMealDB servers. Please check your connection or try again shortly.';
      buttonHtml = `<button class="search-btn" id="empty-state-retry-btn">Retry Connection</button>`;
      break;

    case 'offline':
      iconSvg = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0 1 19 12.5M5 12.5a10.94 10.94 0 0 1 5.83-2.84M8.53 16.03a6 6 0 0 1 7 0M12 20h.01"></path>
        </svg>
      `;
      title = "You're Offline";
      message = customMsg || "Internet connection lost. FlavorVerse is currently running offline. You can still inspect and view your offline-saved Favorite Recipes!";
      buttonHtml = `<a href="#favorites" class="search-btn text-decoration-none" style="text-decoration:none;" id="empty-state-favs-btn">View Saved Favorites</a>`;
      break;

    case 'search-empty':
      iconSvg = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
      `;
      title = 'Start Discovering';
      message = customMsg || 'Search for gourmet items, explore global cuisines by category, or check what you can create with ingredients from your pantry!';
      buttonHtml = `<button class="search-btn" id="empty-state-random-btn">Surprise Me with a Recipe</button>`;
      break;
  }

  return `
    <div class="empty-state">
      <div class="empty-illustration" style="color: var(--color-primary);">
        ${iconSvg}
      </div>
      <h3 class="empty-title">${title}</h3>
      <p class="empty-message">${message}</p>
      <div class="empty-actions">
        ${buttonHtml}
      </div>
    </div>
  `;
}
