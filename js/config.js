const LOCAL = (typeof window !== 'undefined' && window.LOCAL_CONFIG) || {};

export const CONFIG = {
  openAgenda: {
    forceMock: LOCAL.openAgenda?.forceMock ?? true,
    agendaUid: LOCAL.openAgenda?.agendaUid || '',
    publicKey: LOCAL.openAgenda?.publicKey || '',
    baseUrl:   'https://api.openagenda.com/v2',
    pageSize:  50,
  },

  map: {
    cityCenter:  LOCAL.map?.cityCenter || { lat: 43.2965, lng: 5.3698 },
    cityName:    LOCAL.map?.cityName   || 'VilleNova',
    defaultZoom: 13,
    tileUrl:     'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    tileAttrib:  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },

  storageKeys: {
    favoris: 'villenova:favoris',
    theme:   'villenova:theme',
  },

  eventsPerPage:      8,
  strictCategories:   LOCAL.strictCategories   ?? true,
  useFictionalVenues: LOCAL.useFictionalVenues ?? true,

  categories: {
    concert: {
      label: 'Concert',
      badge: 'event-badge--concert',
      keywords: [
        'concert', 'musique', 'music', 'live', 'festival', 'dj', 'set',
        'electro', 'electronique', 'rock', 'jazz', 'classique', 'opera', 'opéra',
        'rap', 'hip-hop', 'hip hop', 'folk', 'pop', 'chanson', 'symphonique',
        'orchestre', 'groupe', 'récital', 'recital', 'acoustique',
      ],
    },
    exposition: {
      label: 'Exposition',
      badge: 'event-badge--exposition',
      keywords: [
        'expo', 'exposition', 'galerie', 'gallery', 'art', 'arts', 'musée', 'musee',
        'peinture', 'photo', 'photographie', 'sculpture', 'vernissage',
        'installation', 'oeuvre', 'rétrospective', 'retrospective',
        'street art', 'estampe', 'gravure', 'dessin',
      ],
    },
    spectacle: {
      label: 'Spectacle',
      badge: 'event-badge--spectacle',
      keywords: [
        'spectacle', 'theatre', 'théâtre', 'pièce', 'piece', 'comédie', 'comedie',
        'danse', 'ballet', 'chorégraphie', 'choregraphie',
        'cirque', 'aérien', 'aerien', 'acrobat',
        'marionnette', 'conte', 'comédien', 'comedien',
        'one-man-show', 'humour', 'stand-up', 'standup',
      ],
    },
  },
};

export function isOpenAgendaConfigured() {
  return !CONFIG.openAgenda.forceMock
      && CONFIG.openAgenda.agendaUid
      && CONFIG.openAgenda.publicKey;
}
