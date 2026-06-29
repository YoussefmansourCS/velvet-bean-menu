/**
 * VELVET BEAN CAFE - QR MENU APP
 * Reads menu data from menu-data.json
 * No hardcoded data - everything loads dynamically
 */

// ============================================
// DATA STORE - Loaded from menu-data.json
// ============================================
let MENU_DATA = null;

// Load menu data from JSON file
async function loadMenuData() {
  try {
    // Try Netlify function API first (for deployed version)
    const response = await fetch('/.netlify/functions/menu?v=' + Date.now());
    if (!response.ok) throw new Error('Failed to load from API');
    MENU_DATA = await response.json();
    return MENU_DATA;
  } catch (err) {
    console.log('API failed, trying local file:', err);
    // Fallback to local file (for local development)
    try {
      const response = await fetch('menu-data.json?v=' + Date.now());
      if (!response.ok) throw new Error('Failed to load menu-data.json');
      MENU_DATA = await response.json();
      return MENU_DATA;
    } catch (err2) {
      console.error('Error loading menu data:', err2);
      document.body.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;min-height:100vh;
                    font-family:'Inter',system-ui;text-align:center;padding:40px 20px;
                    background:#F8F5F0;">
          <div style="max-width:400px;">
            <div style="font-size:3rem;margin-bottom:16px;">⚠️</div>
            <h1 style="font-family:'Playfair Display',serif;color:#2B1B17;font-size:1.75rem;margin-bottom:12px;">
              Menu Data Not Found
            </h1>
            <p style="color:#8B7B6E;line-height:1.6;margin-bottom:8px;">
              Could not load menu data from server or local file.
            </p>
          </div>
        </div>
      `;
      throw err2;
    }
  }
}

// ============================================
// ICON SVGs
// ============================================
const ICONS = {
  coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>`,
  mug: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>`,
  ice: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>`,
  cake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16h16"/><path d="M12 4v4"/><path d="M8 8h8"/><path d="M12 8v4"/></svg>`,
  sandwich: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 6h18v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z"/><path d="M3 6l3-3h12l3 3"/><line x1="12" y1="6" x2="12" y2="20"/></svg>`,
  vegan: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/><path d="M8 12l3 3 5-5"/></svg>`,
  'gluten-free': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-5"/></svg>`,
  vegetarian: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M8 12l3 3 5-5"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.5C11.6 3.9 15 2 15 2s-2 3.4-2 6.5c0 2.8 1.7 5.5 3.5 7.5"/><path d="M14 14c-1.5 1.5-3 2-5 2s-3.5-.5-5-2"/></svg>`
};

// ============================================
// UTILITIES
// ============================================
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(price);
};

const slugToLabel = (slug) => {
  return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
};

const getDayName = (day) => {
  const days = { monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun' };
  return days[day] || day;
};

// ============================================
// RENDER FUNCTIONS
// ============================================

function renderCategories() {
  const grid = $('#categoriesGrid');
  if (!grid) return;

  const html = MENU_DATA.categories.map(cat => {
    const iconSvg = ICONS[cat.icon] || ICONS.coffee;
    return `
      <button class="category-card" data-category="${cat.id}" role="tab" aria-label="View ${cat.name} menu" tabindex="0">
        <div class="category-card-icon" aria-hidden="true">${iconSvg}</div>
        <h3 class="category-card-name">${cat.name}</h3>
        <p class="category-card-desc">${cat.description}</p>
      </button>
    `;
  }).join('');

  grid.innerHTML = html;

  $$('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      filterMenu(card.dataset.category);
      scrollToSection('menu');
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        filterMenu(card.dataset.category);
        scrollToSection('menu');
      }
    });
  });
}

function renderMenuFilters() {
  const filtersContainer = $('#menuFilters');
  if (!filtersContainer) return;

  const allBtn = filtersContainer.querySelector('[data-category="all"]');

  MENU_DATA.categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'menu-filter';
    btn.dataset.category = cat.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', 'false');
    btn.setAttribute('aria-controls', 'menuGrid');
    btn.textContent = cat.name;
    filtersContainer.appendChild(btn);
  });

  $$('.menu-filter').forEach(btn => {
    btn.addEventListener('click', () => filterMenu(btn.dataset.category));
  });
}

function renderMenuItems(items = MENU_DATA.menuItems) {
  const grid = $('#menuGrid');
  if (!grid) return;

  const html = items.map(item => {
    const badgeHtml = item.badge
      ? `<span class="menu-item-badge ${item.badge.toLowerCase().replace(/\s+/g, '-').replace(/'/g, '').replace(/best-seller/, 'popular')}">${item.badge}</span>`
      : '';

    const dietaryHtml = item.dietary && item.dietary.length > 0
      ? item.dietary.map(d => {
          const iconSvg = ICONS[d] || ICONS.leaf;
          return `<span class="menu-item-dietary-tag ${d}"><span aria-hidden="true">${iconSvg}</span>${slugToLabel(d)}</span>`;
        }).join('')
      : '';

    return `
      <article class="menu-item" data-category="${item.category}">
        <div class="menu-item-image-wrapper">
          ${badgeHtml}
          <img src="${item.image}" alt="${item.name}" class="menu-item-image" loading="lazy" width="600" height="450">
        </div>
        <div class="menu-item-content">
          <div class="menu-item-header">
            <h3 class="menu-item-name">${item.name}</h3>
            <span class="menu-item-price">${formatPrice(item.price)}</span>
          </div>
          <p class="menu-item-description">${item.description}</p>
          ${dietaryHtml ? `<div class="menu-item-dietary">${dietaryHtml}</div>` : ''}
        </div>
      </article>
    `;
  }).join('');

  grid.innerHTML = html;

  requestAnimationFrame(() => {
    $$('.menu-item').forEach((item, i) => {
      setTimeout(() => item.classList.add('visible'), i * 80);
    });
  });
}

function filterMenu(category) {
  $$('.menu-filter').forEach(btn => {
    const isActive = btn.dataset.category === category;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive);
  });

  const items = category === 'all'
    ? MENU_DATA.menuItems
    : MENU_DATA.menuItems.filter(item => item.category === category);

  renderMenuItems(items);
}

function renderContactHours() {
  const container = $('#contactHours');
  if (!container) return;

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

  const html = Object.entries(MENU_DATA.cafe.hours).map(([day, time]) => {
    const isToday = day === today;
    const dayClass = isToday ? 'hours-day today' : 'hours-day';
    return `
      <div class="${dayClass}">
        <span class="hours-day-name">${getDayName(day)}${isToday ? ' <span aria-label="(Today)">*</span>' : ''}</span>
        <span class="hours-day-time">${time}</span>
      </div>
    `;
  }).join('');

  container.innerHTML = html;
}

function scrollToSection(id) {
  const element = $(`#${id}`);
  if (element) {
    const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 64;
    const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

// ============================================
// NAVIGATION
// ============================================

function initNavigation() {
  const nav = $('#nav');
  const navToggle = $('#navToggle');
  const navMenu = $('#navMenu');
  const navLinks = $$('.nav-link');

  let lastScroll = 0;
  const scrollThreshold = 50;

  const handleScroll = () => {
    const currentScroll = window.pageYOffset;
    if (currentScroll > scrollThreshold) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    lastScroll = currentScroll;
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', !isOpen);
      navMenu.classList.toggle('open', !isOpen);
      document.body.style.overflow = !isOpen ? 'hidden' : '';
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }
}

// ============================================
// BACK TO TOP
// ============================================

function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  const showThreshold = 500;

  const toggleVisibility = () => {
    if (window.pageYOffset > showThreshold) {
      btn.classList.add('visible');
      btn.setAttribute('aria-hidden', 'false');
    } else {
      btn.classList.remove('visible');
      btn.setAttribute('aria-hidden', 'true');
    }
  };

  window.addEventListener('scroll', toggleVisibility, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ============================================
// SCROLL ANIMATIONS
// ============================================

function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -50px 0px', threshold: 0.1 });

  $$('.category-card, .contact-card, .about-stat').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
}

// ============================================
// LAZY IMAGES
// ============================================

function initLazyImages() {
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src || img.src;
          img.classList.add('loaded');
          imageObserver.unobserve(img);
        }
      });
    }, { rootMargin: '100px' });

    $$('img[loading="lazy"]').forEach(img => imageObserver.observe(img));
  }
}

// ============================================
// FOOTER YEAR
// ============================================

function updateFooterYear() {
  const yearEl = $('#footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

// ============================================
// REDUCED MOTION
// ============================================

function initReducedMotion() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    document.documentElement.style.setProperty('--transition-fast', '0.01ms');
    document.documentElement.style.setProperty('--transition-base', '0.01ms');
    document.documentElement.style.setProperty('--transition-slow', '0.01ms');
    document.documentElement.style.setProperty('--transition-spring', '0.01ms');
  }
}

// ============================================
// SERVICE WORKER
// ============================================

function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    console.log('Service Worker ready for PWA registration');
  }
}

// ============================================
// INITIALIZATION
// ============================================

async function init() {
  await loadMenuData();

  renderCategories();
  renderMenuFilters();
  renderMenuItems();
  renderContactHours();

  initNavigation();
  initBackToTop();
  initScrollAnimations();
  initLazyImages();
  updateFooterYear();
  initReducedMotion();
  registerServiceWorker();

  const yearEl = $('#footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', init);

// ============================================
// ADMIN DASHBOARD HOOK
// ============================================
window.VelvetBean = {
  get data() { return MENU_DATA; },
  set data(value) { MENU_DATA = value; },
  renderMenuItems,
  filterMenu,
  renderCategories,
  renderMenuFilters,
  renderContactHours,
  formatPrice,
  scrollToSection
};
