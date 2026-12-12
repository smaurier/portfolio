import { ajuste, douce, lerp, melange, rampe, SEUIL_PORTRAIT, type Cadre, type VueBox } from "./moteur";

/**
 * LE RECIT DE LA PLANCHE DE L'EST (12/12/2026, K4), pur. Porte depuis la
 * planche d'essai (amatl-essai/outils/est1.cjs) ; le dessin et ses sources :
 * docs/da/amatl-cahier-dessin.md, section 8. Le gel d'Itztlacoliuhqui tient
 * le monde ; Citlalpol parait et s'eteint quatre fois ; le soleil rouge monte ;
 * ses dards volent, celui du soleil rompt la glace (jamais sur le cerf) ; la
 * couleur revient ; la route du Sud s'ouvre.
 */

/** I le gel, II l'aube, III l'eclat, IV la lumiere. */
export const DEBUTS_EST = [0.42, 0.55, 0.75, 1] as const;

const PROCHE_L: Cadre = { x: 150, y: 140, w: 700, h: 620 };
const PROCHE_P: Cadre = { x: 200, y: 150, w: 600, h: 600 };
const NUIT_L: Cadre = { x: 60, y: 20, w: 880, h: 740 };
const NUIT_P: Cadre = { x: 160, y: 40, w: 680, h: 710 };

/** La hauteur du soleil dessine (300 de large) : il monte de derriere l'horizon. */
export const SOLEIL_H = 172.4;
const HORIZON = 336;
const VENUS = [262, 236] as const;
/** Le point d'impact du dard du soleil : dans la glace, a droite des bois. */
export const IMPACT = [700, 368] as const;

export type Gel = "rien" | "pris" | "volee" | "eclate";

/**
 * Le gel suit le defilement : il eclate une fois passe 0,5 (par une volee de
 * dards, qui prend son temps), il se reforme si l'on remonte sous 0,4. En
 * mouvement reduit, pas de volee : pris ou eclate, directement.
 */
export function prochainGel(gel: Gel, t: number, reduit: boolean): Gel {
  if (reduit) return t >= 0.5 ? "eclate" : "pris";
  if (gel === "pris" && t >= 0.5) return "volee";
  if ((gel === "eclate" || gel === "volee") && t < 0.4) return "pris";
  return gel;
}

type Dard = { de: readonly [number, number]; par: readonly [number, number]; a: readonly [number, number]; t0: number; duree: number; soleil?: boolean };
/** Les trois dards de l'aube manquent le soleil et s'eteignent ; le quatrieme, celui du soleil, touche la glace. */
const DARDS: readonly Dard[] = [
  { de: VENUS, par: [380, 150], a: [530, 200], t0: 0, duree: 760 },
  { de: VENUS, par: [400, 120], a: [575, 168], t0: 140, duree: 780 },
  { de: VENUS, par: [420, 175], a: [520, 236], t0: 280, duree: 740 },
  { de: [600, HORIZON - 70], par: [655, 292], a: IMPACT, t0: 1000, duree: 420, soleil: true },
];
export const NOMBRE_DARDS = DARDS.length;
/** La volee dure ce temps ; apres, la glace eclate. */
export const DUREE_VOLEE = 1420;

const bezier = (p: readonly number[], q: readonly number[], r: readonly number[], u: number): [number, number] => [
  (1 - u) * (1 - u) * p[0] + 2 * (1 - u) * u * q[0] + u * u * r[0],
  (1 - u) * (1 - u) * p[1] + 2 * (1 - u) * u * q[1] + u * u * r[1],
];

/** Ou est le dard k, `ms` apres le debut de la volee ; null s'il n'est pas en vol. */
export function dardEnVol(k: number, ms: number): { x: number; y: number; angle: number; opacite: number } | null {
  const d = DARDS[k];
  const u = (ms - d.t0) / d.duree;
  if (u <= 0 || u >= 1) return null;
  const [x, y] = bezier(d.de, d.par, d.a, u);
  const q = bezier(d.de, d.par, d.a, Math.min(1, u + 0.02));
  return { x, y, angle: (Math.atan2(q[1] - y, q[0] - x) * 180) / Math.PI, opacite: d.soleil ? 1 : u < 0.75 ? 1 : (1 - u) * 4 };
}

/** Le ciel du jour : le bleu du gel, puis le rouge de l'aube, puis l'or. */
const TEINTES = [[0, [176, 205, 214], 0.5], [0.42, [176, 205, 214], 0.5], [0.5, [214, 106, 74], 0.42], [0.62, [242, 193, 78], 0.42]] as const;
export function teinteEst(t: number): { couleur: string; opacite: number } {
  let k = 0;
  while (k < TEINTES.length - 2 && t > TEINTES[k + 1][0]) k++;
  const [t0, c0, o0] = TEINTES[k];
  const [t1, c1, o1] = TEINTES[k + 1];
  const u = rampe(t, t0, t1);
  return { couleur: `rgb(${c0.map((v, i) => Math.round(lerp(v, c1[i], u))).join(",")})`, opacite: lerp(o0, o1, u) };
}

export type EtatEst = {
  chapitre: number;
  portrait: boolean;
  vb: VueBox;
  /** La route du Sud, de 0 a 1. */
  route: number;
  /** De combien le soleil est encore sous l'horizon, en unites de la planche. */
  soleilBas: number;
  /** Citlalpol : paru (sa premiere sortie, ou il s'eteint quatre fois) et son eclat. */
  venusParu: boolean;
  venus: number;
  cerf: "debout" | "regard" | "face";
  /** Ce qui porte sa couleur. */
  peints: Record<string, boolean>;
};

/** L'etat de la planche ; `chaud` : la glace a eclate. */
export function etatEst(t: number, aspect: number, nuit: number, chaud: boolean): EtatEst {
  const [d1, d2, d3] = DEBUTS_EST;
  const chapitre = t < d1 ? 0 : t < d2 ? 1 : t < d3 ? 2 : 3;
  const portrait = aspect < SEUIL_PORTRAIT;
  const p = ajuste(portrait ? melange(PROCHE_P, NUIT_P, nuit) : melange(PROCHE_L, NUIT_L, nuit), aspect);
  // A la fin, la camera suit la route du Sud : a droite sur ecran large, vers le bas en portrait.
  const route = rampe(t, 0.85, 0.93);
  const vers = douce(rampe(t, 0.83, 0.95));
  const vb: VueBox = [p.x + (portrait ? 0 : 140 * vers), p.y + (portrait ? 150 * vers : 0), p.w, p.h];
  const monte = douce(rampe(t, 0.42, 0.62));
  return {
    chapitre,
    portrait,
    vb,
    route,
    soleilBas: (1 - monte) * (SOLEIL_H + 6),
    venusParu: t >= 0.15,
    venus: t < 0.15 ? 0 : lerp(1, 0.35, rampe(t, 0.5, 0.65)),
    // Immobile dans le gel ; libre, il releve la tete, puis nous regarde ; a la fin, il respire.
    cerf: !chaud ? "debout" : t < 0.75 ? "regard" : t < 0.86 ? "face" : "debout",
    peints: {
      soleil: t >= 0.42,
      cerf: chaud,
      pierre: chaud,
      herbe: chaud,
      mais1: chaud,
      mais2: chaud,
      rayon: chaud && t >= 0.58,
      or: chaud && t >= 0.62,
      "a-sud": route > 0.55,
      "a-sud-h": route > 0.55,
    },
  };
}

/** Ce que le regel ne retire pas : le soleil et l'arbre du Sud gardent leur couleur. */
export const PEINTS_EN_GEL = ["soleil", "a-sud", "a-sud-h"];
