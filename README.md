# VilleNova — Agenda culturel

Application web responsive qui centralise les évènements culturels (concerts, expositions, spectacles) de la ville fictive VilleNova. Le projet va de la maquette à l'intégration HTML/SCSS jusqu'à la consommation de l'API OpenAgenda avec une attention particulière portée à **l'accessibilité WCAG AA** et à **l'éco-conception**.

---

## Sommaire

- [Lancer le projet](#lancer-le-projet)
- [Configuration API OpenAgenda](#configuration-api-openagenda)
- [Compiler le SASS](#compiler-le-sass)
- [Architecture des fichiers](#architecture-des-fichiers)
- [Choix techniques](#choix-techniques)
- [Accessibilité](#accessibilité)
- [Éco-conception](#éco-conception)
- [Pages](#pages)
- [Tests et validation](#tests-et-validation)

---

## Lancer le projet

Le site est entièrement statique (HTML/CSS/JS vanilla, sans build step côté production), mais doit être servi via un serveur HTTP local (les modules ES6 ne fonctionnent pas via `file://`).

### Option 1 : Python (recommandé)

```bash
cd villenova
python3 -m http.server 8000
```

Puis ouvrir [http://localhost:8000](http://localhost:8000).

### Option 2 : Live Server (extension VS Code)

Clic droit sur `index.html` → « Open with Live Server ».

### Option 3 : npx serve

```bash
npx serve villenova
```

---

## Configuration API OpenAgenda

L'application consomme l'API OpenAgenda v2. La clé publique se trouve dans `js/config.local.js` (ce fichier doit être **ignoré par Git** en production).

```js
window.LOCAL_CONFIG = {
  strictCategories:   true,   // filtrer pour ne garder que concert/expo/spectacle
  useFictionalVenues: true,   // remplacer les lieux reels par des lieux fictifs VilleNova
  openAgenda: {
    forceMock: false,         // true = utilise les donnees mock (sans appel reseau)
    publicKey: 'votre-cle',
    agendaUid: 'votre-uid',
  },
  map: {
    cityCenter: { lat: 43.2965, lng: 5.3698 },
    cityName:   'VilleNova',
  },
};
```

### Tester la connexion API

Dans la console du navigateur :
```js
testOpenAgenda()      // verifie la connectivite et le titre de l agenda
debugCats()           // liste les evenements et la categorie detectee pour chacun
debugTags()           // compte les tags OpenAgenda les plus utilises
```

### Mode mock (sans connexion)

Si la clé est invalide ou si `forceMock: true`, l'application bascule automatiquement sur 12 évènements de démo définis dans `js/mock-data.js`. Cela permet de développer sans coût ni dépendance réseau.

---

## Compiler le SASS

Le projet utilise SASS modulaire (11 partials) compilé en un seul `css/style.css`.

### Avec Dart Sass (CLI)

```bash
# Compilation unique
sass scss/style.scss css/style.css --style=expanded

# Compilation à la volée pendant le dev
sass --watch scss/style.scss css/style.css --style=expanded
```

### Avec l'extension VS Code « Live Sass Compiler »

Clic sur « Watch Sass » dans la barre de statut.

---

## Architecture des fichiers

```
villenova/
├── index.html                  Page d accueil (liste evenements)
├── event-detail.html           Fiche detaillee d un evenement
├── favoris.html                Coups de coeur (localStorage)
├── contact.html                Contact + FAQ
├── README.md                   ← Ce fichier
├── CHARTE.md                   Charte graphique documentee
│
├── assets/
│   ├── images/logo.svg         Logo SVG (poids minimal)
│   ├── images/video-poster.svg Poster de la video teaser
│   ├── videos/README.md        Instructions pour ajouter le teaser
│   └── maquettes/README.md     Place tes maquettes Figma ici (Jour 1)
│
├── scss/                       SASS modulaire Mobile First
│   ├── style.scss              Point d entree, @use les partials
│   ├── _variables.scss         5 couleurs, typo, spacings, breakpoints
│   ├── _mixins.scss            10 mixins (breakpoints, focus, card, grid…)
│   ├── _base.scss              Reset, typo, accessibilite globale, dark mode
│   ├── _header.scss            Header sticky + drawer mobile + overlay recherche
│   ├── _footer.scss            Footer 3 colonnes
│   ├── _hero.scss              Hero + search bar + filtres
│   ├── _cards.scss             Cartes evenement + carrousel mobile + pagination
│   ├── _forms.scss             Formulaires + FAQ accordeon + newsletter
│   ├── _detail.scss            Fiche detaillee + breadcrumbs + video
│   ├── _favoris.scss           Page favoris
│   └── _map.scss               Carte Leaflet
│
├── css/style.css               Sortie compilee
│
└── js/                         ES Modules, vanilla JS
    ├── main.js                 Point d entree, routing par page
    ├── config.js               Configuration par defaut + categories
    ├── config.local.js         Cles API (a NE PAS commit en prod)
    ├── api.js                  OpenAgenda : fetch, pagination, normalisation, fallback mock
    ├── mock-data.js            12 evenements fictifs pour le mode demo
    ├── venues.js               Lieux fictifs VilleNova (substitution deterministe)
    ├── store.js                Favoris en localStorage
    ├── cards.js                Construction des cartes evenement (DOM safe)
    ├── ui.js                   Drawer, overlay recherche, theme, newsletter
    ├── map.js                  Initialisation Leaflet
    ├── home.js                 Logique page d accueil (filtres, recherche, pagination)
    ├── detail.js               Logique fiche detaillee
    ├── favoris.js              Logique page favoris
    └── contact.js              Logique page contact (form validation + FAQ)
```

---

## Choix techniques

- **HTML5 sémantique** : `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, breadcrumbs avec `<ol>`.
- **SASS Mobile First** : breakpoints en `min-width` (768px tablette, 1024px desktop, 1280px large).
- **Unités relatives** : `rem` pour tailles de police, espacements, radii. Les breakpoints restent en `px` (convention media queries).
- **Vanilla JS ES Modules** : pas de framework, pas de build, lecture facile par un correcteur.
- **API OpenAgenda v2** : pagination cursor-based (`after`), `fetch` natif + `async/await`.
- **Leaflet + OpenStreetMap** : carte sans clé API ni tracking Google.
- **localStorage** : favoris persistants côté client (pas de backend).
- **CSS Custom Properties** : pas utilisées (variables SCSS suffisent pour ce projet statique). Le mode sombre passe par `[data-theme="dark"]`.

---

## Accessibilité

L'application vise le niveau **WCAG 2.1 AA**.

### Implémenté
- `lang="fr"` sur `<html>`.
- Skip link `<a href="#main">` sur toutes les pages.
- Hiérarchie de titres : un seul `<h1>` par page (statique dans le HTML), descente logique en `<h2>`, `<h3>`.
- Tous les champs ont un `<label for>` associé (visuel ou `.sr-only`).
- Boutons d'icône : `aria-label` explicite.
- États interactifs : `aria-expanded`, `aria-pressed`, `aria-current="page"`, `aria-controls`.
- Régions live : `aria-live="polite"` sur les compteurs de résultats, feedbacks de formulaires, annonces dynamiques (`#live-region`).
- `aria-busy="true"` pendant les chargements.
- Focus visible : outline de 3px violet sur tous les éléments focusables (`:focus-visible`).
- Cible tactile ≥ 44×44px (mixin `button-base`).
- Navigation entièrement clavier (Tab/Shift+Tab/Enter/Espace/Escape).
- Drawer mobile et overlay recherche : `role="dialog"`, `aria-modal="true"`, focus déplacé à l'ouverture, restauré à la fermeture, Escape pour fermer.
- Erreurs de formulaire : `aria-invalid="true"` + `role="alert"` **ajouté dynamiquement** au moment de l'erreur (pas permanent dans le DOM).
- `prefers-reduced-motion` honoré.
- Contrastes WCAG AA vérifiés (voir `CHARTE.md`).
- Fallback `<noscript>` sur toutes les pages.

### Limitations connues
- Pas de focus trap strict dans les modaux : Tab peut sortir vers le contenu derrière. À renforcer si l'évaluation l'exige.
- Cartes Leaflet : `role="region"` et `aria-label` mais l'interaction tactile détaillée des marqueurs n'est pas pleinement clavier.

---

## Éco-conception

- **Images lazy-loadées** : `loading="lazy"` + `decoding="async"` sur toutes les `<img>` injectées.
- **`<picture>` avec source WebP** : fallback progressif pour les images d'évènements (cartes + fiche détail).
- **`width`/`height` explicites** : réservation de place pour éviter le CLS (Cumulative Layout Shift).
- **Logo en SVG** : ~5 Ko, scalable, recoloration via `mask`.
- **Pas de framework** : 0 Ko de runtime React/Vue. Le poids JS total est ~30 Ko non minifié.
- **Vidéo (consigne Jour 2)** : `controls`, `preload="metadata"` (pas de chargement complet), `poster`, plusieurs `<source>` (WebM léger + MP4 fallback), `<track>` de sous-titres. Bloc présent dans `event-detail.html` (masqué par `hidden`, activable en plaçant les médias dans `assets/videos/`).
- **Polices web optimisées** : Nunito chargée avec `preconnect` + `display=swap`.
- **API tile : OpenStreetMap** au lieu de Google Maps (pas de tracking).

---

## Pages

| Page | Description | Fonctionnalités JS |
|------|-------------|-------------------|
| `index.html` | Accueil avec liste des évènements | Fetch API, filtres catégorie, recherche full-text avec suggestions, pagination, carrousel mobile, carte Leaflet |
| `event-detail.html` | Fiche détaillée d'un évènement | URLSearchParams pour récupérer l'ID, fetch event by ID, affichage complet, événements similaires, carte de localisation, bouton réserver/favoris, bloc vidéo teaser |
| `favoris.html` | Coups de cœur de l'utilisateur | localStorage, état vide, écoute `storage` cross-tab |
| `contact.html` | Formulaire de contact + FAQ | Validation côté client, FAQ accordéon accessible, annonces erreurs |

---

## Tests et validation

### Validation HTML/CSS (à exécuter)

- **HTML** : https://validator.w3.org/ → tester `index.html`, `event-detail.html`, `favoris.html`, `contact.html`.
- **CSS** : https://jigsaw.w3.org/css-validator/ → tester `css/style.css`.

### Audit accessibilité

- **Lighthouse** (Chrome DevTools) : score Accessibilité ≥ 95.
- **axe DevTools** (extension) : 0 violation sérieuse.
- **WebAIM Contrast Checker** : tous les couples couleurs/fond passent AA. Voir détails dans `CHARTE.md`.

### Tests manuels

- Navigation 100% clavier (Tab, Shift+Tab, Enter, Espace, Escape).
- Lecteur d'écran NVDA/VoiceOver : annonces des changements de page, des résultats de filtre, des erreurs de formulaire.
- Responsive : 320px, 375px, 768px, 1024px, 1440px.
- Mode clair et mode sombre.
- JS désactivé : message `<noscript>` affiché.

---

## Crédits

- **API évènements** : [OpenAgenda](https://openagenda.com/) (CC-BY).
- **Cartographie** : [OpenStreetMap](https://www.openstreetmap.org/) + [Leaflet](https://leafletjs.com/).
- **Typographie** : [Nunito](https://fonts.google.com/specimen/Nunito) (Open Font License).
- **Auteur** :  Noémie FERAUD sur le module VilleNova fournit par La Plateforme.
