import { CONFIG } from './config.js';
import { announce } from './cards.js';
import { fetchEvents } from './api.js';

// Cache des evenements pour les suggestions de l'overlay (charge une seule fois)
let overlayEventsCache = null;
let overlayFetchInFlight = null;

async function getOverlayEvents() {
  if (overlayEventsCache) return overlayEventsCache;
  if (overlayFetchInFlight) return overlayFetchInFlight;
  overlayFetchInFlight = fetchEvents().then(res => {
    overlayEventsCache = Array.isArray(res) ? res : (res?.events || []);
    return overlayEventsCache;
  }).catch(() => []);
  return overlayFetchInFlight;
}

export function initMobileNav() {
  const burger = document.getElementById('burger-toggle');
  const drawer = document.getElementById('mobile-nav');
  const close  = document.getElementById('mobile-nav-close');
  if (!burger || !drawer) return;

  const open = () => {
    drawer.dataset.open = 'true';
    drawer.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    drawer.querySelector('a')?.focus();
  };
  const closeFn = () => {
    drawer.dataset.open = 'false';
    drawer.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    burger.focus();
  };

  burger.addEventListener('click', open);
  close?.addEventListener('click', closeFn);
  drawer.addEventListener('click', (e) => { if (e.target === drawer) closeFn(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.dataset.open === 'true') closeFn();
  });
}

export function initSearchOverlay() {
  const trigger = document.getElementById('search-toggle');
  const overlay = document.getElementById('search-overlay');
  const closeBtn = document.getElementById('search-close');
  const input = document.getElementById('overlay-search-input');
  if (!trigger || !overlay) return;

  const open = () => {
    overlay.dataset.open = 'true';
    overlay.setAttribute('aria-hidden', 'false');
    trigger.setAttribute('aria-expanded', 'true');
    setTimeout(() => input?.focus(), 50);
  };
  const close = () => {
    overlay.dataset.open = 'false';
    overlay.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  };

  trigger.addEventListener('click', () => {
    const heroSearch = document.getElementById('event-search');
    const isHome = window.location.pathname.endsWith('index.html')
                || window.location.pathname === '/'
                || window.location.pathname.endsWith('/');
    if (heroSearch && isHome) {
      heroSearch.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => heroSearch.focus(), 400);
      return;
    }
    open();
  });

  closeBtn?.addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.dataset.open === 'true') close();
  });

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      window.location.href = `index.html?q=${encodeURIComponent(input.value.trim())}#explorer`;
    }
  });

  // Suggestions live (au moins 2 caracteres)
  const suggestionsEl = document.getElementById('overlay-search-suggestions');
  if (input && suggestionsEl) {
    let debounce;
    input.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(async () => {
        const q = input.value.trim().toLowerCase();
        if (q.length < 2) {
          suggestionsEl.dataset.open = 'false';
          suggestionsEl.innerHTML = '';
          return;
        }
        let events = [];
        try {
          events = await getOverlayEvents();
        } catch (err) {
          console.warn('[VilleNova] Suggestions : echec fetch', err);
        }
        // Matching sur titre, description, lieu ET categorie
        const matches = events.filter(e => {
          const title = (e.title?.fr || '').toLowerCase();
          const desc  = (e.description?.fr || '').toLowerCase();
          const loc   = (e.location?.name || '').toLowerCase();
          const cat   = (e.category || '').toLowerCase();
          return title.includes(q) || desc.includes(q) || loc.includes(q) || cat.includes(q);
        }).slice(0, 6);

        suggestionsEl.innerHTML = '';
        if (matches.length === 0) {
          const li = document.createElement('li');
          li.className = 'suggestion-empty';
          li.textContent = 'Aucun résultat pour "' + input.value.trim() + '"';
          suggestionsEl.appendChild(li);
          suggestionsEl.dataset.open = 'true';
          return;
        }
        matches.forEach(ev => {
          const li = document.createElement('li');
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = ev.title?.fr || ev.title || '(sans titre)';
          btn.setAttribute('role', 'option');
          btn.addEventListener('click', () => {
            window.location.href = `event-detail.html?id=${encodeURIComponent(ev.uid)}`;
          });
          li.appendChild(btn);
          suggestionsEl.appendChild(li);
        });
        suggestionsEl.dataset.open = 'true';
      }, 200);
    });
    // Reset des suggestions a la fermeture
    closeBtn?.addEventListener('click', () => {
      suggestionsEl.dataset.open = 'false';
      suggestionsEl.innerHTML = '';
    });
  }
}

export function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const saved = localStorage.getItem(CONFIG.storageKeys.theme);
  if (saved === 'dark') document.documentElement.dataset.theme = 'dark';

  btn.addEventListener('click', () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    if (isDark) {
      delete document.documentElement.dataset.theme;
      localStorage.setItem(CONFIG.storageKeys.theme, 'light');
      announce('Theme clair active');
    } else {
      document.documentElement.dataset.theme = 'dark';
      localStorage.setItem(CONFIG.storageKeys.theme, 'dark');
      announce('Theme sombre active');
    }
  });
}

export function initNewsletter() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;
  const input = form.querySelector('input[type="email"]');
  const feedback = document.getElementById('newsletter-feedback');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = input.value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      feedback.dataset.status = 'error';
      feedback.textContent = 'Adresse e-mail invalide.';
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    feedback.dataset.status = 'success';
    feedback.textContent = `Merci ! Vous etes inscrit avec ${email}.`;
    form.reset();
  });
}
