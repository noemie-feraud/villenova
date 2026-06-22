import { CONFIG } from './config.js';
import { isFav, toggleFav } from './store.js';

const HEART_PATH = 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z';

export function buildEventCard(event) {
  const article = document.createElement('article');
  article.className = 'event-card fade-in';
  article.dataset.eventId = event.uid;
  article.setAttribute('aria-labelledby', `event-${event.uid}-title`);

  const imgWrap = document.createElement('div');
  imgWrap.className = 'event-img';
  if (event.image) {
    // Utilisation de <picture> (consigne Jour 2 - eco-conception).
    // On garde le <picture> meme avec une seule source pour :
    //   - respecter la balise demandee dans le brief Jour 2,
    //   - pouvoir ajouter facilement des variantes responsive si l API les fournit
    //     (OpenAgenda renvoie parfois plusieurs tailles : thumb / medium / full).
    // Pas de fallback .webp speculatif : si l URL .webp n existe pas cote serveur,
    // le navigateur ne retombe PAS sur le <img> et l image ne s affiche pas du tout.
    const picture = document.createElement('picture');
    const img = document.createElement('img');
    img.src = event.image;
    // alt informatif (l image porte du sens : c est l affiche / le visuel de l evenement)
    img.alt = `Visuel : ${event.title?.fr || 'évènement VilleNova'}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    // Dimensions explicites pour reserver la place et eviter le CLS
    img.width = 640;
    img.height = 440;
    picture.appendChild(img);
    imgWrap.appendChild(picture);
  } else {
    const placeholder = document.createElement('span');
    placeholder.className = 'sr-only';
    placeholder.textContent = 'Image non disponible';
    imgWrap.appendChild(placeholder);
  }

  imgWrap.appendChild(buildFavButton(event));

  const badge = document.createElement('span');
  const catDef = CONFIG.categories[event.category];
  badge.className = `event-badge ${catDef ? catDef.badge : 'event-badge--default'}`;
  badge.textContent = catDef ? catDef.label : 'Evenement';
  imgWrap.appendChild(badge);

  article.appendChild(imgWrap);

  const body = document.createElement('div');
  body.className = 'event-body';

  const title = document.createElement('h3');
  title.className = 'event-title';
  title.id = `event-${event.uid}-title`;
  title.textContent = event.title?.fr || 'Titre de l evenement';
  body.appendChild(title);

  const meta = document.createElement('p');
  meta.className = 'event-meta';
  meta.textContent = formatDateTime(event);
  body.appendChild(meta);

  const link = document.createElement('a');
  link.className = 'event-link';
  link.href = `event-detail.html?id=${encodeURIComponent(event.uid)}`;
  link.textContent = 'Details de l evenement';
  link.setAttribute('aria-describedby', title.id);
  body.appendChild(link);

  article.appendChild(body);

  article.addEventListener('click', (e) => {
    if (e.target.closest('.event-fav') || e.target.closest('.event-link')) return;
    window.location.href = link.href;
  });

  return article;
}

export function buildFavButton(event) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'event-fav';
  const fav = isFav(event.uid);
  btn.setAttribute('aria-pressed', String(fav));
  btn.setAttribute('aria-label', fav
    ? `Retirer "${event.title?.fr}" des favoris`
    : `Ajouter "${event.title?.fr}" aux favoris`);
  btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${HEART_PATH}"/></svg>`;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    e.preventDefault();
    const nowFav = toggleFav(event.uid);
    btn.setAttribute('aria-pressed', String(nowFav));
    btn.setAttribute('aria-label', nowFav
      ? `Retirer "${event.title?.fr}" des favoris`
      : `Ajouter "${event.title?.fr}" aux favoris`);
    announce(nowFav
      ? `Ajoute aux favoris : ${event.title?.fr}`
      : `Retire des favoris : ${event.title?.fr}`);
  });

  return btn;
}

export function buildSkeletonCard() {
  const div = document.createElement('div');
  div.className = 'skeleton-card';
  div.setAttribute('aria-hidden', 'true');
  div.innerHTML = `<div class="skeleton-img"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div>`;
  return div;
}

export function showSkeletons(container, count = 4) {
  container.innerHTML = '';
  container.setAttribute('aria-busy', 'true');
  for (let i = 0; i < count; i++) container.appendChild(buildSkeletonCard());
}

export function formatDateTime(event) {
  if (!event.date) return 'Date a confirmer';
  try {
    const d = new Date(event.date + 'T' + (event.timeStart || '00:00'));
    const fmtDate = d.toLocaleDateString('fr-FR', {
      weekday: 'short', day: 'numeric', month: 'long',
    });
    return event.timeStart
      ? `${fmtDate} - ${event.timeStart.replace(':', 'h')}`
      : fmtDate;
  } catch {
    return event.date;
  }
}

let liveRegion;
function ensureLiveRegion() {
  if (liveRegion) return liveRegion;
  liveRegion = document.createElement('div');
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.setAttribute('aria-atomic', 'true');
  liveRegion.className = 'sr-only';
  liveRegion.id = 'live-region';
  document.body.appendChild(liveRegion);
  return liveRegion;
}

export function announce(message) {
  const region = ensureLiveRegion();
  region.textContent = '';
  setTimeout(() => { region.textContent = message; }, 80);
}
