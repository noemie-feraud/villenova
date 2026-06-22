export const VILLENOVA_VENUES = {
  concert: [
    { name: "L'Agora",              address: '12 rue des Arts, VilleNova',         lat: 43.2998, lng: 5.3712,
      transport: ['Station VeloNova n42 a 100m', 'Lignes B et 12 - Arrêt Place des Fêtes'],
      accessibility: 'Lieu accessible PMR. Boucle magnetique disponible.' },
    { name: 'Auditorium Jean Vilar', address: '45 rue Pasteur, VilleNova',           lat: 43.2891, lng: 5.3725,
      transport: ['Metro M1 - Arrêt Pasteur', 'Station VeloNova n9 a 80m'],
      accessibility: 'Acces PMR, dispositif d amplification individuel.' },
    { name: 'Le Belvedere',          address: 'Parc des Hauteurs, VilleNova',       lat: 43.3118, lng: 5.3782,
      transport: ['Bus 7 - Arrêt Hauteurs', 'Parking gratuit sur place'],
      accessibility: 'Allee principale accessible PMR jusqu a la scene.' },
    { name: 'La Friche',             address: '99 avenue des Docks, VilleNova',     lat: 43.3082, lng: 5.3847,
      transport: ['Tram T3 - Arrêt Docks'],
      accessibility: 'Site accessible PMR (rampe d accès côté nord).' },
  ],
  exposition: [
    { name: 'Galerie Phare',         address: '8 boulevard Verlaine, VilleNova',    lat: 43.2935, lng: 5.3811,
      transport: ['Tram T2 - Arrêt Galerie', 'Station VeloNova n17 à 50m'],
      accessibility: 'Accès PMR, audioguides en braille à l accueil.' },
    { name: 'Beaux-Arts VilleNova',  address: '7 place des Arts, VilleNova',        lat: 43.3062, lng: 5.3759,
      transport: ['Bus 12 - Arrêt Beaux-Arts', 'Station VeloNova n23 sur place'],
      accessibility: 'Batiment accessible PMR (entrée annexe rue Verlaine).' },
    { name: 'Musee Municipal',       address: '1 cours Voltaire, VilleNova',        lat: 43.2954, lng: 5.3702,
      transport: ['Metro M2 - Arrêt Voltaire', 'Station VeloNova n33 à 30m'],
      accessibility: 'Musée accessible PMR. Visite tactile sur réservation.' },
    { name: 'Atelier Ramalho',       address: '22 rue de la Forge, VilleNova',      lat: 43.2864, lng: 5.3589,
      transport: ['Tram T1 - Arrêt Forge'],
      accessibility: 'Atelier en rez-de-chaussee, accessible PMR.' },
  ],
  spectacle: [
    { name: 'Théâtre des Lilas',     address: '3 place de la Republique, VilleNova', lat: 43.3045, lng: 5.3641,
      transport: ['Bus 5 et 9 - Arrêt Republique', 'Parking relais Citadelle à 400m'],
      accessibility: 'Salle accessible PMR, places réservées au premier rang.' },
    { name: 'Centre Chorégraphique', address: '14 boulevard du Port, VilleNova',     lat: 43.2912, lng: 5.3651,
      transport: ['Bus 3 - Arrêt Port'],
      accessibility: 'Salle accessible PMR.' },
    { name: 'Mediatheque Centrale',  address: '2 place du Livre, VilleNova',         lat: 43.2978, lng: 5.3668,
      transport: ['Bus 4 - Arrêt Médiatheque'],
      accessibility: 'Médiathèque accessible PMR. Représentation en LSF sur demande.' },
  ],
};

export function pickVilleNovaVenue(category, uid) {
  const pool = VILLENOVA_VENUES[category] || VILLENOVA_VENUES.concert;
  const hash = String(uid).split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return pool[hash % pool.length];
}
