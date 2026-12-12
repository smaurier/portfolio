import { ajuste, douce, melange, rampe, SEUIL_PORTRAIT, teinteEntre, type Cadre, type VueBox } from "./moteur";

/**
 * LE RECIT DE LA PLANCHE DU NORD (12/12/2026, K4), pur. Porte depuis la
 * planche d'essai (amatl-essai/outils/nord1.cjs) ; le dessin et ses
 * sources : docs/da/amatl-cahier-dessin.md, section 11. L'arrivee de nuit,
 * le cerf sur la pierre et son reflet dans une eau calme ; le vent
 * d'obsidienne efface la peinture au-dessus de l'eau, element apres element,
 * mais l'eau en garde le reflet entier ; a la riviere, trois chiens : le
 * blanc et le noir detournent la tete, le jaune vient pres du cerf et reste ;
 * la route ramene au foyer du Centre.
 */

/** I l'arrivee, II le vent d'obsidienne, III la riviere, IV ce qui ne s'efface pas. */
export const DEBUTS_NORD = [0.27, 0.6, 0.8, 1] as const;

const PROCHE_L: Cadre = { x: 150, y: 228, w: 760, h: 735 };
const PROCHE_P: Cadre = { x: 118, y: 228, w: 800, h: 740 };
const NUIT_L: Cadre = { x: 60, y: 150, w: 900, h: 830 };
const NUIT_P: Cadre = { x: 110, y: 170, w: 800, h: 800 };

/** La gomme du vent : quand chaque element s'efface, au-dessus de l'eau (le cerf, jamais). */
export const GOMMES: Readonly<Record<string, readonly [number, number]>> = {
  horizon: [0.32, 0.4],
  herbe: [0.36, 0.43],
  mais1: [0.4, 0.49],
  pierre: [0.47, 0.57],
};

const TEINTES = [[0, [107, 63, 168], 0.14], [0.27, [107, 63, 168], 0.22], [0.6, [72, 52, 140], 0.28], [0.9, [44, 38, 92], 0.32]] as const;
/** La lueur violette de l'arrivee, qui s'approfondit (Izmictlan : la chaleur s'en va). */
export const teinteNord = (t: number) => teinteEntre(TEINTES, t);

/** Les chiens : le blanc et le noir d'abord, puis le jaune ; au IV, le jaune seul, pres du cerf. */
export type Chiens = "" | "deux" | "rive" | "reste";

export type EtatNord = {
  chapitre: number;
  portrait: boolean;
  vb: VueBox;
  /** La route du retour, de 0 a 1 ; elle s'ouvre vers la gauche, d'ou l'on vient. */
  route: number;
  /** Les lames du vent : visibles pendant le II. */
  lames: number;
  /** L'avancee de la gomme sur chaque element, de 0 a 1. */
  gommes: Record<string, number>;
  chiens: Chiens;
  cerf: "debout" | "regard" | "face" | "couche";
  peints: Record<string, boolean>;
};

export function etatNord(t: number, aspect: number, nuit: number): EtatNord {
  const [d1, d2, d3] = DEBUTS_NORD;
  const chapitre = t < d1 ? 0 : t < d2 ? 1 : t < d3 ? 2 : 3;
  const portrait = aspect < SEUIL_PORTRAIT;
  const p = ajuste(portrait ? melange(PROCHE_P, NUIT_P, nuit) : melange(PROCHE_L, NUIT_L, nuit), aspect);
  const route = rampe(t, 0.9, 0.96);
  const vers = douce(rampe(t, 0.88, 0.98));
  return {
    chapitre,
    portrait,
    vb: [p.x - (portrait ? 96 : 140) * vers, p.y, p.w, p.h],
    route,
    lames: Math.min(rampe(t, 0.28, 0.32), 1 - rampe(t, 0.58, 0.62)),
    gommes: Object.fromEntries(Object.entries(GOMMES).map(([id, [a, b]]) => [id, rampe(t, a, b)])),
    chiens: t < 0.62 ? "" : t < 0.68 ? "deux" : t < 0.82 ? "rive" : "reste",
    // Il arrive ; il leve la tete dans le vent ; il regarde les chiens ; il nous regarde, puis se couche.
    cerf: t < 0.27 ? "debout" : t < 0.58 ? "regard" : t < 0.8 ? "debout" : t < 0.88 ? "face" : "couche",
    peints: {
      pierre: true,
      mais1: true,
      herbe: true,
      cerf: true,
      "chien-blanc": t >= 0.62 && t < 0.82,
      "chien-noir": t >= 0.62 && t < 0.82,
      "chien-jaune": t >= 0.68 && t < 0.82,
      "chien-jaune2": t >= 0.82,
      feu: route > 0.6,
    },
  };
}
