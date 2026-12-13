import { TRAVERSEE_ALPHA } from "./arc-fondu";

/**
 * LA RAMPE DES FONDUS (12/12). Au passage d'une direction a l'autre, une
 * vingtaine de fondus partent a la bascule de route : la brume (teinte et
 * portee), le rig, l'arc, l'etalonnage, le givre, la camera, et ce que
 * chaque direction porte. Tous en pas exponentiel, a TRAVERSEE_ALPHA par
 * image : le plus grand mouvement d'un pas exponentiel est sa PREMIERE
 * image (6 % de chaque ecart), et ils la font tous ensemble. Mesure sur
 * nahual.fr, Nord vers Est : +7,1 de luminance a la bascule, puis +3,9,
 * +3,8, +3,0, +2,5 (passage-continu : 0,12 a 0,13 de l'ecart en une image).
 *
 * Le pas monte de 0 a TRAVERSEE_ALPHA en RAMPE_MS apres la bascule, en
 * douceur (derivee nulle aux deux bouts) : le mouvement demarre au lieu de
 * sauter, puis la traversee suit sa cadence de toujours.
 */
export const RAMPE_MS = 260;

/** 0 a la bascule, 1 au-dela de RAMPE_MS ; hors passage (aucune bascule vue), 1. */
export function rampeTraversee(msDepuisBascule: number): number {
  if (!Number.isFinite(msDepuisBascule)) return 1;
  const t = Math.min(1, Math.max(0, msDepuisBascule / RAMPE_MS));
  return t * t * (3 - 2 * t);
}

/** Le pas d'une traversee, msDepuisBascule apres la bascule de route. */
export function alphaTraverseeA(msDepuisBascule: number): number {
  return TRAVERSEE_ALPHA * rampeTraversee(msDepuisBascule);
}
