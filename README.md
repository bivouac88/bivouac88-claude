# Bivouac88 — Lost but Free

Site du voyage à vélo à travers l'Europe : carnet de route, statistiques, carte,
points d'intérêt, météo/pêche. Pages statiques (HTML/CSS/JS, sans framework),
données servies par une API Google Apps Script.

**Ce dépôt (`bivouac88-claude`) est l'espace de développement.** Le site en
production est `bivouac88.github.io` — toute modification se fait ici, jamais
directement là-bas.

## Règle de sécurité — à respecter sur toute nouvelle page

Le voyage est en cours : seules les étapes déjà faites, plus la toute
prochaine, ont le droit d'apparaître en clair (ville, km, dénivelé, tracé GPX,
marqueur sur la carte). Toute étape au-delà doit être « secrète » : aucune
vraie donnée ne doit être accessible, même via l'inspecteur du navigateur ou
un clic/survol direct — un masquage purement visuel (CSS `display:none`) ne
suffit pas.

Référence correcte à suivre : `etapes.html`, qui construit pour chaque étape
secrète une case générique (« Destination tenue secrète ») sans jamais lire
les champs réels, et sans aucun écouteur de clic. Le motif visuel partagé est
dans `style.css` (`.mystere`, `.mystere-contenu`, `.mystere-sceau`,
`.mystere-sous`). `resume.html` et `stats.html` suivent le même principe via
un helper `visible(e)`/`premierAVenir` (stats.html) ou `estSecrete`
(resume.html).

## Pages

| Page | Rôle |
|---|---|
| `index.html` | Accueil public |
| `resume.html` | Tableau de bord du voyage (carte, stats clés, journal résumé) |
| `etapes.html` | Journal complet, étape par étape |
| `stats.html` | Statistiques et records du parcours |
| `carte-poi.html` | Carte des points d'intérêt (POI) |
| `peche/meteo.html` | Météo + indice pêche |
| `trace.html` | Visualiseur GPX minimal, embarquable (pas de menu/pied de page) |
| `journal.html` | Journal narratif (page à part, pas encore harmonisée) |

Toutes les pages sauf `trace.html` chargent `commun.js` et `style.css`.

## Infrastructure partagée

- **`style.css`** : variables de thème (clair/sombre), styles communs à
  plusieurs pages (cartes « étape secrète », animation de révélation au
  scroll, etc.). Si un style existe à l'identique sur 2+ pages, il doit vivre
  ici, pas être recopié.
- **`commun.js`** : thème clair/sombre, menu, pied de page, lien de don,
  apparition douce au scroll. Expose un espace partagé `window.B88` :
  - `B88.API` — URL de l'API
  - `B88.esc(s)` — échappement HTML avant insertion dans le DOM
  - `B88.donneesValides(d)` — un payload d'étapes a-t-il la forme attendue ?
  - `B88.fmt(n)` / `B88.fmtDec(n, d)` — formats de nombres français
  - `B88.compteur(el, val, suffixe, duree)` — anime un nombre
  - `B88.parseMinutes(str)` — lit un temps écrit en texte
  - `B88.iconeMeteo(conditions)` — emoji résumant la météo
  - `B88.creerRevelateur(options)` — fabrique un activateur de révélation au
    scroll (voir usage dans resume.html/etapes.html/stats.html)
  - `B88.cache(cle, fetcher, callback)` / `B88.geo(...)` — cache localStorage
    et consentement de géolocalisation
  - `B88.DON_URL`, `B88.racine` — lien de la cagnotte, chemin relatif vers la
    racine (utile depuis `peche/`)

  Avant de réécrire une fonction utilitaire dans une page, vérifier si elle
  n'existe pas déjà sur `B88`.
- **`lib/`** : Leaflet + Leaflet.markercluster vendorisés (hébergés sur le
  dépôt, pas chargés depuis un CDN externe). Utilisé par `resume.html`,
  `carte-poi.html`, `peche/meteo.html`, `trace.html`.

## Affichage responsive — une seule version par page

Le site doit être parfait sur PC, tablette, mobile et dans le navigateur
intégré d'Instagram (plus petit, ~360px, hauteur mangée par ses barres).
**On ne crée jamais de copie d'une page ni de fichier CSS « mobile » ou
« Instagram »** : un seul HTML, un seul CSS, qui s'adaptent.

- **3 paliers communs** (mobile d'abord), documentés en tête de
  `style.css` : mobile `< 768px` (Instagram compris), tablette
  `@media (min-width: 768px)`, PC `@media (min-width: 1100px)`.
  Un composant peut avoir son propre seuil si son contenu l'exige
  (ex. carte-poi bascule son panneau à 800px), mais la mise en page
  d'une page suit ces 3 paliers.
- **Tailles fluides** : variables `--gouttiere`, `--titre-1`,
  `--titre-2`, `--texte`, `--espace-section`, tailles de l'en-tête…
  (toutes en `clamp()` dans `style.css`). Elles glissent toutes seules
  entre 320px et le PC : pas besoin de règle pour 360px.
- **Grilles** : `repeat(auto-fit, minmax(min(XXXpx, 100%), 1fr))` — le
  `min(…, 100%)` empêche une colonne de déborder sur un petit écran.
- **Hauteurs** : `svh`/`dvh` avec un repli en `vh`
  (`height: 48vh; height: 48svh;`), ou `var(--hauteur-ecran)`.
- **Champs de saisie** : 16px sur écran tactile, sinon iOS/Instagram
  zooment au focus.
- **`html.insta`** (posée par `commun.js` d'après le user-agent) : réservée
  aux vrais bugs du navigateur Instagram, jamais à la mise en page.
  `journal.html` l'utilise encore (page pas encore harmonisée).

Avant de livrer un changement visuel : vérifier chaque page touchée à
320, 360 (Instagram), 390, 768, 820, 1024, 1280, 1440 et 1920px —
aucun défilement horizontal, rien qui se chevauche.

## Sécurité (CSP)

Chaque page a sa propre balise `Content-Security-Policy`, limitée à ses
vraies dépendances externes (pas de wildcard de confort). Points communs à
toutes les pages (sauf `journal.html`, pas encore passée en revue) :
- `form-action 'none'` partout : il n'y a aucun `<form>` sur le site.
- `meta name="referrer" content="strict-origin-when-cross-origin"` partout.

Toute nouvelle page doit partir de la CSP de la page la plus proche
(`etapes.html`/`stats.html` pour une page de données, `carte-poi.html` pour
une page avec carte) et ne garder que ce dont elle a réellement besoin.

## Données

L'API (Google Apps Script, URL dans `B88.API`) sert les données du voyage.
`?public=1` renvoie la liste complète des étapes — y compris les étapes
secrètes à venir, en clair. Le serveur ne fait donc aucun filtrage : c'est au
client de ne jamais exposer ce qu'il ne doit pas montrer (voir la règle de
sécurité ci-dessus).
