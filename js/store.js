import { CONFIG } from './config.js';

const KEY = CONFIG.storageKeys.favoris;

export function getFavoris() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isFav(uid) {
  return getFavoris().some(id => String(id) === String(uid));
}

export function toggleFav(uid) {
  const list = getFavoris();
  const sUid = String(uid);
  const idx = list.findIndex(id => String(id) === sUid);
  if (idx >= 0) {
    list.splice(idx, 1);
    save(list);
    notify(uid, false);
    return false;
  }
  list.push(uid);
  save(list);
  notify(uid, true);
  return true;
}

export function clearFavoris() {
  save([]);
  notify(null, null, true);
}

function save(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
}

function notify(uid, isAdded, cleared = false) {
  document.dispatchEvent(new CustomEvent('villenova:fav-change', {
    detail: { uid, isAdded, cleared },
  }));
}
