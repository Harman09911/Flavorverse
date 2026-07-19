# FlavorVerse — Premium Recipe Discovery Platform

FlavorVerse is a complete, production-ready recipe exploration web application built from scratch using Vite, Vanilla HTML5/CSS3/JavaScript (ES6+), and TheMealDB API. 

Designed like a commercial SaaS discovery platform, FlavorVerse features a modern, premium interface with a carefully crafted Emerald-Teal color scheme, glassmorphism UI overlays, dynamic search history, responsive slider carousels, and client-side multi-filter composition.

---

## 📸 Interface Preview (Screenshots Placeholder)

```
┌─────────────────────────────────────────────────────────────┐
│                       FlavorVerse                           │
│  [Home]      [Categories]      [Favorites]      [About]     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│         Discover the Art of Flavorful Cooking               │
│      [ Search recipes...                    ] [Search]      │
│                                                             │
│    [Surprise Me!]                     (Avocado Icon)        │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  Trending Recipes                  Categories               │
│  ┌───────────┐ ┌───────────┐      ┌───────────┐ ┌───────────┐│
│  │ Salmon    │ │ Tacos     │      │ Dessert   │ │ Vegan     ││
│  │ 30m • Easy│ │ 20m • Easy│      │ Explore   │ │ Explore   ││
│  └───────────┘ └───────────┘      └───────────┘ └───────────┘│
└─────────────────────────────────────────────────────────────┘
```

*Note: UI design highlights include animated typographic subtitles, floating organic ingredient illustrations, custom CSS card scaling, hover elevation indicators, and responsive grid reflows.*

---

## ✨ Features

- 📱 **Fully Responsive Layout**: Fits smoothly across all device sizes (320px Mobile S up to 1920px Full HD Desktop) without horizontal scroll overflows.
- 🎨 **Premium Aesthetic**: Curated Emerald Green (#0F766E) and Teal (#14B8A6) color theme, using Outfit (headings) and Inter (body) typography, soft drop shadows, and subtle micro-interactions.
- ⚡ **Instant Client-Side Caching**: Search queries, categories, and meal lookups are cached locally in memory to save network overhead and make navigation instant.
- 🎛️ **Combined Multi-Filters**: Allows combining Category selection chips (Seafood, Vegetarian, etc.) with sorting and cooking conditions (e.g. Quick Meals, Popular, Newest) processed client-side.
- 🔍 **Dynamic Live Search**: Real-time searching with keyboard debouncing, complete with recent search history memory tags.
- ❤️ **Offline Favorites & Bookmarks**: Save recipes to a custom cookbook using LocalStorage. The full recipe cards and modal instructions are accessible even when completely offline.
- 📑 **Interactive Recipe details Modal**:
  - Immersive banner visual overlays.
  - Interactive ingredients checklist (cross out ingredients as you prepare them).
  - Step-by-step numbered preparation instructions.
  - Built-in embedded YouTube visual instructions player.
  - Deterministic serving adjustments and real-time nutritional facts dashboard.
  - Quick action toolbar (Save, Print, Share Link, Copy Ingredients list to clipboard).
- 🖨️ **Print Stylesheet Overlay**: A dedicated `@media print` print layout that formats the recipe details nicely for printing, automatically hiding headers, footers, video boxes, and navigation.
- 🔌 **Resilient Network & Offline States**: Full window listening for network status changes, showing toast alerts and rendering dedicated offline empty states when connection is lost.
- ♿ **Strict Accessibility**: Fully semantic HTML structure, proper ARIA labeling attributes, keyboard modal trap setups, and clear focus-visible outlines.
- ⚡ **Optimized Performance**: Image lazy loading via standard `loading="lazy"` combined with browser `IntersectionObserver` fading transitions, minimal layout shifts (CLS), and throttled/debounced event triggers.

---

## 📂 Folder Structure

```
FlavorVerse/
├── dist/                   # Production build outputs (ready for deployment)
├── public/
│   └── favicon.svg         # FlavorVerse brand logo icon
├── src/
│   ├── assets/
│   │   └── logo.svg        # SVG logo asset
│   ├── components/
│   │   ├── Navbar.js       # Sticky, responsive navbar & mobile slide panel
│   │   ├── Hero.js         # Search container, histories, and typewriter animations
│   │   ├── RecipeCard.js   # Lazy-load image card with favorite heart triggers
│   │   ├── RecipeModal.js  # Recipe detail sheets, YouTube embeds & toolbar events
│   │   ├── Carousel.js     # Swipe-friendly desktop slider & mobile lists
│   │   ├── Filters.js      # Combined category and sort conditions chips UI
│   │   └── EmptyState.js   # Offline, empty search, and connection-issue templates
│   ├── styles/
│   │   ├── variables.css   # Color palette tokens, border radii, and cubic-beziers
│   │   ├── components.css  # Layout rules for navbar, modal, carousels, and toasts
│   │   └── utilities.css   # Shimmer animations, glassmorphism, and scroll reveals
│   ├── utils/
│   │   ├── helpers.js      # Prep time estimators, nutrition calculators, and debouncers
│   │   └── storage.js      # LocalStorage managers for search query cache and favorites
│   ├── api/
│   │   └── mealApi.js      # Cached fetch client interfacing TheMealDB API
│   ├── js/
│   │   └── .gitkeep        # Placeholder for external JS script extensions
│   ├── images/
│   │   └── .gitkeep        # Placeholder for offline assets/media
│   ├── main.js             # Main orchestrator, routes parser, and boot scripts
│   └── style.css           # Global resets and CSS import entries
├── index.html              # Main HTML entry with SEO keywords & font bindings
├── package.json            # Node project configuration
├── vite.config.js          # Vite server and bundler settings
└── README.md               # Product manual
```

---

## 🛠️ Technologies Used

- **HTML5**: Semantic tags (`<article>`, `<header>`, `<main>`, `<aside>`, `<nav>`) and ARIA elements.
- **CSS3**: Variables, Flexbox, CSS Grid, Custom scrollbars, keyframe animations, `@media print` stylesheets.
- **Vanilla JavaScript (ES6+)**: Custom Router, modular exports, IntersectionObserver, Debounce logic, LocalStorage.
- **Fetch API**: Asynchronous API calls.
- **Vite**: Rapid local bundling and build optimizations.

---

## 🔌 API Information

This application integrates with **TheMealDB API** (Free Tier):
- Base URL: `https://www.themealdb.com/api/json/v1/1`
- Endpoints utilized:
  - Search by query name: `/search.php?s=QUERY`
  - Lookup detailed recipe by ID: `/lookup.php?i=ID`
  - Fetch a random meal: `/random.php`
  - Filter meals by Category name: `/filter.php?c=CATEGORY`

*Because the free API does not supply parameters like prep-time, difficulty scales, or nutritional metrics, FlavorVerse implements deterministic generators inside the utility layer to produce stable metrics matched directly with the recipe attributes.*

---

## ⚙️ Installation & Setup

Ensure you have **Node.js (v18+)** installed.

1. Clone or download the repository into your workspace:
   ```bash
   cd FlavorVerse
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start local development server:
   ```bash
   npm run dev
   ```
   *The application will open automatically at `http://localhost:3000`.*

---

## 🚀 Production Build

To generate an optimized bundle:

```bash
npm run build
```

This generates a compiled `dist/` directory containing minified HTML, optimized assets, and minified JS/CSS.

You can preview the built site locally using:
```bash
npm run preview
```

---

## ☁️ Deployment to Netlify

The output in the `dist` folder is designed to be fully static and ready for direct hosting.

### Method 1: Netlify Drag & Drop (Fastest)
1. Build the project: `npm run build`
2. Open [Netlify App](https://app.netlify.com/).
3. Drag the compiled `dist/` folder directly onto the deployment landing grid.

### Method 2: Git Integration (Continuous Deployment)
1. Commit the workspace files (excluding `dist/` and `node_modules/`) and push to GitHub/GitLab.
2. In Netlify dashboard, click **Add new site** &rarr; **Import an existing project**.
3. Select your repository.
4. Set the following Build settings:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
5. Click **Deploy Site**.

---

## 🔮 Future Improvements

1. **Meal Planner Calendar**: Integrate a planner calendar where users can drag and drop recipes from their Favorites into specific days of the week.
2. **Pantry Inventory Matcher**: Allow users to input a list of ingredients they have in their fridge, and find recipes where they match at least 50% of the required ingredients.
3. **Servings Calculator (Dynamic Scale)**: Dynamically scale ingredient measurements when a user changes the servings counts in the detail view.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.

---

## ✍️ Author

**FlavorVerse Creative Team**
- Lead Frontend Architect & Designer
- Pairs: pair programming with Antigravity AI
