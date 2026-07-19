/**
 * Renders the category and tag filter chips.
 * @param {Object} activeFilters Current filter state: { categories: Array<string>, tags: Array<string> }
 * @returns {string} HTML string
 */
export function renderFilters(activeFilters = { categories: [], tags: [] }) {
  const categories = ['Vegetarian', 'Seafood', 'Chicken', 'Beef', 'Dessert', 'Breakfast'];
  const tags = ['Quick Meals', 'Popular', 'Newest'];

  const categoryChipsHtml = categories.map(cat => {
    const isActive = activeFilters.categories.includes(cat);
    return `
      <button 
        class="filter-chip ${isActive ? 'active' : ''}" 
        data-type="category" 
        data-value="${cat}"
        aria-pressed="${isActive}"
      >
        ${cat}
      </button>
    `;
  }).join('');

  const tagChipsHtml = tags.map(tag => {
    const isActive = activeFilters.tags.includes(tag);
    return `
      <button 
        class="filter-chip ${isActive ? 'active' : ''}" 
        data-type="tag" 
        data-value="${tag}"
        aria-pressed="${isActive}"
      >
        ${tag}
      </button>
    `;
  }).join('');

  return `
    <div class="filters-container animate-slide-up" id="recipe-filters">
      <div class="filter-group">
        <span class="filter-label">Categories</span>
        <div class="filter-chips">
          ${categoryChipsHtml}
        </div>
      </div>
      
      <div class="filter-group">
        <span class="filter-label">Tags & Sort</span>
        <div class="filter-chips">
          ${tagChipsHtml}
        </div>
      </div>
    </div>
  `;
}

/**
 * Attaches filter button listeners and returns the updated state via callback.
 * @param {Object} activeFilters Current filter state reference
 * @param {Function} onFilterChange Callback when state updates: (updatedFilters) => void
 */
export function initFilters(activeFilters, onFilterChange) {
  const container = document.getElementById('recipe-filters');
  if (!container) return;

  const chips = container.querySelectorAll('.filter-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const type = chip.getAttribute('data-type');
      const val = chip.getAttribute('data-value');

      if (type === 'category') {
        const idx = activeFilters.categories.indexOf(val);
        if (idx === -1) {
          activeFilters.categories.push(val);
        } else {
          activeFilters.categories.splice(idx, 1);
        }
      } else if (type === 'tag') {
        // Handle sorting tags mutually exclusively
        if (val === 'Popular') {
          const idx = activeFilters.tags.indexOf(val);
          if (idx === -1) {
            activeFilters.tags.push(val);
            // Remove Newest
            const newestIdx = activeFilters.tags.indexOf('Newest');
            if (newestIdx !== -1) activeFilters.tags.splice(newestIdx, 1);
          } else {
            activeFilters.tags.splice(idx, 1);
          }
        } else if (val === 'Newest') {
          const idx = activeFilters.tags.indexOf(val);
          if (idx === -1) {
            activeFilters.tags.push(val);
            // Remove Popular
            const popularIdx = activeFilters.tags.indexOf('Popular');
            if (popularIdx !== -1) activeFilters.tags.splice(popularIdx, 1);
          } else {
            activeFilters.tags.splice(idx, 1);
          }
        } else {
          // Standard toggle for regular tags (e.g. Quick Meals)
          const idx = activeFilters.tags.indexOf(val);
          if (idx === -1) {
            activeFilters.tags.push(val);
          } else {
            activeFilters.tags.splice(idx, 1);
          }
        }
      }

      // Re-render internally or trigger parent update
      if (onFilterChange) {
        onFilterChange(activeFilters);
      }
    });
  });
}
