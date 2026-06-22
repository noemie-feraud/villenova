import { CONFIG, isOpenAgendaConfigured } from './config.js';
import { MOCK_EVENTS } from './mock-data.js';
import { pickVilleNovaVenue } from './venues.js';

// Mots-cles locaux pour la detection. Definis ici plutot que dans config.js
// pour avoir un controle precis sur la categorisation sans toucher au reste.
// Etape 1 (STRICT) = forts indicateurs. Etape 2 (LOOSE) = fallback.
// Une categorie ne peut etre choisie que via UN match dans le titre ou les
// tags OpenAgenda (jamais via la seule description).
const DETECT_STRICT = {
  concert: ['concert', 'concerts', 'recital', 'recitals'],
  exposition: ['exposition', 'expositions', 'expo', 'vernissage', 'retrospective'],
  spectacle: [
    'spectacle', 'spectacles',
    'theatre', 'piece', 'representation',
    'danse', 'ballet', 'choregraphie',
    'cirque',
    'humour', 'stand-up', 'standup', 'one-man show', 'one man show', 'comedie',
    'marionnette', 'marionnettes', 'conte', 'contes',
    'atelier', 'ateliers',
    'conference', 'conferences',
    'planetarium',
    'demonstration', 'demonstrations', 'demo',
    'projection', 'projections',
    'visite guidee', 'visite', 'visites',
    'rencontre', 'rencontres',
    'animation', 'animations',
  ],
};

const DETECT_LOOSE = {
  concert: [
    'jazz', 'rock', 'classique', 'opera', 'symphonique', 'symphonie',
    'orchestre', 'chorale', 'choeur', 'fanfare', 'electro', 'electronique',
    'pop', 'rap', 'hip-hop', 'hip hop', 'folk', 'chanson', 'acoustique',
  ],
  exposition: [
    'galerie', 'musee', 'musees', 'oeuvres', 'collection', 'installation',
    'art contemporain', 'street art', 'sculpture', 'peinture',
  ],
  spectacle: [
    'comedien', 'comedienne', 'opera',
  ],
};

function normalize(s) {
  return String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function wordRe(kw) {
  return new RegExp('\\b' + escapeRegex(normalize(kw)) + '\\b', 'i');
}

function matchInTitleOrTags(raw, keys) {
  const title = normalize(raw.title?.fr || '');
  const tags = (raw.keywords?.fr || []).map(normalize);
  return keys.some(k => {
    const re = wordRe(k);
    return re.test(title) || tags.some(t => re.test(t));
  });
}

// Etape 1 puis etape 2. Si rien ne matche, 'default'. La description
// n est volontairement pas utilisee : trop de bruit ("la musique adoucit
// les mœurs" dans une conf scientifique ne fait pas un concert).
function detectCategory(raw) {
  for (const [cat, keys] of Object.entries(DETECT_STRICT)) {
    if (matchInTitleOrTags(raw, keys)) return cat;
  }
  for (const [cat, keys] of Object.entries(DETECT_LOOSE)) {
    if (matchInTitleOrTags(raw, keys)) return cat;
  }
  return 'default';
}

function normalizeEvent(raw) {
  const firstTiming = raw.timings?.[0];
  const start = firstTiming ? new Date(firstTiming.begin) : null;
  const end   = firstTiming ? new Date(firstTiming.end)   : null;

  const cat = detectCategory(raw);
  const loc = raw.location || {};
  const bookingLink = raw.registration?.find?.(r => r.type === 'link')?.value;

  return {
    uid: raw.uid,
    title: raw.title,
    description: raw.description,
    longDescription: raw.longDescription || raw.description,
    image: raw.image?.base ? `${raw.image.base}${raw.image.filename}` : null,
    category: cat,
    date: start ? start.toISOString().slice(0, 10) : null,
    timeStart: start ? start.toTimeString().slice(0, 5) : null,
    timeEnd:   end   ? end.toTimeString().slice(0, 5)   : null,
    location: {
      name:    loc.name    || '',
      address: loc.address || '',
      lat:     loc.latitude  ?? null,
      lng:     loc.longitude ?? null,
    },
    price: raw.conditions?.fr || 'Tarif non communique',
    organizer: raw.author?.name || '-',
    bookingUrl: bookingLink || '#',
    accessibility: raw.accessibility ? Object.values(raw.accessibility).join(', ') : '',
    transport: [],
  };
}

async function callOpenAgenda(path, params = {}) {
  const url = new URL(CONFIG.openAgenda.baseUrl + path);
  url.searchParams.set('key', CONFIG.openAgenda.publicKey);
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    if (Array.isArray(v)) {
      v.forEach(item => url.searchParams.append(k, item));
    } else {
      url.searchParams.set(k, v);
    }
  });
  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`OpenAgenda HTTP ${response.status} : ${response.statusText}`);
  }
  return response.json();
}

async function fetchAllPages() {
  const pageSize = CONFIG.openAgenda.pageSize;
  const maxPages = 10;
  const all = [];
  let after = null;
  let total = null;

  for (let i = 0; i < maxPages; i++) {
    const params = {
      size: pageSize,
      relative: ['upcoming', 'current'],
      detailed: 1,
    };
    if (after) params.after = after;
    const data = await callOpenAgenda(
      `/agendas/${CONFIG.openAgenda.agendaUid}/events`, params
    );
    if (total === null) total = data.total ?? null;
    const events = data.events || [];
    all.push(...events);
    if (events.length < pageSize || !data.after) break;
    after = data.after;
  }
  return { events: all, total };
}

function applyFictionalVenue(event) {
  if (!event) return event;
  const catForVenue = event.category !== 'default' ? event.category : 'concert';
  const venue = pickVilleNovaVenue(catForVenue, event.uid);
  return {
    ...event,
    location: { name: venue.name, address: venue.address, lat: venue.lat, lng: venue.lng },
    accessibility: venue.accessibility,
    transport: venue.transport,
  };
}

export async function fetchEvents() {
  if (!isOpenAgendaConfigured()) {
    console.info('[VilleNova] Mode mock actif.');
    await new Promise(r => setTimeout(r, 400));
    return [...MOCK_EVENTS];
  }
  try {
    const { events: raw, total } = await fetchAllPages();
    let events = raw.map(normalizeEvent);
    const counts = { concert: 0, exposition: 0, spectacle: 0, default: 0 };
    events.forEach(e => { counts[e.category] = (counts[e.category] || 0) + 1; });
    console.info(`[VilleNova] API: total agenda=${total ?? '?'}, recus=${events.length} (concert=${counts.concert}, exposition=${counts.exposition}, spectacle=${counts.spectacle}, non-categorise=${counts.default}).`);
    if (CONFIG.useFictionalVenues) {
      events = events.map(applyFictionalVenue);
    }
    return events;
  } catch (err) {
    console.warn('[VilleNova] OpenAgenda inaccessible, fallback mock.', err);
    return [...MOCK_EVENTS];
  }
}

export async function fetchEventById(uid) {
  if (!isOpenAgendaConfigured()) {
    const events = await fetchEvents();
    return events.find(e => String(e.uid) === String(uid)) || null;
  }
  try {
    const data = await callOpenAgenda(
      `/agendas/${CONFIG.openAgenda.agendaUid}/events/${uid}`, { detailed: 1 }
    );
    let event = data.event ? normalizeEvent(data.event) : null;
    if (event && CONFIG.useFictionalVenues) event = applyFictionalVenue(event);
    return event;
  } catch (err) {
    console.warn('[VilleNova] Evenement non trouve via API, recherche mock.', err);
    const events = await fetchEvents();
    return events.find(e => String(e.uid) === String(uid)) || null;
  }
}

export async function fetchRelatedEvents(currentEvent, max = 3) {
  if (!currentEvent) return [];
  const events = await fetchEvents();
  return events
    .filter(e => e.uid !== currentEvent.uid && e.category === currentEvent.category)
    .slice(0, max);
}

export function filterByCategory(events, category) {
  if (!category || category === 'tous') return events;
  return events.filter(e => e.category === category);
}

export function searchEvents(events, query) {
  if (!query || !query.trim()) return events;
  const q = query.toLowerCase().trim();
  return events.filter(e => {
    const title = (e.title?.fr || '').toLowerCase();
    const desc  = (e.description?.fr || '').toLowerCase();
    const loc   = (e.location?.name || '').toLowerCase();
    return title.includes(q) || desc.includes(q) || loc.includes(q);
  });
}

export async function testOpenAgendaConnection() {
  if (!isOpenAgendaConfigured()) return false;
  try {
    const data = await callOpenAgenda(`/agendas/${CONFIG.openAgenda.agendaUid}`, {});
    console.log(`Connexion OpenAgenda OK. Agenda "${data.agenda?.title || '?'}".`);
    return true;
  } catch (err) {
    console.error('Connexion echouee :', err.message);
    return false;
  }
}

async function debugCategories() {
  if (!isOpenAgendaConfigured()) return;
  const { events: raw } = await fetchAllPages();
  for (const r of raw) {
    const cat = detectCategory(r);
    const tagsList = (r.keywords?.fr || []).join(', ');
    console.groupCollapsed(`[${cat}] ${(r.title?.fr || '').slice(0, 80)}`);
    console.log('Tags OpenAgenda :', tagsList || '(aucun)');
    console.groupEnd();
  }
}

async function debugRawEvent(index = 0) {
  if (!isOpenAgendaConfigured()) return;
  const data = await callOpenAgenda(
    `/agendas/${CONFIG.openAgenda.agendaUid}/events`,
    { size: 10, relative: ['upcoming', 'current'], detailed: 1 }
  );
  if (!data.events?.[index]) return;
  console.log(JSON.stringify(data.events[index], null, 2));
}

async function debugAllKeywords() {
  if (!isOpenAgendaConfigured()) return;
  const { events } = await fetchAllPages();
  const allTags = new Map();
  events.forEach(e => {
    (e.keywords?.fr || []).forEach(t => {
      allTags.set(t, (allTags.get(t) || 0) + 1);
    });
  });
  const sorted = [...allTags.entries()].sort((a, b) => b[1] - a[1]);
  console.log(`--- Tags OpenAgenda les plus utilises (${sorted.length} differents) ---`);
  sorted.forEach(([tag, n]) => console.log(`${n}x  "${tag}"`));
}

if (typeof window !== 'undefined') {
  window.testOpenAgenda = testOpenAgendaConnection;
  window.debugCats = debugCategories;
  window.debugRaw  = debugRawEvent;
  window.debugTags = debugAllKeywords;
}
