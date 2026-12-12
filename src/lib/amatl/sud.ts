import { ajuste, bezier, douce, lerp, melange, rampe, SEUIL_PORTRAIT, teinteEntre, type Cadre, type Point, type VueBox } from "./moteur";

/**
 * LE RECIT DE LA PLANCHE DU SUD (12/12/2026, K4), pur. Porte depuis la
 * planche d'essai (amatl-essai/outils/sud1.cjs) ; le dessin et ses sources :
 * docs/da/amatl-cahier-dessin.md, section 9. La nuit et ses quatre cents
 * etoiles, que le soleil de midi disperse en montant au zenith ; le feu qui
 * tombe du soleil sur la frise (jamais sur le cerf) et la trace turquoise
 * qu'il laisse ; les guerriers colibris aux fleurs du nopal ; la route de
 * l'Ouest.
 */

/** I la nuit, II le midi, III le feu, IV ce qui pousse. */
export const DEBUTS_SUD = [0.28, 0.52, 0.75, 1] as const;

const PROCHE_L: Cadre = { x: 150, y: 70, w: 700, h: 690 };
const PROCHE_P: Cadre = { x: 120, y: 80, w: 730, h: 680 };
const NUIT_L: Cadre = { x: 60, y: 0, w: 880, h: 770 };
const NUIT_P: Cadre = { x: 140, y: 20, w: 720, h: 740 };

/** Le soleil part de derriere l'horizon, a l'est (a gauche), et monte au zenith. */
const LEVER: Point = [260, 436];
const ARC: Point = [300, 160];
const MIDI: Point = [560, 200];
/** Le trait de feu tombe du soleil en courbe, a gauche du cerf, sur la premiere rosette de la frise. */
const TRAIT_DE: Point = [495, 262];
const TRAIT_PAR: Point = [300, 380];
const IMPACT: Point = [287, 668];
export const DUREE_CHUTE = 700;

export type Feu = "attend" | "tombe" | "trace";

/** Le feu tombe une fois passe 0,52 ; si l'on remonte sous 0,45, la trace s'efface et il attend de nouveau. */
export function prochainFeu(feu: Feu, t: number, reduit: boolean): Feu {
  if (reduit) return t >= 0.52 ? "trace" : "attend";
  if (feu === "attend" && t >= 0.52) return "tombe";
  if (feu !== "attend" && t < 0.45) return "attend";
  return feu;
}

/**
 * Le trait, `u` (0 a 1) de sa chute : il accelere, la tete des flammes
 * devant, tourne sur la tangente de sa courbe (le dessin retourne a sa
 * trainee a -58,5 degres), et grandit en approchant.
 */
export function traitEnChute(u: number): { x: number; y: number; rotation: number; echelle: number } {
  const v = u * u;
  const [x, y] = bezier(TRAIT_DE, TRAIT_PAR, IMPACT, v);
  const dx = 2 * (1 - v) * (TRAIT_PAR[0] - TRAIT_DE[0]) + 2 * v * (IMPACT[0] - TRAIT_PAR[0]);
  const dy = 2 * (1 - v) * (TRAIT_PAR[1] - TRAIT_DE[1]) + 2 * v * (IMPACT[1] - TRAIT_PAR[1]);
  return { x, y, rotation: (Math.atan2(dy, dx) * 180) / Math.PI + 238.5, echelle: lerp(0.45, 1, u) };
}

/**
 * Les guerriers colibris (livre III, f. 29r) : le premier arrive par la
 * droite en passant au-dessus des bois (jamais devant la tete du cerf),
 * jusqu'a la fleur du sommet du nopal ; le second, par la gauche, jusqu'a
 * la fleur de gauche.
 */
export const COLIBRIS = [
  { id: "colibri1", depart: [1060, 200] as Point, par: [650, 230] as Point, fleur: [246.6, 457.4] as Point },
  { id: "colibri2", depart: [40, 150] as Point, par: [100, 330] as Point, fleur: [192, 500.8] as Point },
] as const;

const TEINTES = [[0, [31, 42, 82], 0.82], [0.3, [31, 42, 82], 0.82], [0.42, [31, 158, 154], 0.5], [0.52, [246, 227, 161], 0.45]] as const;
/** Le ciel du jour : le bleu de la nuit, le turquoise, puis la lumiere de midi. */
export const teinteSud = (t: number) => teinteEntre(TEINTES, t);

export type EtatSud = {
  chapitre: number;
  portrait: boolean;
  vb: VueBox;
  route: number;
  soleil: Point;
  /** La fuite des quatre cents etoiles, de 0 a 1. */
  fuite: number;
  /** Ou en est le vol des colibris (0 : pas encore la). */
  vol: number;
  colibris: Point[];
  cerf: "debout" | "regard" | "face";
  peints: Record<string, boolean>;
};

export function etatSud(t: number, aspect: number, nuit: number): EtatSud {
  const [d1, d2, d3] = DEBUTS_SUD;
  const chapitre = t < d1 ? 0 : t < d2 ? 1 : t < d3 ? 2 : 3;
  const portrait = aspect < SEUIL_PORTRAIT;
  const p = ajuste(portrait ? melange(PROCHE_P, NUIT_P, nuit) : melange(PROCHE_L, NUIT_L, nuit), aspect);
  const route = rampe(t, 0.88, 0.95);
  const vers = douce(rampe(t, 0.86, 0.97));
  const vol = douce(rampe(t, 0.76, 0.87));
  return {
    chapitre,
    portrait,
    vb: [p.x + (portrait ? 0 : 140 * vers), p.y + (portrait ? 150 * vers : 0), p.w, p.h],
    route,
    soleil: bezier(LEVER, ARC, MIDI, douce(rampe(t, 0.28, 0.52))),
    fuite: rampe(t, 0.32, 0.52),
    vol,
    colibris: COLIBRIS.map((c) => bezier(c.depart, c.par, c.fleur, vol)),
    // Il veille ; au feu, il leve la tete ; quand les colibris viennent, il nous regarde.
    cerf: t < 0.52 ? "debout" : t < 0.76 ? "regard" : t < 0.9 ? "face" : "debout",
    // La couleur vient avec la lumiere : chaque element a son seuil pendant la montee du soleil.
    peints: {
      soleil: t >= 0.3,
      pierre: t >= 0.36,
      nopal: t >= 0.4,
      maguey: t >= 0.43,
      cerf: t >= 0.46,
      herbe: t >= 0.48,
      "a-ouest": route > 0.55,
      "a-ouest-h": route > 0.55,
    },
  };
}
