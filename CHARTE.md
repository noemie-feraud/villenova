# Charte graphique VilleNova

Document de référence pour les couleurs, la typographie, les composants et les règles d'accessibilité du projet VilleNova. Toutes les valeurs sont centralisées dans `scss/_variables.scss` et `scss/_mixins.scss`.

---

## 1. Palette de couleurs

### Couleurs principales (charte 5 tons)

| Variable SCSS | Hex | Usage | Contraste sur blanc | Contraste sur `#FAF7F4` |
|---|---|---|---|---|
| `$color-violet` | `#6D38C9` | Accent, ♥ favoris, badges Concert, focus ring | **4.8:1** AA | 4.6:1 AA |
| `$color-ocre` | `#B85A1F` | CTA primaires (Réserver, S'abonner), badge Expo | **4.6:1** AA | 4.4:1 Grand texte uniquement |
| `$color-terre` | `#B8501F` | Filtre actif, hover navigation | **4.7:1** AA | 4.5:1  AA limite |
| `$color-brique` | `#8C1C03` | Titres `<h2>`, accents institutionnels | **10.1:1** AAA | 9.6:1 AAA |
| `$color-noir` | `#400101` | Texte body, fond du footer | **16.0:1** AAA | 15.2:1 AAA |

### Couleur décorative (sans texte par-dessus)

| Variable | Hex | Usage |
|---|---|---|
| `$color-violet-deco` | `#A36BF2` | Texte « Vibrez » du hero (large + bold = règle WCAG « grand texte ») |

### Couleurs utilitaires

| Variable | Hex | Usage | Contraste |
|---|---|---|---|
| `$color-bg` | `#FFFFFF` | Fond principal | — |
| `$color-bg-soft` | `#FAF7F4` | Fond des cartes d'info, accordéons | — |
| `$color-line` | `#EDE5DD` | Bordures, séparateurs | — |
| `$color-muted` | `#6A5F56` | Métadonnées, dates, lieux | 5.6:1 sur blanc , 5.3:1 sur `#FAF7F4` |
| `$color-placeholder` | `#8A8278` | Placeholder inputs | 3.4:1 (texte décoratif) |
| `$color-error` | `#B71C1C` | Messages d'erreur formulaires | 5.9:1 AA |
| `$color-success` | `#1B5E20` | Messages de succès | 7.6:1 AAA |

### Mode sombre (`[data-theme="dark"]`)

| Rôle | Hex | Contraste sur `#1a1a1a` |
|---|---|---|
| Texte principal | `#F0F0F0` | 14.5:1 AAA |
| Texte secondaire | `#B8B8B8` | 8.4:1 AAA |
| Titres | `#F4A96E` (ocre clair) | 7.5:1 AAA |
| Fond cartes | `#2A2A2A` | — |
| Bordures | `rgba(255,255,255,0.12)` | — |

**Outil de vérification** : [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/).

---

## 2. Typographie

### Police principale : Nunito

Choix justifié par :
- **Lisibilité** : police sans-serif arrondie, formes ouvertes, idéale pour l'écran.
- **Accessibilité** : recommandée par plusieurs guidelines dyslexie (formes distinctes pour `b/d`, `p/q`).
- **Conformité W3C** : servie via Google Fonts, format WOFF2, sous-licence SIL Open Font License.
- **Poids disponibles** : 400, 600, 700, 800, 900 (assez de variations sans surcharger).
- **Optimisation** : chargée avec `preconnect` à `fonts.gstatic.com` + `display=swap` (pas de FOIT, fallback système immédiat).
- **Fallback** : `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` pour les utilisateurs hors-ligne.

### Veille typographies web accessibles

D'autres polices auraient été acceptables : **Inter** (très technique), **Roboto** (Material), **Open Sans** (très lisible mais commune), **Lato** (élégante). Nunito a été retenue pour son **caractère arrondi et chaleureux** qui colle au ton « festif » de l'application, tout en conservant une excellente lisibilité.

À éviter pour le corps de texte : **Pacifico**, **Lobster** (scripts), **Bebas Neue** (capitales uniquement), **Roboto Slab** (les empattements fatiguent en petit corps).

### Échelle typographique (Mobile First, en `rem`)

| Variable | Mobile | Tablette | Desktop |
|---|---|---|---|
| `$fs-base` (body) | 1.0625rem (17px) | 1.25rem (20px) | 1.375rem (22px) |
| `$fs-h1` | 1.625rem (26px) | 2.5rem (40px) | 3rem (48px) |
| `$fs-h2` | 1.25rem (20px) | 1.75rem (28px) | 2rem (32px) |
| `$fs-h3` | 1.0625rem (17px) | 1.375rem (22px) | 1.5rem (24px) |
| `$fs-small` | 0.9375rem (15px) | 1.0625rem (17px) | 1.125rem (18px) |
| Hero (clamp) | 1.625rem | `clamp(2rem, 4vw, 3rem)` | `clamp(2.5rem, 5vw, 4rem)` |

**Line-height** : `$lh-base: 1.55` (confort de lecture), `$lh-tight: 1.2` (titres).

---

## 3. Espacements

Échelle modulaire en `rem` (multiples de 4px / 0.25rem) :

| Variable | rem | px | Usage type |
|---|---|---|---|
| `$s-1` | 0.25rem | 4px | gap minimal |
| `$s-2` | 0.5rem | 8px | gap entre icône et texte |
| `$s-3` | 0.75rem | 12px | gap dans une carte |
| `$s-4` | 1rem | 16px | padding standard |
| `$s-5` | 1.25rem | 20px | padding card large |
| `$s-6` | 1.5rem | 24px | padding section mobile |
| `$s-7` | 2rem | 32px | padding section desktop |
| `$s-8` | 2.5rem | 40px | grands espaces |

---

## 4. Composants

### Boutons (mixin `button-base`)

```scss
display: inline-flex;
align-items: center;
justify-content: center;
gap: 0.5rem;
padding: 0.6875rem 1.5rem;
border-radius: 62.5rem; /* pill */
border: 0;
font-weight: 700;
font-size: 0.9375rem;
min-height: 44px;       /* Cible tactile WCAG */
```

Variantes :
- `.btn-primary` : fond ocre, texte blanc (CTA principal).
- `.btn-secondary` : fond noir, texte blanc.
- `.btn-ghost` : transparent, bordure, texte brique.
- `.btn-reserve` : ocre, plus grand (CTA fiche événement).
- `.btn-fav-large` : ghost avec icône cœur.

### Cartes (mixin `card`)

```scss
background: #fff;
border-radius: 0.875rem;
border: 1px solid $color-line;
box-shadow: 0 6px 18px rgba(64, 1, 1, 0.08);
transition: transform 0.25s, box-shadow 0.25s;
&:hover {
  transform: translateY(-2px);
  box-shadow: 0 20px 50px rgba(64, 1, 1, 0.12);
}
```

### Badges de catégorie

| Catégorie | Fond | Texte |
|---|---|---|
| Concert | `$color-violet` `#6D38C9` | Blanc |
| Exposition | `$color-ocre` `#B85A1F` | Blanc |
| Spectacle | `$color-brique` `#8C1C03` | Blanc |
| Default | `$color-muted` `#6A5F56` | Blanc |

### Arrondis

| Variable | Valeur | Usage |
|---|---|---|
| `$r-sm` | 0.5rem | inputs, petits boutons, panneaux |
| `$r-md` | 0.875rem | cartes, conteneurs |
| `$r-lg` | 1.375rem | grands conteneurs |
| `$r-pill` | 62.5rem | tags, boutons pill, badges |

### Focus visible (mixin `focus-ring`)

```scss
outline: 3px solid #6D38C9;
outline-offset: 2px;
border-radius: 0.5rem;
```

Appliqué globalement via `:focus-visible` dans `_base.scss` puis renforcé sur chaque composant.

---

## 5. Iconographie

Toutes les icônes sont des **SVG inline** dans le HTML (ou injectées via JS), pour :
- éviter les requêtes HTTP supplémentaires,
- permettre la recoloration via `currentColor`,
- garder la simplicité (pas de dépendance à une lib).

Liste des icônes utilisées :
- Loupe (recherche)
- Hamburger (menu mobile)
- Lune (toggle dark mode)
- Croix (fermer)
- Chevron bas (accordéon, breadcrumb back)
- Cœur (favoris)
- Flèche gauche (retour)
- Check (transport responsable)
- Marqueur de carte (Leaflet custom)

Toutes incluent `aria-hidden="true"` car elles accompagnent toujours un texte ou un `aria-label`.

---

## 6. Breakpoints

| Variable | min-width | Cible |
|---|---|---|
| (mobile par défaut) | 0 | < 768px |
| `$bp-tablet` | 768px | tablettes verticales |
| `$bp-desktop` | 1024px | tablettes horizontales, petits laptops |
| `$bp-large` | 1280px | desktop standard et grand écran |

Approche **Mobile First** : la base est écrite pour mobile, les `@include tablet { … }` etc. enrichissent progressivement.

---

## 7. Animations

- Transitions : `0.15s` (rapide) ou `0.25s` (base), toujours en `ease`.
- Animations : `fadeIn` (apparition de cartes), `skeleton-shine` (chargement).
- **`prefers-reduced-motion`** : toutes les animations sont réduites à `0.01ms` si l'utilisateur a activé cette préférence système.

---

## 8. Z-index

| Variable | Valeur | Usage |
|---|---|---|
| `$z-header` | 100 | Header sticky |
| `$z-modal` | 200 | Overlay recherche, drawer mobile |
| `$z-toast` | 300 | Skip link, toasts éventuels |
