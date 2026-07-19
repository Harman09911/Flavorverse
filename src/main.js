import './style.css';
import { renderNavbar, initNavbar } from './components/Navbar.js';
import { renderHero, initHeroTypewriter, renderRecentSearchesHtml } from './components/Hero.js';
import { renderRecipeCard } from './components/RecipeCard.js';
import { renderModalContent, initModalInteractivity } from './components/RecipeModal.js';
import { renderCarousel, initCarousel } from './components/Carousel.js';
import { renderFilters, initFilters } from './components/Filters.js';
import { renderEmptyState } from './components/EmptyState.js';
import { getFavorites, toggleFavorite, isFavorite, addRecentSearch, clearRecentSearches } from './utils/storage.js';
import { 
  searchMealsByName, 
  getMealById, 
  getRandomMeal, 
  listCategories, 
  filterByCategory 
} from './api/mealApi.js';
import { debounce } from './utils/helpers.js';

// ==========================================
// APPLICATION STATE
// ==========================================
const state = {
  activeTab: 'home', // 'home' | 'categories' | 'favorites' | 'about'
  searchQuery: '',
  activeFilters: {
    categories: [],
    tags: [] // 'Quick Meals', 'Popular', 'Newest'
  },
  featuredMeal: null,
  trendingMeals: [],
  categories: [],
  explorerMeals: [],
  loadingExplorer: false
};

// ==========================================
// TOAST NOTIFICATIONS SYSTEM
// ==========================================
export function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  let iconSvg = '';
  if (type === 'success') {
    iconSvg = `
      <svg width="18" height="18" fill="white" viewBox="0 0 24 24">
        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
      </svg>
    `;
  } else if (type === 'error') {
    iconSvg = `
      <svg width="18" height="18" fill="white" viewBox="0 0 24 24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
      </svg>
    `;
  } else {
    iconSvg = `
      <svg width="18" height="18" fill="white" viewBox="0 0 24 24">
        <path d="M11 17h2v-6h-2v6zm1-15C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
      </svg>
    `;
  }

  toast.innerHTML = `
    ${iconSvg}
    <span>${message}</span>
    <button class="toast-close" aria-label="Close notification">&times;</button>
  `;

  // Close event listener
  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.style.animation = 'fadeOut var(--transition-fast) forwards';
    setTimeout(() => toast.remove(), 200);
  });

  container.appendChild(toast);

  // Auto dismiss
  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.animation = 'fadeOut 0.3s forwards';
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}

// ==========================================
// DYNAMIC VIEW ROUTER & NAVIGATION
// ==========================================
function navigateToTab(tabId) {
  state.activeTab = tabId;
  
  // Hide all view containers, activate targeted one
  document.querySelectorAll('.view-container').forEach(view => {
    view.classList.remove('active');
  });

  const targetView = document.getElementById(`view-${tabId}`);
  if (targetView) {
    targetView.classList.add('active');
    // Scroll window back to top on switch
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // If changing to favorites page, reload it dynamically
  if (tabId === 'favorites') {
    renderFavoritesView();
  }
  // Setup reveal elements
  initScrollReveal();
}

/**
 * Handles incoming hash address changes.
 */
function handleHashRoute() {
  const hash = window.location.hash || '#home';
  
  if (hash.startsWith('#recipe-')) {
    // Open recipe details modal by ID
    const recipeId = hash.replace('#recipe-', '');
    openRecipeModalById(recipeId);
    // Don't modify the active view, let modal float on top of it.
  } else {
    const tabName = hash.replace('#', '');
    const validTabs = ['home', 'categories', 'favorites', 'about'];
    if (validTabs.includes(tabName)) {
      navigateToTab(tabName);
      
      // Update navbar links active styling
      document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
        if (link.getAttribute('data-tab') === tabName) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    } else {
      window.location.hash = '#home';
    }
  }
}

// ==========================================
// MODAL MANAGEMENT
// ==========================================
async function openRecipeModalById(recipeId) {
  const backdrop = document.getElementById('recipe-modal-backdrop');
  const container = document.getElementById('recipe-modal-container');
  if (!backdrop || !container) return;

  // Show loading indicator
  container.innerHTML = `
    <div style="padding: 4rem; text-align: center; color: var(--color-primary);">
      <div class="shimmer" style="width: 80px; height: 80px; border-radius: var(--radius-full); margin: 0 auto 1.5rem auto;"></div>
      <h3 style="font-family: 'Outfit';">Fetching Recipe Details...</h3>
      <p style="color: var(--color-text-secondary); margin-top: 0.5rem;">Gathering ingredients & measures from kitchen...</p>
    </div>
  `;
  backdrop.classList.add('open');
  document.body.style.overflow = 'hidden';

  try {
    let mealDetails = null;

    // Check if we are offline. If yes, check if the meal is in favorites
    if (!navigator.onLine) {
      const favs = getFavorites();
      mealDetails = favs.find(item => String(item.idMeal) === String(recipeId));
      if (!mealDetails) {
        throw new Error('OFFLINE_NO_FAV');
      }
    } else {
      mealDetails = await getMealById(recipeId);
    }

    if (!mealDetails) {
      container.innerHTML = renderEmptyState('no-results', 'Recipe detail lookup failed. This recipe might have been removed.');
      return;
    }

    // Render modal content
    container.innerHTML = renderModalContent(mealDetails);

    // Bind modal actions
    initModalInteractivity(mealDetails, (idMeal, isAdded) => {
      // Sync card icons on the grid
      document.querySelectorAll(`.fav-btn-round[data-id="${idMeal}"]`).forEach(btn => {
        btn.classList.toggle('active', isAdded);
        btn.setAttribute('aria-label', isAdded ? 'Remove from favorites' : 'Add to favorites');
      });
      // If we are on favorites tab, live reload the favorites grid
      if (state.activeTab === 'favorites') {
        renderFavoritesView();
      }
    }, showToast);

  } catch (err) {
    if (err.message === 'OFFLINE_NO_FAV') {
      container.innerHTML = `
        <button class="modal-close-btn" id="modal-close" aria-label="Close modal">
          <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>
        <div style="padding: 4rem 2rem; text-align: center;">
          <span style="font-size: 4rem;">🔌</span>
          <h3 style="font-family: 'Outfit'; margin-top: 1rem;">Offline Mode</h3>
          <p style="color: var(--color-text-secondary); max-width: 400px; margin: 0.5rem auto 1.5rem auto;">
            This recipe is not saved locally. Reconnect to the internet to fetch its preparation steps.
          </p>
        </div>
      `;
      document.getElementById('modal-close').addEventListener('click', () => {
        backdrop.classList.remove('open');
        document.body.style.overflow = '';
      });
    } else {
      console.error('Error loading recipe details:', err);
      container.innerHTML = renderEmptyState('api-error', 'We failed to retrieve the instructions for this plate.');
    }
  }
}

// ==========================================
// IMAGE LAZY LOADING (INTERSECTION OBSERVER)
// ==========================================
function initLazyLoading() {
  const images = document.querySelectorAll('.lazy-load-img');
  
  if ('IntersectionObserver' in window) {
    const imgObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.getAttribute('data-src');
          img.onload = () => {
            img.style.opacity = 1;
            img.removeAttribute('data-src');
          };
          imgObserver.unobserve(img);
        }
      });
    }, { rootMargin: '0px 0px 100px 0px' });

    images.forEach(img => imgObserver.observe(img));
  } else {
    // Fallback if observer not supported
    images.forEach(img => {
      img.src = img.getAttribute('data-src');
      img.style.opacity = 1;
    });
  }
}

// ==========================================
// SCROLL REVEAL (INTERSECTION OBSERVER)
// ==========================================
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal-hidden');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  elements.forEach(el => revealObserver.observe(el));
}

// ==========================================
// COMPONENT RENDERERS
// ==========================================

/**
 * Generates Category cards.
 */
function renderCategoryCard(cat) {
  return `
    <div class="category-card reveal-hidden" data-category="${cat.strCategory}">
      <img src="${cat.strCategoryThumb}" class="category-img" alt="${cat.strCategory}" loading="lazy" />
      <div class="category-overlay">
        <h3 class="category-name">${cat.strCategory}</h3>
        <span class="category-count">Explore &rarr;</span>
      </div>
    </div>
  `;
}

/**
 * Renders popular category widgets in the home screen grid.
 */
function displayCategoryGrids() {
  const homeGrid = document.getElementById('categories-grid-mount');
  const allGrid = document.getElementById('all-categories-grid-mount');

  const popularCats = ['Breakfast', 'Seafood', 'Vegetarian', 'Dessert', 'Chicken', 'Beef', 'Pasta', 'Vegan'];
  
  // Filter core category items
  const popularData = state.categories.filter(c => popularCats.includes(c.strCategory));
  
  if (homeGrid) {
    homeGrid.innerHTML = popularData.map(c => renderCategoryCard(c)).join('');
  }
  if (allGrid) {
    allGrid.innerHTML = state.categories.map(c => renderCategoryCard(c)).join('');
  }

  // Attach card event listeners to trigger category filters
  document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      const categoryName = card.getAttribute('data-category');
      
      // Navigate to Home tab
      window.location.hash = '#home';
      navigateToTab('home');

      // Clear search, activate category chip
      state.searchQuery = '';
      const input = document.getElementById('hero-search-input');
      if (input) input.value = '';

      state.activeFilters.categories = [categoryName];
      
      // Render updated filters UI
      renderFiltersComponent();

      // Scroll to Explorer section
      const explorer = document.getElementById('explorer-section');
      if (explorer) {
        explorer.scrollIntoView({ behavior: 'smooth' });
      }

      // Execute search query
      executeExplorerSearch();
    });
  });
}

/**
 * Refreshes the Filters chip row.
 */
function renderFiltersComponent() {
  const mount = document.getElementById('filters-mount');
  if (!mount) return;

  mount.innerHTML = renderFilters(state.activeFilters);
  
  // Initialize listeners
  initFilters(state.activeFilters, (updatedFilters) => {
    state.activeFilters = updatedFilters;
    executeExplorerSearch();
  });
}

/**
 * Render grid loading skeleton cards.
 */
function renderExplorerSkeletons() {
  const grid = document.getElementById('explorer-grid-mount');
  if (!grid) return;

  let skeletonHtml = '';
  for (let i = 0; i < 6; i++) {
    skeletonHtml += `
      <div class="skeleton-card">
        <div class="skeleton-img shimmer"></div>
        <div class="skeleton-content">
          <div class="skeleton-tag shimmer"></div>
          <div class="skeleton-title shimmer"></div>
          <div class="skeleton-title-2 shimmer"></div>
          <div class="skeleton-footer">
            <div class="skeleton-stat shimmer"></div>
            <div class="skeleton-stat shimmer"></div>
          </div>
        </div>
      </div>
    `;
  }
  grid.innerHTML = skeletonHtml;
}

/**
 * Execute recipes discovery queries combining keywords and tags.
 */
const executeExplorerSearch = debounce(async () => {
  if (state.loadingExplorer) return;
  
  state.loadingExplorer = true;
  renderExplorerSkeletons();
  updateSearchStatusText(true);

  const grid = document.getElementById('explorer-grid-mount');
  if (!grid) return;

  try {
    let meals = [];

    // Offline block checking
    if (!navigator.onLine) {
      showToast("Offline mode active. Searching local database...", "info");
      // Load offline from Favorites local cache filtering by query/categories
      const favs = getFavorites();
      meals = favs.filter(meal => {
        const matchesQuery = !state.searchQuery || meal.strMeal.toLowerCase().includes(state.searchQuery.toLowerCase());
        const matchesCategory = state.activeFilters.categories.length === 0 || 
                               state.activeFilters.categories.includes(meal.strCategory);
        return matchesQuery && matchesCategory;
      });
    } else {
      // 1. Search Query active
      if (state.searchQuery) {
        const queryMeals = await searchMealsByName(state.searchQuery);
        meals = queryMeals || [];
      } 
      // 2. Multi-category filters active
      else if (state.activeFilters.categories.length > 0) {
        // Fetch all selected categories in parallel
        const promises = state.activeFilters.categories.map(cat => filterByCategory(cat));
        const results = await Promise.all(promises);
        
        // Flatten and de-duplicate by idMeal
        const merged = [];
        const seenIds = new Set();
        results.forEach(list => {
          list.forEach(meal => {
            if (!seenIds.has(meal.idMeal)) {
              seenIds.add(meal.idMeal);
              merged.push(meal);
            }
          });
        });
        meals = merged;
      } 
      // 3. Default search view (Empty query and empty category chips)
      else {
        // Search for "" to retrieve standard meal suggestions
        const defaultMeals = await searchMealsByName('');
        meals = defaultMeals || [];
      }
    }

    // Client-side validation of active sub-tags & sorting rule combinations
    let filteredMeals = [...meals];

    // Filter chip: Quick Meals (Estimated prep <= 30 mins)
    if (state.activeFilters.tags.includes('Quick Meals')) {
      filteredMeals = filteredMeals.filter(meal => {
        const id = parseInt(meal.idMeal, 10) || 0;
        const time = ((id % 11) * 5) + 15; // match generatePrepTime formula
        return time <= 30;
      });
    }

    // Sort chip: Popular (Deterministic score by ID)
    if (state.activeFilters.tags.includes('Popular')) {
      filteredMeals.sort((a, b) => {
        const scoreA = (parseInt(a.idMeal, 10) % 10);
        const scoreB = (parseInt(b.idMeal, 10) % 10);
        return scoreB - scoreA; // Descending
      });
    }

    // Sort chip: Newest (Direct numeric ID descending)
    if (state.activeFilters.tags.includes('Newest')) {
      filteredMeals.sort((a, b) => {
        return parseInt(b.idMeal, 10) - parseInt(a.idMeal, 10);
      });
    }

    state.explorerMeals = filteredMeals;
    updateSearchStatusText(false);

    if (filteredMeals.length === 0) {
      grid.innerHTML = renderEmptyState('no-results');
      bindEmptyStateActions();
      return;
    }

    // Render cards
    grid.innerHTML = filteredMeals.map(meal => {
      const isFav = isFavorite(meal.idMeal);
      return renderRecipeCard(meal, isFav);
    }).join('');

    // Bind interactions (Card Heart clicks and Quick View clicks)
    bindCardGridListeners(grid);
    initLazyLoading();

  } catch (err) {
    console.error('Explorer query failure:', err);
    if (err.message === 'OFFLINE') {
      grid.innerHTML = renderEmptyState('offline');
    } else {
      grid.innerHTML = renderEmptyState('api-error');
    }
    bindEmptyStateActions();
  } finally {
    state.loadingExplorer = false;
  }
}, 300);

/**
 * Updates search breadcrumb headers dynamically.
 */
function updateSearchStatusText(isLoading) {
  const bar = document.getElementById('explorer-status');
  const text = document.getElementById('status-text');
  if (!bar || !text) return;

  const hasSearch = state.searchQuery.trim() !== '';
  const hasCategories = state.activeFilters.categories.length > 0;
  const hasTags = state.activeFilters.tags.length > 0;

  if (isLoading) {
    bar.style.display = 'flex';
    text.textContent = 'Searching FlavorVerse catalog...';
    return;
  }

  if (hasSearch || hasCategories || hasTags) {
    bar.style.display = 'flex';
    let labels = [];
    if (hasSearch) labels.push(`"${state.searchQuery}"`);
    if (hasCategories) labels.push(`Categories: [${state.activeFilters.categories.join(', ')}]`);
    if (hasTags) labels.push(`Filters: [${state.activeFilters.tags.join(', ')}]`);
    
    text.textContent = `Showing results for ${labels.join(' • ')} (${state.explorerMeals.length} found)`;
  } else {
    bar.style.display = 'none';
  }
}

/**
 * Binds click events on Recipe Card buttons in a parent grid container.
 * @param {HTMLElement} container 
 */
function bindCardGridListeners(container) {
  // Favorite heart buttons
  container.querySelectorAll('.fav-btn-round').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const mealId = btn.getAttribute('data-id');
      const mealObj = state.explorerMeals.find(m => String(m.idMeal) === String(mealId)) || 
                      state.trendingMeals.find(m => String(m.idMeal) === String(mealId)) ||
                      (state.featuredMeal && String(state.featuredMeal.idMeal) === String(mealId)) ||
                      getFavorites().find(m => String(m.idMeal) === String(mealId));

      if (mealObj) {
        const isAdded = toggleFavorite(mealObj);
        btn.classList.toggle('active', isAdded);
        btn.setAttribute('aria-label', isAdded ? 'Remove from favorites' : 'Add to favorites');
        
        showToast(
          isAdded ? `Saved "${mealObj.strMeal}" to favorites!` : `Removed "${mealObj.strMeal}" from favorites`, 
          isAdded ? 'success' : 'info'
        );

        // Sync all buttons on the screen with this ID
        document.querySelectorAll(`.fav-btn-round[data-id="${mealId}"]`).forEach(el => {
          if (el !== btn) el.classList.toggle('active', isAdded);
        });

        if (state.activeTab === 'favorites') {
          renderFavoritesView();
        }
      }
    });
  });

  // Quick view triggers & Image navigations
  container.querySelectorAll('.quick-view-btn, .recipe-card-img, .recipe-card-title').forEach(el => {
    el.addEventListener('click', (e) => {
      // Find card node
      const card = el.closest('.recipe-card');
      if (card) {
        const id = card.getAttribute('data-id');
        window.location.hash = `#recipe-${id}`;
      }
    });
  });
}

/**
 * Binds buttons inside negative EmptyState templates.
 */
function bindEmptyStateActions() {
  // Reset Search
  const resetBtn = document.getElementById('empty-state-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.searchQuery = '';
      state.activeFilters = { categories: [], tags: [] };
      
      const input = document.getElementById('hero-search-input');
      if (input) input.value = '';
      
      renderFiltersComponent();
      executeExplorerSearch();
    });
  }

  // Surprise Me / Random
  const randomBtn = document.getElementById('empty-state-random-btn');
  if (randomBtn) {
    randomBtn.addEventListener('click', triggerRandomRecipeModal);
  }

  // Discover Recipes (from empty favorites)
  const exploreBtn = document.getElementById('empty-state-explore-btn');
  if (exploreBtn) {
    exploreBtn.addEventListener('click', () => {
      navigateToTab('home');
      window.location.hash = '#home';
    });
  }

  // Retry Connection
  const retryBtn = document.getElementById('empty-state-retry-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      window.location.reload();
    });
  }
}

// ==========================================
// FEATURED & TRENDING FETCHERS
// ==========================================
async function loadFeaturedRecipe() {
  const mount = document.getElementById('featured-recipe-mount');
  if (!mount) return;

  mount.innerHTML = `
    <div class="featured-card shimmer" style="min-height: 380px;"></div>
  `;

  try {
    const meal = await getRandomMeal();
    if (!meal) throw new Error('NO_MEAL');
    state.featuredMeal = meal;

    const isFav = isFavorite(meal.idMeal);
    
    // Clean description fallback
    const desc = meal.strInstructions || 'No description instructions provided. Open recipe details for list of ingredients and culinary preparation stages.';

    mount.innerHTML = `
      <div class="featured-card reveal-hidden" id="featured-recipe-card">
        <div class="featured-img-wrapper">
          <img src="${meal.strMealThumb}" class="featured-img" alt="${meal.strMeal}" loading="eager" />
          <span class="featured-badge">Featured Recipe</span>
        </div>
        <div class="featured-info">
          <div class="featured-tags">
            <span class="tag-badge category">${meal.strCategory || 'Recipe'}</span>
            <span class="tag-badge cuisine">${meal.strArea || 'Gourmet'}</span>
          </div>
          <h3 class="featured-title">${meal.strMeal}</h3>
          <p class="featured-desc">${desc}</p>
          
          <div class="featured-stats">
            <div class="stat-item">
              <svg class="stat-icon" viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
              <span>Quick Cooking</span>
            </div>
            <div class="stat-item">
              <svg class="stat-icon" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/></svg>
              <span>Real nutrition logs</span>
            </div>
          </div>

          <div style="display:flex; gap:1rem;">
            <button class="search-btn" id="featured-view-btn" style="border-radius:var(--radius-md);" data-id="${meal.idMeal}">
              View Recipe
            </button>
            <button 
              class="fav-btn-round ${isFav ? 'active' : ''}" 
              data-id="${meal.idMeal}" 
              id="featured-fav-btn"
              aria-label="Favorite featured recipe"
            >
              <svg viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;

    // Bind card buttons
    document.getElementById('featured-view-btn').addEventListener('click', () => {
      window.location.hash = `#recipe-${meal.idMeal}`;
    });

    const favBtn = document.getElementById('featured-fav-btn');
    favBtn.addEventListener('click', () => {
      const isAdded = toggleFavorite(meal);
      favBtn.classList.toggle('active', isAdded);
      showToast(isAdded ? `Saved "${meal.strMeal}" to favorites!` : `Removed "${meal.strMeal}" from favorites`, isAdded ? 'success' : 'info');
      
      // Sync on grids
      document.querySelectorAll(`.fav-btn-round[data-id="${meal.idMeal}"]`).forEach(btn => {
        if (btn !== favBtn) btn.classList.toggle('active', isAdded);
      });
    });

    initScrollReveal();

  } catch (err) {
    console.error('Featured recipe fetch failed:', err);
    mount.innerHTML = `<p style="text-align: center; color: var(--color-text-secondary);">Could not load daily featured recipe. Please refresh.</p>`;
  }
}

async function loadTrendingRecipes() {
  const mount = document.getElementById('trending-carousel-mount');
  if (!mount) return;

  mount.innerHTML = `
    <div style="display: flex; gap: 2rem; overflow: hidden; padding: 1rem 0;">
      <div class="skeleton-card shimmer" style="flex: 0 0 30%; height: 350px;"></div>
      <div class="skeleton-card shimmer" style="flex: 0 0 30%; height: 350px;"></div>
      <div class="skeleton-card shimmer" style="flex: 0 0 30%; height: 350px;"></div>
    </div>
  `;

  try {
    // To speed up loading trending items, we fetch a list from the "Seafood" category list.
    const seafoodList = await filterByCategory('Seafood');
    
    // Take a random slice of 6 recipes
    const shuffled = seafoodList.sort(() => 0.5 - Math.random());
    state.trendingMeals = shuffled.slice(0, 6);

    mount.innerHTML = renderCarousel(state.trendingMeals);

    // Initialize carousel layout & handlers
    initCarousel();
    
    // Bind listeners
    const track = document.getElementById('carousel-track');
    if (track) {
      bindCardGridListeners(track);
      initLazyLoading();
    }
  } catch (err) {
    console.error('Trending carousel load failed:', err);
    mount.innerHTML = `<p style="text-align: center; color: var(--color-text-secondary);">Failed to load trending items.</p>`;
  }
}

// ==========================================
// FAVORITES VIEW RENDERER
// ==========================================
function renderFavoritesView() {
  const grid = document.getElementById('favorites-grid-mount');
  if (!grid) return;

  const favorites = getFavorites();

  if (favorites.length === 0) {
    grid.innerHTML = renderEmptyState('no-favorites');
    bindEmptyStateActions();
    return;
  }

  // Render cards
  grid.innerHTML = favorites.map(recipe => {
    return renderRecipeCard(recipe, true);
  }).join('');

  bindCardGridListeners(grid);
  initLazyLoading();
}

// ==========================================
// SURPRISE ME ACTIONS
// ==========================================
async function triggerRandomRecipeModal() {
  if (state.loadingExplorer) return;
  
  showToast('Rolling custom culinary dice...', 'info');

  try {
    const meal = await getRandomMeal();
    if (meal) {
      window.location.hash = `#recipe-${meal.idMeal}`;
    }
  } catch (err) {
    showToast('Failed to retrieve random plate. Check internet connection.', 'error');
  }
}

// ==========================================
// CORE INITIALIZERS
// ==========================================

/**
 * Mounts standard UI wrappers: navbar header, hero cards.
 */
function mountCoreLayouts() {
  document.getElementById('navbar-mount').innerHTML = renderNavbar('home');
  document.getElementById('hero-mount').innerHTML = renderHero();
  
  // Initialize typewriter subtitle
  initHeroTypewriter();
  
  // Attach search listeners
  const form = document.getElementById('hero-search-form');
  const input = document.getElementById('hero-search-input');
  const randomBtn = document.getElementById('hero-random-btn');

  if (form && input) {
    const searchHandler = (e) => {
      if (e) e.preventDefault();
      
      const query = input.value.trim();
      state.searchQuery = query;

      if (query) {
        addRecentSearch(query);
        refreshRecentHistoryTags();
      }

      // Scroll explorer into focus
      const explorer = document.getElementById('explorer-section');
      if (explorer) {
        explorer.scrollIntoView({ behavior: 'smooth' });
      }

      executeExplorerSearch();
    };

    form.addEventListener('submit', searchHandler);
    
    // Live Search on input (debounced automatically in search execution)
    input.addEventListener('input', () => {
      state.searchQuery = input.value;
      executeExplorerSearch();
    });
  }

  if (randomBtn) {
    randomBtn.addEventListener('click', triggerRandomRecipeModal);
  }

  // Bind recent history tags
  refreshRecentHistoryTags();
}

/**
 * Re-binds search history tags and clear actions.
 */
function refreshRecentHistoryTags() {
  const box = document.getElementById('recent-searches-box');
  if (!box) return;

  box.innerHTML = renderRecentSearchesHtml();

  // Bind tag clicks
  box.querySelectorAll('.recent-tag').forEach(tag => {
    tag.addEventListener('click', () => {
      const q = tag.getAttribute('data-query');
      const input = document.getElementById('hero-search-input');
      if (input) {
        input.value = q;
        state.searchQuery = q;
        
        // Scroll explorer to view
        const explorer = document.getElementById('explorer-section');
        if (explorer) explorer.scrollIntoView({ behavior: 'smooth' });
        
        executeExplorerSearch();
      }
    });
  });

  // Bind clear actions
  const clearBtn = document.getElementById('clear-history-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearRecentSearches();
      refreshRecentHistoryTags();
      showToast('Search history cleared.', 'info');
    });
  }
}

/**
 * Resets search queries, tags, and status breadcrumbs.
 */
function bindExplorerResetEvents() {
  const resetBtn = document.getElementById('status-reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.searchQuery = '';
      state.activeFilters = { categories: [], tags: [] };
      
      const input = document.getElementById('hero-search-input');
      if (input) input.value = '';
      
      renderFiltersComponent();
      executeExplorerSearch();
    });
  }
}

// ==========================================
// SYSTEM NETWORK EVENT LISTENERS
// ==========================================
window.addEventListener('online', () => {
  showToast('Back online! Connecting culinary servers...', 'success');
  executeExplorerSearch();
});

window.addEventListener('offline', () => {
  showToast('Network connection lost. Offline search activated.', 'error');
  executeExplorerSearch();
});

// ==========================================
// SYSTEM INITS ON PAGE LOAD
// ==========================================
async function initApplication() {
  // 1. Mount layouts & widgets
  mountCoreLayouts();

  // 2. Initialize sticky navigation controls
  initNavbar((tab) => {
    window.location.hash = `#${tab}`;
  });

  // 3. Render filters
  renderFiltersComponent();
  bindExplorerResetEvents();

  // 4. Handle route hash navigation
  window.addEventListener('hashchange', handleHashRoute);
  
  // 5. Fetch static recipes categories list
  try {
    state.categories = await listCategories();
    displayCategoryGrids();
  } catch (err) {
    console.error('Core categories bootstrap failed:', err);
    showToast('Failed to sync food categories.', 'error');
  }

  // 6. Preload featured recipe card & trending carousels
  loadFeaturedRecipe();
  loadTrendingRecipes();

  // 7. Render explorer results grid
  executeExplorerSearch();

  // 8. Execute active hash routes on page load
  if (window.location.hash) {
    handleHashRoute();
  } else {
    window.location.hash = '#home';
  }
}

// Boot application
document.addEventListener('DOMContentLoaded', initApplication);
