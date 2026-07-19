/**
 * Generates the Navbar HTML layout.
 * @param {'home'|'categories'|'favorites'|'about'} activeTab 
 * @returns {string} HTML Template string
 */
export function renderNavbar(activeTab = 'home') {
  return `
    <nav class="navbar" id="main-navbar">
      <div class="container navbar-container">
        <a href="#home" class="logo" id="logo-link">
          <svg class="logo-icon" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
          </svg>
          FlavorVerse
        </a>
        <ul class="nav-links">
          <li><a href="#home" class="nav-link ${activeTab === 'home' ? 'active' : ''}" data-tab="home">Home</a></li>
          <li><a href="#categories" class="nav-link ${activeTab === 'categories' ? 'active' : ''}" data-tab="categories">Categories</a></li>
          <li><a href="#favorites" class="nav-link ${activeTab === 'favorites' ? 'active' : ''}" data-tab="favorites">Favorites</a></li>
          <li><a href="#about" class="nav-link ${activeTab === 'about' ? 'active' : ''}" data-tab="about">About</a></li>
        </ul>
        <button class="hamburger" id="hamburger-btn" aria-label="Toggle mobile menu" aria-expanded="false">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
      <div class="mobile-nav" id="mobile-nav-menu">
        <a href="#home" class="mobile-nav-link ${activeTab === 'home' ? 'active' : ''}" data-tab="home">Home</a>
        <a href="#categories" class="mobile-nav-link ${activeTab === 'categories' ? 'active' : ''}" data-tab="categories">Categories</a>
        <a href="#favorites" class="mobile-nav-link ${activeTab === 'favorites' ? 'active' : ''}" data-tab="favorites">Favorites</a>
        <a href="#about" class="mobile-nav-link ${activeTab === 'about' ? 'active' : ''}" data-tab="about">About</a>
      </div>
    </nav>
  `;
}

/**
 * Attaches event listeners for scroll effects and menu opening.
 * @param {Function} onTabChange Callback when a tab is clicked
 */
export function initNavbar(onTabChange) {
  const navbar = document.getElementById('main-navbar');
  const hamburger = document.getElementById('hamburger-btn');
  const mobileNav = document.getElementById('mobile-nav-menu');
  const allLinks = document.querySelectorAll('.nav-link, .mobile-nav-link, #logo-link');

  // Sticky Scroll styling
  const checkScroll = () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', checkScroll);
  checkScroll(); // Check immediately on boot

  // Hamburger click
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    mobileNav.classList.toggle('open', isOpen);
  });

  // Event dispatching for links
  allLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Close mobile drawer
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('open');

      const tab = link.getAttribute('data-tab') || 'home';
      
      // Update visual active classes
      document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(el => {
        if (el.getAttribute('data-tab') === tab) {
          el.classList.add('active');
        } else {
          el.classList.remove('active');
        }
      });

      if (onTabChange) {
        onTabChange(tab);
      }
    });
  });
}
