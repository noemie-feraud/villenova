// Configuration locale. Charge en script classique AVANT les modules.
// La cle PUBLIQUE OpenAgenda peut etre exposee cote client.

window.LOCAL_CONFIG = {

  strictCategories:   true,
  useFictionalVenues: true,

  openAgenda: {
    forceMock: false,
    publicKey: '4fa7dbf8faa6418da8f97f346b3a0609',
    agendaUid: '2950892',
  },

  map: {
    cityCenter: { lat: 43.2965, lng: 5.3698 },
    cityName:   'VilleNova',
  },
};
