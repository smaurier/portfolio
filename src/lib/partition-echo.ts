/**
 * LA PARTITION DES PAGES ECHO (10/12, DA-5, spec du 10/10,
 * `docs/superpowers/specs/2026-10-10-partition-texte-design.md`).
 *
 * Mesure du 10/12 : sur les pages echo, la colonne de contenu commence juste
 * sous le premier ecran ; elle « entre dans le cadre » au premier cran, et
 * la spec prise a la lettre effacerait la ligne de seuil a 0. Ce qui compte,
 * c'est qu'elle soit partie quand le contenu MONTE JUSQU'A ELLE : sur
 * Services ca tombe vers 0,37 (elle est deja partie a 0,3), sur Projets vers
 * 0,1 (les cartes passaient dessous, ligne pleine).
 *
 * Pur : des longueurs lues une fois au montage, des fenetres en sortie.
 */
import type { Fenetre } from "./partition-texte";
import { SEUIL_TETE } from "./seuil-tete";

/** L'ecart minimal entre deux blocs de la partition (la regle du 10/10). */
const ECART_MIN = 0.02;
/** La duree de l'effacement, comme avant (0,18 -> 0,3). */
const FONDU = SEUIL_TETE.goneAt - SEUIL_TETE.holdUntil;
/** Jamais partie avant d'avoir ete lue : la ligne tient au moins le premier cran. */
const LECTURE_MIN = 0.04;

/**
 * La fenetre de la ligne de seuil d'une page echo. `contactPx` : le
 * defilement auquel le haut du contenu atteint le bas de la ligne ;
 * `arcPx` : la longueur de l'arc.
 */
export function seuilTeteEcho(contactPx: number, arcPx: number): { holdUntil: number; goneAt: number } {
  if (!(arcPx > 0) || !Number.isFinite(contactPx)) return { ...SEUIL_TETE };
  const goneAt = Math.min(SEUIL_TETE.goneAt, Math.max(LECTURE_MIN, contactPx / arcPx - ECART_MIN));
  if (goneAt === SEUIL_TETE.goneAt) return { ...SEUIL_TETE };
  return { holdUntil: Math.max(0, goneAt - FONDU), goneAt };
}

/** La fenetre d'un bloc dans le flux : de son entree par le bas du cadre a sa sortie par le haut. */
export function fenetreEnFlux(hautPx: number, basPx: number, vh: number, arcPx: number): Fenetre {
  const borne = (x: number) => Math.min(1, Math.max(0, x));
  const debut = borne((hautPx - vh) / arcPx);
  const fin = Math.max(debut + 0.01, borne(basPx / arcPx));
  return { debut, fin: Math.min(1, fin) };
}
