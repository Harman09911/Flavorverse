import { getRecentSearches, clearRecentSearches } from '../utils/storage.js';

/**
 * Generates the HTML layout for the Hero section.
 * @returns {string} HTML string
 */
export function renderHero() {
  const recentHtml = renderRecentSearchesHtml();

  return `
    <section class="hero animate-fade-in" id="hero-section">
      <div class="container hero-layout">
        <div class="hero-content">
          <div class="hero-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
            </svg>
            Discover over 500+ recipes
          </div>
          <h1 class="hero-title">
            Discover the Art of <br><span>Flavorful Cooking</span>
          </h1>
          
          <div class="hero-subtitle-container">
            <p class="hero-subtitle">
              Your gateway to <span id="hero-rotating-text" style="color: var(--color-secondary); font-weight: 600;">Exquisite Meals</span>
            </p>
          </div>

          <div class="search-container">
            <form id="hero-search-form" onsubmit="event.preventDefault();">
              <div class="search-box-wrapper">
                <svg class="search-icon-inside" viewBox="0 0 24 24">
                  <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                </svg>
                <input 
                  type="text" 
                  id="hero-search-input" 
                  class="search-input" 
                  placeholder="Search by recipe name, ingredient, or area..."
                  aria-label="Search recipes"
                  autocomplete="off"
                />
                <button type="submit" class="search-btn" id="hero-search-btn">
                  Search
                </button>
              </div>
            </form>
            
            <div class="hero-actions">
              <button class="random-btn pulse-accent-btn" id="hero-random-btn" aria-label="Explore random recipe">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.45 20 9.5V4h-5.5zm.67 9.83l-1.41 1.41 3.16 3.16L19 16.5V22h-5.5l2.04-2.04-3.37-3.37z"/>
                </svg>
                Surprise Me!
              </button>
              <a href="#categories" class="cta-btn" id="hero-explore-btn">Explore Categories</a>
            </div>

            <div id="recent-searches-box">
              ${recentHtml}
            </div>
          </div>
        </div>

        <div class="hero-visual">
          <div class="main-illustration-wrapper">
            <!-- Modern background salad or gourmet plate as high quality illustration representation -->
            <img 
              src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600" 
              class="main-food-img" 
              alt="Healthy Gourmet Food Bowl"
              loading="eager"
            />
            
            <!-- Floating icons for organic/chef design style -->
            <div class="floating-element pos-1 floating-icon" title="Avocado">
              <span class="float-icon">🥑</span>
            </div>
            <div class="floating-element pos-2 floating-icon-delayed" title="Salad Cooker">
              <span class="float-icon">🥗</span>
            </div>
            <div class="floating-element pos-3 floating-icon" title="Chef Hat">
              <span class="float-icon">👩‍🍳</span>
            </div>
            <div class="floating-element pos-4 floating-icon-delayed" title="Spaghetti bowl">
              <span class="float-icon">🍝</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

/**
 * Compiles history searches list HTML.
 * @returns {string}
 */
export function renderRecentSearchesHtml() {
  const history = getRecentSearches();
  if (history.length === 0) return '';

  const tags = history.map(item => `
    <span class="recent-tag" data-query="${escapeHtml(item)}">${escapeHtml(item)}</span>
  `).join('');

  return `
    <div class="recent-searches animate-fade-in">
      <span class="recent-title">Recent:</span>
      ${tags}
      <button class="clear-history-btn" id="clear-history-btn">Clear History</button>
    </div>
  `;
}

/**
 * HTML escaper helper.
 */
function escapeHtml(str) {
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
}

/**
 * Runs typewriter animation loop in the subtitle.
 */
export function initHeroTypewriter() {
  const target = document.getElementById('hero-rotating-text');
  if (!target) return;

  const words = ['Exquisite Meals', 'Organic Cuisines', 'Quick Delights', 'Classic Desserts', 'Healthy Options'];
  let wordIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let delay = 150;

  function type() {
    const currentWord = words[wordIdx];
    
    if (isDeleting) {
      target.textContent = currentWord.substring(0, charIdx - 1);
      charIdx--;
      delay = 60;
    } else {
      target.textContent = currentWord.substring(0, charIdx + 1);
      charIdx++;
      delay = 120;
    }

    if (!isDeleting && charIdx === currentWord.length) {
      // Pause at full word
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      wordIdx = (wordIdx + 1) % words.length;
      delay = 500;
    }

    setTimeout(type, delay);
  }

  setTimeout(type, 500);
}
