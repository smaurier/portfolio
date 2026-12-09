import { DOT_FLIGHT_ORDER, type FlyingDirection, type ScreenPoint } from "./foyer";
import type { Phase } from "./partition-texte";

/**
 * LE DEPLIAGE DE LA BOUSSOLE (09/12, E1 tranche 3, choix de Sylvain : « c'est
 * la boussole qui se deplie »).
 *
 * Le geste inverse du voile (lib/foyer) : a l'arrivee, les quatre points du
 * quinconce rejoignent la boussole, la carte du cosmos devient l'instrument.
 * A la fin de l'accueil, l'instrument redevient la carte : ses quatre points
 * en sortent, passent pres du cerf, qui tient le centre (Tlalxicco, le
 * nombril), et se posent a leur place de la rose. Ils partent dans la course
 * du soleil, l'ordre meme de leur arrivee dans le voile : l'Est se leve en
 * haut, le Sud a midi a droite, l'Ouest au couchant en bas, le Nord la nuit a
 * gauche. A l'ecran, le tour se fait dans le sens des aiguilles d'une
 * montre, comme le soleil vu du Mexique, face a l'Est.
 *
 * Une seule variable d'etat, d : 0 replie, 1 deplie. Elle avance avec le
 * temps vers sa cible ; le repli est le depliage rembobine, plus vite (on
 * s'en va, on ne regarde plus). Un repli au milieu d'un depliage repart
 * d'ou en sont les points : rien ne saute.
 */

export const ORDRE_DU_SOLEIL: readonly FlyingDirection[] = DOT_FLIGHT_ORDER;

/** Secondes. A regler a l'oeil, sur la video. */
export const DEPLIAGE_TEMPO = {
  /** Le vol d'un point, de la boussole a sa place. */
  vol: 0.9,
  /** L'ecart entre deux departs : assez pour lire la course du soleil. */
  decalage: 0.14,
  /** Le nom se leve une fois son point pose. */
  nom: 0.35,
  /** Le repli entier, rembobine. */
  repli: 0.7,
  /** 0 : la ligne droite ; 1 : le chemin passe sur le cerf. */
  courbure: 0.7,
} as const;

export const DUREE_DEPLIAGE =
  (ORDRE_DU_SOLEIL.length - 1) * DEPLIAGE_TEMPO.decalage + DEPLIAGE_TEMPO.vol + DEPLIAGE_TEMPO.nom;

/** Un pas d'horloge ne vaut jamais plus que ca : un onglet revenu de
 *  l'arriere-plan ne doit pas sauter le geste. */
const PAS_MAX = 0.1;

function clamp01(t: number): number {
  if (Number.isNaN(t)) return 0;
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

/** Lent-rapide-lent, la cloche du voile et du passage cardinal. */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** d avance vers sa cible de dt secondes. */
export function avancer(d: number, cible: 0 | 1, dt: number): number {
  const pas = Math.min(Math.max(dt, 0), PAS_MAX);
  if (cible > d) return Math.min(1, d + pas / DUREE_DEPLIAGE);
  if (cible < d) return Math.max(0, d - pas / DEPLIAGE_TEMPO.repli);
  return d;
}

function tempsDuPoint(d: number, direction: FlyingDirection): number {
  return d * DUREE_DEPLIAGE - ORDRE_DU_SOLEIL.indexOf(direction) * DEPLIAGE_TEMPO.decalage;
}

/** Ou en est le vol d'un point : 0 dans la boussole, 1 pose dans la rose. */
export function volDuPoint(d: number, direction: FlyingDirection): number {
  if (d >= 1) return 1;
  return clamp01(tempsDuPoint(d, direction) / DEPLIAGE_TEMPO.vol);
}

/** L'opacite du nom d'un chemin : il ne se leve qu'une fois son point pose. */
export function nomLeve(d: number, direction: FlyingDirection): number {
  if (d >= 1) return 1;
  return clamp01((tempsDuPoint(d, direction) - DEPLIAGE_TEMPO.vol) / DEPLIAGE_TEMPO.nom);
}

/**
 * La position d'un point a l'instant t de son vol (0..1) : une courbe qui
 * part de la boussole, s'infleche vers le cerf, et finit a sa place. Bezier
 * quadratique dont le point de controle est tire vers le cerf ; avec la
 * courbure 1, le chemin passe exactement sur lui a mi-course.
 */
export function pointEnVol(
  depart: ScreenPoint,
  centre: ScreenPoint,
  arrivee: ScreenPoint,
  t: number,
  courbure: number = DEPLIAGE_TEMPO.courbure,
): ScreenPoint {
  const e = easeInOutCubic(clamp01(t));
  const milieu = { x: (depart.x + arrivee.x) / 2, y: (depart.y + arrivee.y) / 2 };
  const controle = {
    x: milieu.x + 2 * courbure * (centre.x - milieu.x),
    y: milieu.y + 2 * courbure * (centre.y - milieu.y),
  };
  const a = (1 - e) * (1 - e);
  const b = 2 * (1 - e) * e;
  const c = e * e;
  return {
    x: a * depart.x + b * controle.x + c * arrivee.x,
    y: a * depart.y + b * controle.y + c * arrivee.y,
  };
}

/** La rose se deplie une fois pleinement la, et se replie des qu'on la
 *  quitte : le repli commence pendant que la rose s'efface, on le voit. */
export function cibleDepliage(phase: Phase): 0 | 1 {
  return phase === "tenue" ? 1 : 0;
}
