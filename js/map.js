import { CONFIG } from './config.js';

function ensureLeaflet() {
  if (typeof window === 'undefined' || !window.L) {
    console.warn('Leaflet non charge.');
    return false;
  }
  return true;
}

function buildCustomIcon(category = 'default') {
  const colors = {
    concert: '#A36BF2', exposition: '#D9763D',
    spectacle: '#8C1C03', default: '#400101',
  };
  const color = colors[category] || colors.default;
  const html = `<div class="va-marker" style="--c:${color}" aria-hidden="true">
    <svg viewBox="0 0 32 44" width="32" height="44">
      <path d="M16 0 C 7 0 0 7 0 16 C 0 27 16 44 16 44 C 16 44 32 27 32 16 C 32 7 25 0 16 0 Z" fill="${color}" stroke="#fff" stroke-width="2"/>
      <circle cx="16" cy="16" r="6" fill="#fff"/>
    </svg></div>`;
  return window.L.divIcon({
    html, className: 'va-marker-wrapper',
    iconSize: [32, 44], iconAnchor: [16, 44], popupAnchor: [0, -40],
  });
}

export function initCityMap(container, events = [], options = {}) {
  if (!ensureLeaflet()) return null;
  const el = (typeof container === 'string') ? document.querySelector(container) : container;
  if (!el) return null;
  if (el._leaflet_id) return null;

  const center = options.center || CONFIG.map.cityCenter;
  const zoom = options.zoom || CONFIG.map.defaultZoom;

  const map = window.L.map(el, {
    center: [center.lat, center.lng],
    zoom,
    scrollWheelZoom: false,
  });

  map.on('click', () => map.scrollWheelZoom.enable());
  map.on('mouseout', () => map.scrollWheelZoom.disable());

  window.L.tileLayer(CONFIG.map.tileUrl, {
    maxZoom: 19,
    attribution: CONFIG.map.tileAttrib,
  }).addTo(map);

  const markers = [];
  events.forEach(ev => {
    const { lat, lng } = ev.location || {};
    if (typeof lat !== 'number' || typeof lng !== 'number') return;
    const marker = window.L.marker([lat, lng], {
      icon: buildCustomIcon(ev.category),
      alt: ev.title?.fr || 'Evenement',
      keyboard: true,
      title: ev.title?.fr || '',
    });
    marker.bindPopup(buildPopupHtml(ev), { maxWidth: 260 });
    marker.addTo(map);
    markers.push(marker);
  });

  if (options.fitBounds !== false && markers.length > 1) {
    const group = window.L.featureGroup(markers);
    map.fitBounds(group.getBounds(), { padding: [30, 30] });
  }

  return map;
}

export function initEventMap(container, event) {
  if (!event || !event.location) return null;
  const { lat, lng } = event.location;
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;
  return initCityMap(container, [event], {
    center: { lat, lng }, zoom: 15, fitBounds: false,
  });
}

function buildPopupHtml(event) {
  const title = escapeHtml(event.title?.fr || 'Evenement');
  const dateLabel = formatDate(event);
  const place = escapeHtml(event.location?.name || '');
  const url = `event-detail.html?id=${encodeURIComponent(event.uid)}`;
  return `<article class="map-popup">
    <h3 class="map-popup-title">${title}</h3>
    <p class="map-popup-meta">${dateLabel}${place ? ' - ' + place : ''}</p>
    <a class="map-popup-link" href="${url}">Voir la fiche</a>
  </article>`;
}

function formatDate(event) {
  if (!event.date) return '';
  try {
    const d = new Date(event.date + 'T' + (event.timeStart || '00:00'));
    return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' });
  } catch {
    return event.date;
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = String(str ?? '');
  return div.innerHTML;
}

export function waitForLeaflet(timeout = 3000) {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve();
    const start = Date.now();
    const tick = setInterval(() => {
      if (window.L) { clearInterval(tick); resolve(); }
      else if (Date.now() - start > timeout) {
        clearInterval(tick);
        reject(new Error('Leaflet non charge'));
      }
    }, 100);
  });
}
