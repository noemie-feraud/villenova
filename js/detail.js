import { fetchEventById, fetchRelatedEvents, fetchEvents } from './api.js';
import { buildEventCard, announce } from './cards.js';
import { CONFIG } from './config.js';
import { isFav, toggleFav } from './store.js';
import { initEventMap, initCityMap, waitForLeaflet } from './map.js';

const HEART_PATH = 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z';

export async function initDetail() {
  const root = document.getElementById('detail-root');
  if (!root) return;
  const skeleton = document.getElementById('detail-skeleton');
  const content = document.getElementById('detail-content');
  const errorBox = document.getElementById('detail-error');
  const relatedGrid = document.getElementById('related-grid');

  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) {
    skeleton.hidden = true;
    errorBox.hidden = false;
    return;
  }

  try {
    const event = await fetchEventById(id);
    if (!event) throw new Error('Not found');
    renderDetail(event, content);
    skeleton.hidden = true;
    content.hidden = false;
    root.setAttribute('aria-busy', 'false');

    document.title = `${event.title?.fr} - VilleNova`;
    const crumbName = document.getElementById('crumb-name');
    if (crumbName) crumbName.textContent = event.title?.fr;
    const crumbCat = document.getElementById('crumb-category');
    if (crumbCat) {
      const catDef = CONFIG.categories[event.category];
      crumbCat.textContent = catDef ? catDef.label + 's' : 'Evenements';
      crumbCat.href = `index.html?cat=${event.category}#explorer`;
    }

    setTimeout(() => {
      document.getElementById('detail-title')?.focus();
    }, 100);

    const related = await fetchRelatedEvents(event, 3);
    renderRelated(relatedGrid, related);

    try {
      await waitForLeaflet();
      initEventMap('#event-map', event);
      const allEvents = await fetchEvents();
      initCityMap('#footer-map', allEvents, { fitBounds: true });
    } catch (err) {
      console.warn('Carte non initialisee :', err);
    }

  } catch (err) {
    console.error(err);
    skeleton.hidden = true;
    errorBox.hidden = false;
    root.setAttribute('aria-busy', 'false');
  }
}

function renderDetail(event, container) {
  container.innerHTML = '';

  // Le <h1> est désormais statique dans le HTML (#detail-title).
  // On se contente de mettre à jour son texte (et focus géré dans initDetail).
  const staticTitle = document.getElementById('detail-title');
  if (staticTitle) staticTitle.textContent = event.title?.fr || 'Évènement';

  const imgWrap = document.createElement('div');
  imgWrap.className = 'detail-img';
  if (event.image) {
    // <picture> sans <source> .webp speculatif (cf. commentaire cards.js).
    // La balise est conservee pour respecter la consigne Jour 2 et faciliter
    // l ajout futur de variantes responsive (media queries) si l API fournit
    // plusieurs tailles d images.
    const picture = document.createElement('picture');
    const img = document.createElement('img');
    img.src = event.image;
    img.alt = `Visuel de l'évènement : ${event.title?.fr || ''}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 960;
    img.height = 540;
    picture.appendChild(img);
    imgWrap.appendChild(picture);
  } else {
    const ph = document.createElement('span');
    ph.className = 'sr-only';
    ph.textContent = 'Image non disponible.';
    imgWrap.appendChild(ph);
  }
  const badge = document.createElement('span');
  const catDef = CONFIG.categories[event.category];
  badge.className = `event-badge ${catDef ? catDef.badge : 'event-badge--default'}`;
  badge.textContent = catDef ? catDef.label : 'Evenement';
  imgWrap.appendChild(badge);
  container.appendChild(imgWrap);

  const dl = document.createElement('dl');
  dl.className = 'detail-info';
  dl.appendChild(makeInfoItem('Date et heure', formatFullDate(event)));
  // Lieu : on construit en DOM sûr (texte + <br> + texte) plutot que d injecter du HTML
  const locationNodes = [];
  if (event.location?.name) locationNodes.push(document.createTextNode(event.location.name));
  if (event.location?.name && event.location?.address) locationNodes.push(document.createElement('br'));
  if (event.location?.address) locationNodes.push(document.createTextNode(event.location.address));
  dl.appendChild(makeInfoItem('Lieu', locationNodes.length ? locationNodes : 'Lieu non communiqué'));
  dl.appendChild(makeInfoItem('Tarif', event.price || 'Tarif non communique'));
  dl.appendChild(makeInfoItem('Organisateur', event.organizer || '-'));
  container.appendChild(dl);

  const desc = document.createElement('p');
  desc.className = 'detail-description';
  desc.textContent = event.longDescription?.fr || event.description?.fr || '';
  container.appendChild(desc);

  const cta = document.createElement('div');
  cta.className = 'detail-cta';
  const reserveBtn = document.createElement('a');
  reserveBtn.className = 'btn-reserve';
  reserveBtn.href = event.bookingUrl || '#';
  reserveBtn.target = '_blank';
  reserveBtn.rel = 'noopener noreferrer';
  reserveBtn.textContent = 'Reserver ma place';
  reserveBtn.setAttribute('aria-label', `Reserver une place pour ${event.title?.fr}`);
  cta.appendChild(reserveBtn);

  const favBtn = document.createElement('button');
  favBtn.type = 'button';
  favBtn.className = 'btn-fav-large';
  const favState = isFav(event.uid);
  favBtn.setAttribute('aria-pressed', String(favState));
  favBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}"/></svg> <span>${favState ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>`;
  favBtn.addEventListener('click', () => {
    const now = toggleFav(event.uid);
    favBtn.setAttribute('aria-pressed', String(now));
    favBtn.querySelector('span').textContent = now ? 'Retirer des favoris' : 'Ajouter aux favoris';
    announce(now ? `Ajoute aux favoris : ${event.title?.fr}` : `Retire des favoris : ${event.title?.fr}`);
  });
  cta.appendChild(favBtn);
  container.appendChild(cta);

  if (event.location?.lat && event.location?.lng) {
    const mapSection = document.createElement('section');
    mapSection.setAttribute('aria-labelledby', 'map-title');
    mapSection.innerHTML = `<h2 id="map-title">Ou ca se passe</h2><div class="event-map-container" id="event-map" role="region" aria-label="Carte de localisation de l'évènement"></div>`;
    container.appendChild(mapSection);
  }

  if (event.transport && event.transport.length) {
    const responsible = document.createElement('section');
    responsible.className = 'responsible';
    responsible.setAttribute('aria-labelledby', 'responsible-title');
    const h2 = document.createElement('h2');
    h2.id = 'responsible-title';
    h2.textContent = 'Venir de facon responsable';
    responsible.appendChild(h2);
    const ul = document.createElement('ul');
    event.transport.forEach(t => {
      const li = document.createElement('li');
      li.innerHTML = `<svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>${escapeHtml(t)}</span>`;
      ul.appendChild(li);
    });
    responsible.appendChild(ul);
    container.appendChild(responsible);
  }

  if (event.accessibility) {
    const a11y = document.createElement('section');
    a11y.className = 'responsible';
    a11y.setAttribute('aria-labelledby', 'a11y-title');
    a11y.innerHTML = `<h2 id="a11y-title">Accessibilite</h2><p>${escapeHtml(event.accessibility)}</p>`;
    container.appendChild(a11y);
  }
}

function makeInfoItem(term, definitionContent) {
  const wrap = document.createElement('div');
  wrap.className = 'detail-info-item';
  const dt = document.createElement('dt');
  dt.textContent = term;
  const dd = document.createElement('dd');
  // definitionContent peut etre une string (textContent safe) ou un tableau de Nodes (appendChild safe).
  // On n utilise plus innerHTML : zero risque XSS meme si l API renvoie du HTML malveillant.
  if (Array.isArray(definitionContent)) {
    definitionContent.forEach(node => dd.appendChild(node));
  } else {
    dd.textContent = String(definitionContent ?? '');
  }
  wrap.appendChild(dt);
  wrap.appendChild(dd);
  return wrap;
}

function formatFullDate(event) {
  if (!event.date) return 'Date a confirmer';
  try {
    const d = new Date(event.date + 'T' + (event.timeStart || '00:00'));
    const dayLabel = d.toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
    if (event.timeStart && event.timeEnd) {
      return `${dayLabel} - ${event.timeStart.replace(':', 'h')} a ${event.timeEnd.replace(':', 'h')}`;
    }
    return dayLabel;
  } catch {
    return event.date;
  }
}

function renderRelated(container, related) {
  if (!container) return;
  container.innerHTML = '';
  if (!related.length) {
    container.parentElement.hidden = true;
    return;
  }
  related.forEach(ev => container.appendChild(buildEventCard(ev)));
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}
