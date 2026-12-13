# Les trois couches : plan d'implementation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Le visiteur arrive sur la scene si sa machine suit, sur l'*amatl*
sinon (mouvement reduit, pas de WebGL, connexion degradee) ; il peut passer
d'une couche a l'autre par une truelle (poignee/slider, barre de gauche),
au clic ou au clavier ; le focus et l'annonce suivent le changement ; la
morph A->B est interruptible et absente sous mouvement reduit.

**Architecture:** Design complet :
`docs/superpowers/specs/2026-11-02-trois-couches-design.md`. Patron a
suivre pour la lib pure + le store reactif : `src/lib/theme.ts` +
`src/app/components/theme-store.ts` (meme forme : `useSyncExternalStore`,
attribut pose par un script inline avant le premier paint, persistance
`localStorage` best-effort).

**Tech Stack:** Vitest pour les libs pures, Playwright (suite e2e par
defaut) pour les oracles RGAA de la spec, React + `useSyncExternalStore`
pour le store, SVG pour l'*amatl*.

---

## Ce que la lecture du code a etabli (02/11)

- **`src/lib/theme.ts` + `src/app/components/theme-store.ts`** : le patron
  complet a copier. `theme.ts` est pur (`faceInitiale`, `parseStoredTheme`,
  les constantes). `theme-store.ts` fait le travail impur : lit
  `document.documentElement`, `matchMedia`, `localStorage`
  (`THEME_STORAGE_KEY = "nahual-theme"`), ecrit l'attribut `data-theme`,
  previent des listeners (`useSyncExternalStore`). Le layout
  (`src/app/[locale]/layout.tsx` ligne ~245) pose l'attribut par un script
  INLINE avant le premier paint, pour ne pas voir un eclair de la mauvaise
  face. **Le futur `couche-store.ts` suit exactement cette forme.**
- **La connexion degradee a deja un precedent** : `prelectureBienvenue()`
  dans `src/app/components/stag-scene/mount-for-direction.tsx` (ligne 246)
  lit `navigator.connection.saveData` et `.effectiveType` (`slow-2g`,
  `2g`). Meme lecture a reprendre pour `connexionDegradee`, pas une
  nouvelle regle.
- **`src/lib/reduced-motion.ts`** : ne lit pas `matchMedia` lui-meme, il
  prend `prefersReduced: boolean` en parametre — la lecture DOM se fait
  ailleurs (contexte de scene). Meme separation a tenir ici : la regle de
  choix est pure, la lecture est dans le store.
- ⚠️ **Trou trouve en lisant le code, a signaler avant de coder** : la regle
  du 14/10 citee dans la spec dit « sans WebGL » comme si c'etait deja
  verifie quelque part. **Aucune detection de disponibilite WebGL n'existe
  dans ce depot** (`grep -r "WebGLRenderingContext\|isWebGLAvailable"
  src/` ne rend rien). Le mouvement reduit et la connexion degradee ont un
  precedent qui tourne deja ; le WebGL absent n'en a aucun. A construire de
  zero (tache 1) : `canvas.getContext("webgl2") || canvas.getContext("webgl")`,
  dans un `try/catch` (certains navigateurs levent plutot que de rendre
  `null`).
- `src/app/components/route-announcer.tsx` : voir la correction de la
  spec section 6, le patron de focus+annonce s'extrait, il ne se
  reutilise pas tel quel (il ecoute `usePathname()`).
- ⚠️ **Question ouverte, non tranchee par la conception du 25/10** : si le
  visiteur choisit une couche a la main, ce choix doit-il survivre a un
  rechargement (comme le theme, `localStorage`) ou se recalculer a chaque
  visite selon `coucheParDefaut` ? La spec ne le dit pas. Proposition pour
  la tache 2 : **persister, meme motif que le theme** (coherence
  d'interface : les deux controles de la meme famille de reglages se
  comportent pareil) — a confirmer avant la tache 2, pas bloquant pour la
  tache 1.

---

## Structure des fichiers (vue d'ensemble, les taches 2+ restent a detailer)

| fichier | tache | responsabilite |
| --- | --- | --- |
| `src/lib/couche.ts` | 1 | **cree.** `Couche`, `CoucheContexte`, `coucheParDefaut`. Pur. |
| `src/lib/couche.test.ts` | 1 | **cree.** |
| `src/app/components/couche-store.ts` | 2 | **cree.** Detection WebGL/connexion/mouvement reduit, persistance, `useSyncExternalStore`. |
| `src/app/components/truelle.tsx` | 2 | **cree.** Le controle unique (voir spec section 3) : `slider` ARIA, 3 positions. |
| `src/app/[locale]/layout.tsx` | 2 | **modifie.** Script inline : attribut `data-couche` avant le premier paint (meme motif que `data-theme`). |
| hook de focus+annonce partage | 3 | **cree ou extrait de `route-announcer.tsx`.** |
| `src/app/components/amatl-layer.tsx` | 4 | **cree.** Compose les 5 `sceneDescriptions` en SVG. |
| mecanique de transition A->B, liberation du contexte WebGL | 5 | **a localiser** (probablement dans `persistent-scene.tsx` ou un nouveau composant). |
| `tests/e2e/couche-slider.spec.ts`, `couche-focus.spec.ts`, `couche-morph.spec.ts`, `couche-degradation.spec.ts`, `cible-24px.spec.ts` | 2-6 | **crees**, un par tache, oracle de la spec section 10. |

---

### Task 1 : la regle pure, et son trou de detection signale

**Files:**
- Create: `src/lib/couche.ts`
- Test: `src/lib/couche.test.ts`

- [x] **Step 1 : le test, rouge**

`src/lib/couche.test.ts` :

```ts
import { describe, expect, it } from "vitest";
import { coucheParDefaut, type CoucheContexte } from "./couche";

/**
 * LA COUCHE D'OUVERTURE (02/11) : la scene si la machine suit, l'amatl
 * sinon (mouvement reduit, WebGL absent, connexion degradee). Jamais la
 * parole par defaut : elle est toujours a un geste (design, section 1).
 */
const SUIT: CoucheContexte = { prefersReducedMotion: false, webglDisponible: true, connexionDegradee: false };

describe("la couche d'ouverture", () => {
  it("la scene si la machine suit tout", () => {
    expect(coucheParDefaut(SUIT)).toBe("scene");
  });
  it("l'amatl si WebGL est absent, meme si tout le reste suit", () => {
    expect(coucheParDefaut({ ...SUIT, webglDisponible: false })).toBe("amatl");
  });
  it("l'amatl sous mouvement reduit", () => {
    expect(coucheParDefaut({ ...SUIT, prefersReducedMotion: true })).toBe("amatl");
  });
  it("l'amatl en connexion degradee", () => {
    expect(coucheParDefaut({ ...SUIT, connexionDegradee: true })).toBe("amatl");
  });
  it("jamais la parole : ce n'est pas son role, elle est toujours a un geste", () => {
    for (const c of [SUIT, { ...SUIT, webglDisponible: false }, { ...SUIT, prefersReducedMotion: true }, { ...SUIT, connexionDegradee: true }]) {
      expect(coucheParDefaut(c)).not.toBe("parole");
    }
  });
  it("le WebGL absent l'emporte sur tout, meme si le reste suit", () => {
    expect(coucheParDefaut({ prefersReducedMotion: false, webglDisponible: false, connexionDegradee: false })).toBe("amatl");
  });
});
```

Run: `pnpm exec vitest run src/lib/couche.test.ts`
Expected: FAIL, `Cannot find module './couche'`.

- [x] **Step 2 : `couche.ts`**

```ts
/**
 * LES TROIS COUCHES (02/11/2026). Design :
 * docs/superpowers/specs/2026-11-02-trois-couches-design.md.
 *
 * Trois mediums par lesquels le site se presente : la scene (WebGL),
 * l'amatl (SVG, repli 2D), la parole (le document sr-only existant).
 * Cette regle dit laquelle des deux premieres s'ouvre a l'arrivee ; la
 * parole n'est jamais un defaut, elle est toujours a un geste.
 *
 * Pure : ne touche a rien du document. La detection (WebGL, connexion,
 * mouvement reduit) vit dans couche-store.ts (tache 2) -- meme separation
 * que theme.ts (pur) / theme-store.ts (impur).
 */
export type Couche = "scene" | "amatl" | "parole";

export type CoucheContexte = {
  /** `matchMedia("(prefers-reduced-motion: reduce)").matches`. */
  prefersReducedMotion: boolean;
  /** Un contexte WebGL (1 ou 2) a pu etre cree sur cette machine. */
  webglDisponible: boolean;
  /** `navigator.connection.saveData` ou `effectiveType` slow-2g/2g -- meme
   *  lecture que `prelectureBienvenue` (stag-scene/mount-for-direction.tsx). */
  connexionDegradee: boolean;
};

/**
 * La couche d'ouverture. Le WebGL absent l'emporte sur tout : sans lui,
 * rien d'autre n'a de sens a verifier.
 */
export function coucheParDefaut(contexte: CoucheContexte): Couche {
  if (!contexte.webglDisponible) return "amatl";
  if (contexte.prefersReducedMotion) return "amatl";
  if (contexte.connexionDegradee) return "amatl";
  return "scene";
}
```

- [x] **Step 3 : vert, `tsc`, `eslint`, commit**

Run: `pnpm exec vitest run src/lib/couche.test.ts && pnpm exec tsc --noEmit && pnpm exec eslint src/lib --cache --cache-location node_modules/.cache/eslint/`
Expected: 6 passed, 0 erreur, 0 avertissement nouveau. **Fait, 02/11 : 6/6
verts, tsc et eslint propres.**

```bash
git add src/lib/couche.ts src/lib/couche.test.ts
git commit -m "feat(couches): la regle pure de la couche d'ouverture (scene/amatl), jamais la parole par defaut"
```

---

### Les deux questions de la tache 2 sont TRANCHEES (Sylvain, 02/11)

1. ✅ **Le choix manuel PERSISTE** (« oui ça survit ! ») : `localStorage`,
   meme motif que le theme.
2. ✅ **UN SEUL composant, role `slider`** (« je te suis aussi ») : 3
   positions figees, pas de `radiogroup`. Voir spec section 3.

### Ce que la lecture de la barre a etabli (02/11) — et qui coupe la tache en deux

- **La barre vit dans `src/app/components/scene-controls.tsx`** : un
  `<div className={styles.cluster} role="region" aria-label={labels.landmark}
  data-scene-controls="">` qui map 8 entrees sur des `<button>`. La truelle
  n'est PAS un bouton (c'est un `slider`) : elle se pose dans ce cluster en
  element frere de la liste, pas dans le `map`.
- ⚠️ **DEUX motifs de store coexistent dans ce depot, et la couche a besoin
  du MAUVAIS en apparence** :
  - `scene-controls-store.ts` (celui de la barre) : module mutable +
    abonnes, relu a l'hydratation (`hydrateSceneControls()`), `sessionStorage`
    pour la session (`sceneOnly`, `paused`), `localStorage` pour les
    preferences (`eco`). **Pas avant le premier paint.**
  - `theme-store.ts` : `useSyncExternalStore`, `localStorage`, et surtout
    l'attribut pose par un **script inline dans le layout avant le premier
    paint**.
  → **La couche suit le motif du THEME, pas celui de la barre**, meme si le
  controle se rend dans la barre : une couche appliquee a l'hydratation
  ferait un eclair de la mauvaise couche a chaque chargement — exactement le
  defaut que le script inline du theme existe pour eviter. La cle de
  stockage va dans `src/lib/couche.ts` (comme `THEME_STORAGE_KEY` est dans
  `lib/theme.ts`).
- **Les libelles sont des props i18n** (`SceneControlsLabels`), tires des
  trois dictionnaires ; `src/lib/i18n-parity.test.ts` impose la parite :
  tout libelle de la truelle doit entrer en fr, en ET es du meme coup.
- ✅ **TRANCHE le 02/11 — option (b) : le mode recit DEVIENT la couche
  parole.** Le probleme trouve : `scene-controls.tsx` fait
  `if (readingMode.active) return null;`, donc toute la barre (truelle
  comprise) disparait en mode recit. La lecture de
  `src/lib/reading-mode-context.tsx` a tranche la question : le mode recit
  **est deja** la couche parole visible (canvas WebGL cache,
  `PersistentScene` rend `null`, mouvement reduit force, curseurs et effets
  retires, contenu centre, persiste dans `localStorage`
  `nahual-reading-mode`). On ne construit pas un troisieme mecanisme a cote.
  ⚠️ **Et ca corrige une erreur de la spec du matin** : la parole ne
  recouvre pas le bouton `text` (qui fait l'inverse, il masque le texte via
  `sceneOnly`), elle recouvre le mode recit. Corrige dans la spec, section 7.
  ⏭️ **Reste a trancher** : le bouton du header du mode recit survit-il
  comme raccourci, ou disparait-il au profit du cran ?

---

### Task 2a : le store, la detection, le script inline (aucun visuel) -- FAITE le 02/11

Rien de visible ici : c'est la couche d'ouverture qui s'applique vraiment,
sans controle pour en changer. Se fait sans attendre la decision de DA sur
la forme de la truelle.

**Files:**
- Modify: `src/lib/couche.ts` (la cle de stockage, `parseStoredCouche`)
- Modify: `src/lib/couche.test.ts`
- Create: `src/app/components/couche-store.ts`
- Modify: `src/app/[locale]/layout.tsx` (script inline, `data-couche`)
- Create: `tests/e2e/couche-degradation.spec.ts` (oracle de la spec, #4)

- [x] **Step 1 : la lib gagne sa cle et son parseur, tests rouges d'abord**

Dans `couche.test.ts`, ajouter : `parseStoredCouche` ne lit que les trois
mots (`"scene"`, `"amatl"`, `"parole"`) et rend `null` sur tout le reste
(`"3d"`, `""`, `null`, `undefined`) — exactement la forme de
`parseStoredTheme`. Puis dans `couche.ts` : `export const COUCHE_STORAGE_KEY
= "nahual-couche";`, `export const COUCHE_EVENT = "nahual:couche";`, et
`parseStoredCouche(raw: string | null | undefined): Couche | null`.

Et la regle qui combine le stocke et le defaut, pure et testee :
`coucheInitiale(stocke, contexte)` = `parseStoredCouche(stocke) ??
coucheParDefaut(contexte)`. ⚠️ **Un cas a decider dans le test, pas en
passant** : si le visiteur a memorise `"scene"` mais que WebGL a disparu
(autre machine, pilote casse), le stocke ne doit PAS gagner — sinon on
ouvre sur une couche impossible. Regle proposee : **le stocke gagne, sauf
si la couche stockee est `"scene"` et que WebGL est absent**. L'ecrire
comme test avant de l'implementer.

- [x] **Step 2 : `couche-store.ts`, calque sur `theme-store.ts`**

Les trois detections, impures, dans ce fichier seulement :

```ts
function webglDisponible(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    // Certains navigateurs levent plutot que de rendre null.
    return false;
  }
}

function connexionDegradee(): boolean {
  // Meme lecture que prelectureBienvenue (mount-for-direction.tsx) : une
  // seule regle de connexion dans le site, pas deux.
  const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (!c) return false;
  return !!c.saveData || c.effectiveType === "slow-2g" || c.effectiveType === "2g";
}
```

plus `prefersReducedMotion()` (`matchMedia`), `getCouche()`, `applyCouche()`
(attribut `data-couche`, `localStorage`, evenement, listeners) et
`useCouche()` par `useSyncExternalStore` — copie de forme de
`theme-store.ts`, y compris le `try/catch` muet autour du stockage et le
repli serveur.

- [x] **Step 3 : le script inline du layout**

A cote de celui du theme (`src/app/[locale]/layout.tsx`, ~ligne 245), meme
forme : lire `localStorage`, detecter WebGL + mouvement reduit + connexion,
poser `data-couche` sur `<html>` avant le premier paint, `try/catch` avec
repli `"amatl"` (le repli le plus sur : il ne demande rien a la machine).

- [x] **Step 4 : l'oracle de degradation, vu rouge**

`tests/e2e/couche-degradation.spec.ts` : trois contextes Playwright —
`reducedMotion: "reduce"`, un contexte ou WebGL est coupe
(`--disable-gpu` ne suffit pas : masquer `HTMLCanvasElement.prototype.getContext`
pour `webgl`/`webgl2` par `addInitScript`), et un contexte normal — et on
lit `document.documentElement.dataset.couche`. Attendu : `amatl`, `amatl`,
`scene`. Vu rouge avant le step 3 (l'attribut n'existe pas).

- [x] **Step 5 : vert, `tsc`, `eslint`, `pnpm test`, commit**

---

### Task 2b : la truelle — BLOQUEE sur deux decisions de Sylvain

⛔ **Ne pas commencer avant** :
- la decision de DA : **ou vit la truelle au repos** (spec section 9) — « se
  regarde, ne se decide pas par ecrit » ;
- la question du **mode recit** ci-dessus (a, b ou c).

**But** : `truelle.tsx`, role `slider`, 3 positions figees, posee dans le
cluster de `scene-controls.tsx` en frere de la liste de boutons ; libelles
ajoutes aux trois dictionnaires (parite imposee par
`i18n-parity.test.ts`). Oracle : `tests/e2e/couche-slider.spec.ts` (spec
section 10, #1) — clic ET clavier (flèches, Origine/Fin) font la meme
chose.

---

### Task 3 : le focus et l'annonce au changement de couche — a detailer

**But** : extraire de `route-announcer.tsx` le patron (focus sur
`tabindex="-1"`, `preventScroll: true`, annonce `aria-live` differee) dans
un hook partage, appele par `RouteAnnouncer` (sur `usePathname`) ET par le
changement de couche (sur le store de la tache 2). Oracle :
`tests/e2e/couche-focus.spec.ts` (spec section 10, #2).

---

### Task 4 : l'*amatl* — les cinq planches, posees sur le site une a une

Les cinq planches sont dessinees (K4, `docs/da/amatl-cahier-dessin.md`,
sections 6 a 11) : chacune raconte la `sceneDescription` de sa page, en
images, sur les temps de la page 3D. Elles se posent sur le site une a une.

**Le Centre, fait le 12/12** :
- `PersistentScene` monte la planche a la place du canvas quand
  `useCouche()` rend `amatl` et que la page a sa planche (`jade` seulement
  pour l'instant ; les autres gardent la scene). Meme calque, meme
  `aria-hidden` : une couche a la fois.
- Le dessin est un fichier du generateur de la planche (`centre8.cjs`,
  sortie `SITE=<public>`) : `public/amatl/centre.svg` (premier temps, une
  trentaine de Ko compresses) et `centre-reste.svg` (le reste, charge par le
  navigateur via les `<use>`). Id prefixes `am-`, cartouches sans liens (le
  calque est cache), rythmes des lavis ecrits sur leurs formes.
- Le recit est porte en TypeScript pur et teste (`src/lib/amatl/moteur.ts`,
  `centre.ts`, valeurs de reference prises au script d'origine) ; le
  composant (`components/amatl/`) applique, et ne decide rien.
- Ce que la planche d'essai avait et que le site a deja n'y est pas : sa
  legende (le texte des chapitres), ses boutons (la face du site, la pause
  de la barre), ses pas (la jauge), ses cartouches (la cloture de la page
  nomme deja les directions, aux memes places).
- Oracle : `tests/e2e/amatl-accueil.spec.ts`, vu rouge contre la production,
  vert sur la construction locale. `mouvement-reduit-image.spec.ts` choisit
  la scene sur l'accueil : son image fixe reste celle de qui l'a choisie.

**L'Est sur Services, fait le 12/12** : meme chemin (`est1.cjs` ->
`public/amatl/est.svg`, 54 Ko compresses avec la glace, et `est-reste.svg` ;
la sortie est commune aux directions : `outils/site.cjs`). Recit pur dans
`src/lib/amatl/est.ts` (le gel suit le defilement, la volee des dards, le
regel) ; `components/amatl/animer-est.ts`. La face et le souffle du cerf sont
communs (`face.ts`). Oracle : `tests/e2e/amatl-pages.spec.ts`.

**Le mouvement reduit** : l'arc du site ne progresse pas sous mouvement
reduit (`scene-refs-context`, choix du 28/08 pour la 3D). Une planche figee
sur son arrivee montrerait le cerf seul sur du papier vide : elle est donc
posee a sa FIN, une image complete (la regle des planches d'essai). La
contemplation, demandee, refait suivre le defilement (`reducedMotionRef`).

**Le Sud sur Projets, fait le 12/12** : `public/amatl/sud.svg` (51 Ko) et
`sud-reste.svg` ; recit pur `src/lib/amatl/sud.ts` (le soleil monte au
zenith, les quatre cents etoiles fuient, le trait de feu tombe sur la frise,
la trace turquoise, les colibris aux fleurs du nopal) ;
`components/amatl/animer-sud.ts`. Les regles propres a une planche sont
cadrees par `data-planche` (les etoiles du Sud et celles du Nord portent le
meme id). La couleur s'y retire en lavis quand on remonte (option `retrait`
de la peinture).

**L'Ouest sur Contact, fait le 12/12** : `public/amatl/ouest.svg` (44 Ko) et
`ouest-reste.svg` ; recit pur `src/lib/amatl/ouest.ts` (le soleil descend au
couchant, la couleur se retire element apres element, les offrandes,
l'etoile du soir, le cerf couche) ; `components/amatl/animer-ouest.ts` ; le
vent (les feuilles, le mais) en CSS.

**Le Nord sur Memoire, fait le 12/12** : `public/amatl/nord.svg` (37 Ko) et
`nord-reste.svg` ; recit pur `src/lib/amatl/nord.ts` (la gomme du vent, les
lames, les trois chiens, la route du retour vers la gauche) ;
`components/amatl/animer-nord.ts` (le reflet reprend les poses du cerf, et
garde sa couleur la nuit).

**Les cinq planches sont sur le site** (12/12, dans `dev`). Oracles :
`amatl-accueil.spec.ts` et `amatl-pages.spec.ts` (douze tests), chacun vu
rouge contre la production.

**La truelle (K2, K3), faite le 12/12** : `components/truelle.tsx`, un
`<input type="range">` natif a la place du bouton du mode recit (retire) ;
oracle `truelle.spec`. **La bascule (K5, tache 5), faite le 12/12** :
`lib/bascule-couche.ts` (pur), `stag-scene/use-bascule-couche.ts` ; oracle
`bascule-couche.spec`. Le glissement continu de la spec (section 5,
« pointerdown, glissement, relachement ») est devenu, avec le curseur natif
applique au relachement, un degagement joue une fois le cran choisi.

**Reste** : la rime entre la planche et la scene (la camera qui pivote
d'environ 45 degres, K5) ; les essais NVDA et VoiceOver de la truelle.

---

### Task 5 : la transition A -> B, liberation du contexte WebGL — a detailer

**But** : `pointerdown` sur la truelle fige une image, le glissement
l'ecarte, le relachement rallume ou libere le contexte WebGL. **A lire
avant de detailer** : `persistent-scene.tsx` (le `Canvas`, son cycle de
montage/demontage) et la fuite memoire deja connue (chantier GPU du 15/09,
`useLibereAuDemontage`) pour reutiliser le meme mecanisme de liberation
plutot que d'en ecrire un nouveau. Oracle : `tests/e2e/couche-morph.spec.ts`
et `couche-degradation.spec.ts` (spec section 10, #3 et #4).

---

### Task 6 : la cible 24x24 px, et la cloture — a detailer

**But** : `tests/e2e/cible-24px.spec.ts` (spec section 10, #5) sur les
icones de la barre + la truelle. Documentation et memoire mises a jour,
criteres d'acceptation de la spec coches avec leurs preuves.

⚠️ **Change le 02/11 : le menage de la barre n'est plus en stand by.**
Sylvain : « cette barre de gauche, je vais la refondre, y a trop de trucs
gadgets (genre l'appareil photo) ». La refonte devient donc un prealable de
DA (spec section 9) plutot qu'un interdit — mais **le sort des sept autres
icones n'est pas tranche** et ne se decide pas ici. Ce qui reste acquis :
`pause` tient la conformite WCAG 2.2.2, `text` et `eco` sont des outils
d'accessibilite, `traces` est une mecanique de decouverte deliberee.
