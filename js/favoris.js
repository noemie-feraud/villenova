import { fetchEventById, fetchEvents } from './api.js';
import { buildEventCard } from './cards.js';
import { getFavoris } from './store.js';
import { initCityMap, waitForLeaflet } from './map.js';

export async function initFavoris() {
  const grid    = document.getElementById('favoris-grid');
  const empty   = document.getElementById('favoris-empty');
  const countEl = document.getElementById('favoris-count');
  if (!grid) return;

  await render();

  document.addEventListener('villenova:fav-change', render);
  window.addEventListener('storage', (e) => {
    if (e.key && e.key.includes('favoris')) render();
  });

  try {
    await waitForLeaflet();
    const events = await fetchEvents();
    initCityMap('#footer-map', events, { fitBounds: true });
  } catch {}

  async function render() {
    const favIds = getFavoris();
    grid.innerHTML = '';
    countEl.textContent = 'Chargement de vos favoris...';

    if (favIds.length === 0) {
      empty.hidden = false;
      grid.hidden = true;
      countEl.textContent = '';
      return;
    }

    const fetched = await Promise.all(favIds.map(id => fetchEventById(id).catch(() => null)));
    const favEvents = fetched.filter(Boolean);

    if (favEvents.length === 0) {
      empty.hidden = false;
      grid.hidden = true;
      countEl.textContent = '';
      return;
    }

    empty.hidden = true;
    grid.hidden = false;
    countEl.textContent = `${favEvents.length} evenement${favEvents.length > 1 ? 's' : ''} sauvegarde${favEvents.length > 1 ? 's' : ''}.`;
    favEvents.forEach(ev => grid.appendChild(buildEventCard(ev)));
  }
}
