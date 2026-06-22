import { fetchEvents, filterByCategory, searchEvents } from './api.js';
import { buildEventCard, showSkeletons, announce } from './cards.js';
import { CONFIG } from './config.js';
import { initCityMap, waitForLeaflet } from './map.js';

let allEvents = [];
let currentFilter = 'tous';
let currentQuery = '';
let currentPage = 1;
const els = {};

const AFFICHE_COUNT = 3;

function sortByDateAsc(events) {
  return [...events].sort((a, b) => {
    const da = a.date ? new Date(a.date + 'T' + (a.timeStart || '00:00')).getTime() : Infinity;
    const db = b.date ? new Date(b.date + 'T' + (b.timeStart || '00:00')).getTime() : Infinity;
    return da - db;
  });
}

export async function initHome() {
  const afficheGrid = document.getElementById('affiche-grid');
  if (!afficheGrid) return;

  els.afficheSection = document.querySelector('[data-section="affiche"]');
  els.afficheGrid    = afficheGrid;
  els.resultsSection = document.querySelector('[data-section="results"]');
  els.resultsGrid    = document.getElementById('results-grid');
  els.resultsCount   = document.getElementById('results-count');
  els.resultsTitle   = document.getElementById('results-title');
  els.pagination     = document.getElementById('pagination');
  els.searchInput    = document.getElementById('event-search');
  els.searchClear    = document.getElementById('search-clear');
  els.suggestions    = document.getElementById('search-suggestions');
  els.filters        = document.getElementById('filters');

  showSkeletons(els.afficheGrid, AFFICHE_COUNT);
  showSkeletons(els.resultsGrid, 6);

  try {
    const fetched = await fetchEvents();
    allEvents = sortByDateAsc(fetched);
  } catch (err) {
    console.error(err);
    showError(els.afficheGrid, 'Impossible de charger les evenements.');
    showError(els.resultsGrid, 'Impossible de charger les evenements.');
    els.afficheGrid.setAttribute('aria-busy', 'false');
    return;
  }

  els.afficheGrid.setAttribute('aria-busy', 'false');

  try {
    await waitForLeaflet();
    initCityMap('#footer-map', allEvents, { fitBounds: true });
  } catch (err) {
    console.warn('Carte non initialisee :', err);
  }

  bindFilters();
  bindSearch();

  const urlParams = new URLSearchParams(window.location.search);
  const q = urlParams.get('q');
  const cat = urlParams.get('cat');
  if (cat && ['concert', 'exposition', 'spectacle'].includes(cat)) {
    currentFilter = cat;
    els.filters.querySelectorAll('[data-filter]').forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.filter === cat ? 'true' : 'false');
    });
  }
  if (q) {
    els.searchInput.value = q;
    currentQuery = q;
  }
  applyFilters();
}

function renderAffiche(list) {
  els.afficheGrid.innerHTML = '';
  if (list.length === 0) {
    showError(els.afficheGrid, 'Aucun evenement a l affiche.');
    return;
  }
  list.forEach(ev => els.afficheGrid.appendChild(buildEventCard(ev)));
}

function bindFilters() {
  els.filters?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    const filter = btn.dataset.filter;
    if (filter === currentFilter) return;
    els.filters.querySelectorAll('[data-filter]').forEach(b => {
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
    currentFilter = filter;
    currentPage = 1;
    applyFilters();
  });
}

function bindSearch() {
  if (!els.searchInput) return;
  let debounceId;
  els.searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceId);
    const value = e.target.value;
    els.searchClear.dataset.visible = value ? 'true' : 'false';
    debounceId = setTimeout(() => {
      currentQuery = value;
      currentPage = 1;
      updateSuggestions(value);
      applyFilters();
    }, 200);
  });
  els.searchClear?.addEventListener('click', () => {
    els.searchInput.value = '';
    els.searchClear.dataset.visible = 'false';
    currentQuery = '';
    els.suggestions.dataset.open = 'false';
    applyFilters();
    els.searchInput.focus();
  });
  els.searchInput.addEventListener('blur', () => {
    setTimeout(() => { els.suggestions.dataset.open = 'false'; }, 150);
  });
}

function updateSuggestions(query) {
  if (!query || query.length < 2) {
    els.suggestions.dataset.open = 'false';
    return;
  }
  const matches = searchEvents(allEvents, query).slice(0, 5);
  els.suggestions.innerHTML = '';
  if (matches.length === 0) {
    els.suggestions.dataset.open = 'false';
    return;
  }
  matches.forEach(ev => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = ev.title?.fr || '';
    btn.setAttribute('role', 'option');
    btn.addEventListener('click', () => {
      window.location.href = `event-detail.html?id=${encodeURIComponent(ev.uid)}`;
    });
    li.appendChild(btn);
    els.suggestions.appendChild(li);
  });
  els.suggestions.dataset.open = 'true';
}

function moveAfficheBeforeResults() {
  const parent = els.afficheSection.parentNode;
  if (els.afficheSection.nextElementSibling !== els.resultsSection) {
    parent.insertBefore(els.afficheSection, els.resultsSection);
  }
}

function moveAfficheAfterResults() {
  const parent = els.resultsSection.parentNode;
  if (els.resultsSection.nextElementSibling !== els.afficheSection) {
    parent.insertBefore(els.afficheSection, els.resultsSection.nextSibling);
  }
}

function applyFilters() {
  els.afficheSection.hidden = false;
  els.resultsSection.hidden = false;
  renderAffiche(allEvents.slice(0, AFFICHE_COUNT));

  const isFiltering = currentFilter !== 'tous' || currentQuery.trim() !== '';
  if (isFiltering) {
    moveAfficheAfterResults();
  } else {
    moveAfficheBeforeResults();
  }

  let list = filterByCategory(allEvents, currentFilter);
  list = searchEvents(list, currentQuery);

  if (els.resultsTitle) {
    els.resultsTitle.textContent = isFiltering ? 'Resultats' : 'Tous les evenements';
  }
  if (els.resultsCount) {
    els.resultsCount.textContent = `${list.length} evenement${list.length > 1 ? 's' : ''}`;
  }
  if (isFiltering) {
    announce(`${list.length} resultat${list.length > 1 ? 's' : ''}`);
  }
  renderPaginated(list);
}

function renderPaginated(list) {
  const perPage = CONFIG.eventsPerPage;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  if (currentPage > totalPages) currentPage = totalPages;
  const start = (currentPage - 1) * perPage;
  const slice = list.slice(start, start + perPage);

  els.resultsGrid.innerHTML = '';
  if (slice.length === 0) {
    showError(els.resultsGrid, 'Aucun evenement ne correspond a votre recherche.');
    els.pagination.hidden = true;
    return;
  }
  slice.forEach(ev => els.resultsGrid.appendChild(buildEventCard(ev)));

  if (totalPages <= 1) {
    els.pagination.hidden = true;
    return;
  }
  els.pagination.hidden = false;
  els.pagination.innerHTML = '';
  els.pagination.appendChild(makePageBtn('<', currentPage - 1, currentPage === 1));
  buildPageWindow(currentPage, totalPages).forEach(item => {
    if (item === '...') {
      const li = document.createElement('li');
      li.className = 'pagination-ellipsis';
      li.setAttribute('aria-hidden', 'true');
      li.textContent = '...';
      els.pagination.appendChild(li);
    } else {
      els.pagination.appendChild(makePageBtn(String(item), item, false, item === currentPage));
    }
  });
  els.pagination.appendChild(makePageBtn('>', currentPage + 1, currentPage === totalPages));
}

// Pagination compacte : 1 ... 22 23 [24] 25 26 ... 47
function buildPageWindow(current, total, window = 1) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [];
  const start = Math.max(2, current - window);
  const end   = Math.min(total - 1, current + window);

  pages.push(1);
  if (start > 2) pages.push('...');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('...');
  pages.push(total);
  return pages;
}

function makePageBtn(label, page, disabled, isCurrent = false) {
  const li = document.createElement('li');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = label;
  if (disabled) btn.disabled = true;
  if (isCurrent) {
    btn.setAttribute('aria-current', 'page');
    btn.setAttribute('aria-label', `Page ${label}, page actuelle`);
  } else {
    btn.setAttribute('aria-label', `Aller a la page ${label}`);
  }
  btn.addEventListener('click', () => {
    if (disabled) return;
    currentPage = page;
    let list = filterByCategory(allEvents, currentFilter);
    list = searchEvents(list, currentQuery);
    renderPaginated(list);
    els.resultsTitle?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  li.appendChild(btn);
  return li;
}

function showError(container, message) {
  container.innerHTML = '';
  const div = document.createElement('div');
  div.className = 'status-message empty';
  div.textContent = message;
  container.appendChild(div);
}
