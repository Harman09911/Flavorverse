import { renderRecipeCard } from './RecipeCard.js';
import { isFavorite } from '../utils/storage.js';

/**
 * Renders the Carousel layout container.
 * @param {Array<Object>} recipes List of recipe items
 * @returns {string} HTML string
 */
export function renderCarousel(recipes) {
  if (!recipes || recipes.length === 0) {
    return `<p style="text-align: center; color: var(--color-text-secondary);">No trending recipes available.</p>`;
  }

  const slidesHtml = recipes.map(recipe => {
    const isFav = isFavorite(recipe.idMeal);
    const cardHtml = renderRecipeCard(recipe, isFav);
    return `
      <div class="carousel-slide">
        ${cardHtml}
      </div>
    `;
  }).join('');

  return `
    <div class="carousel-wrapper">
      <button class="carousel-control prev" id="carousel-prev" aria-label="Previous trending recipe" disabled>
        <svg viewBox="0 0 24 24">
          <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
        </svg>
      </button>
      
      <div class="carousel-container" id="carousel-container">
        <div class="carousel-track" id="carousel-track">
          ${slidesHtml}
        </div>
      </div>
      
      <button class="carousel-control next" id="carousel-next" aria-label="Next trending recipe">
        <svg viewBox="0 0 24 24">
          <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>
        </svg>
      </button>
    </div>
  `;
}

/**
 * Initializes listeners, offsets, snaps, and sliding widths for the desktop slider.
 */
export function initCarousel() {
  const track = document.getElementById('carousel-track');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  
  if (!track || !prevBtn || !nextBtn) return;

  let currentOffset = 0;

  function getVisibleCardsCount() {
    const w = window.innerWidth;
    if (w > 1024) return 3;
    if (w > 768) return 2;
    return 1;
  }

  function updateCarouselLayout() {
    const slides = track.querySelectorAll('.carousel-slide');
    const total = slides.length;
    const visible = getVisibleCardsCount();
    const maxOffset = Math.max(0, total - visible);

    // Bound offset
    if (currentOffset > maxOffset) currentOffset = maxOffset;
    if (currentOffset < 0) currentOffset = 0;

    if (total > 0 && window.innerWidth > 768) {
      // Measure elements
      const slideWidth = slides[0].getBoundingClientRect().width;
      // Get gap value from CSS variable (2rem = 32px or compute computedStyle gap)
      const computedStyle = window.getComputedStyle(track);
      const gap = parseFloat(computedStyle.gap) || 32;

      const translation = currentOffset * (slideWidth + gap);
      track.style.transform = `translateX(-${translation}px)`;
      
      // Update buttons disable state
      prevBtn.disabled = currentOffset === 0;
      nextBtn.disabled = currentOffset >= maxOffset;
      
      prevBtn.style.display = 'flex';
      nextBtn.style.display = 'flex';
    } else {
      // Mobile native overflow horizontal scrolling
      track.style.transform = 'none';
      prevBtn.style.display = 'none';
      nextBtn.style.display = 'none';
    }
  }

  prevBtn.addEventListener('click', () => {
    if (currentOffset > 0) {
      currentOffset--;
      updateCarouselLayout();
    }
  });

  nextBtn.addEventListener('click', () => {
    const slides = track.querySelectorAll('.carousel-slide');
    const total = slides.length;
    const visible = getVisibleCardsCount();
    const maxOffset = total - visible;

    if (currentOffset < maxOffset) {
      currentOffset++;
      updateCarouselLayout();
    }
  });

  // Re-calculate on resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(updateCarouselLayout, 100);
  });

  // Execute on load
  updateCarouselLayout();
}
