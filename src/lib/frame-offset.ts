import type { PerspectiveCamera } from "three";
import type { DirectionKey } from "@/lib/direction";

/**
 * LE CADRE DECALE (10/09, arbitrage de Sylvain sur le rapport contenu /
 * scene : « la 1, colonne a gauche, sujet a droite »).
 *
 * Mesure du 09/09 : au Nord et au Sud, la colonne de texte, centree, tient
 * 50 % du cadre jusqu'a la fin, et ce qu'elle couvre est le sujet, puisque
 * la camera vise l'origine du monde. Reduire la colonne n'aurait rien
 * compose : le sujet serait reste derriere elle.
 *
 * Ce qu'on fait : on ne touche ni a la trajectoire, ni a la visee, ni a
 * rien de ce qui est regle autour de l'origine (le passage de Xolotl, la
 * frappe, la descente). On decale la PROJECTION : `filmOffset`, sur la
 * camera, glisse le cadre horizontalement, et l'origine tombe aux deux
 * tiers de l'ecran au lieu du milieu. Le texte prend le tiers libre.
 *
 * Nul au Centre, qui n'a pas de colonne : le Centre reste centre. Nul sur
 * mobile, ou la colonne est pleine largeur. Fondu par direction comme les
 * autres rigs.
 *
 * La formule vient de PerspectiveCamera.updateProjectionMatrix (three
 * r185) : `left += near * filmOffset / getFilmWidth()`. Le bord gauche du
 * tronc avance de cette quantite, donc un point du monde recule d autant
 * dans le cadre. On l'inverse pour que le sujet aille a DROITE. L'oracle
 * (frame-offset.test) ne verifie pas la formule, il projette l'origine et
 * exige qu'elle tombe en x = 1/3 du cadre normalise.
 */

/** Du milieu (1/2) aux deux tiers (2/3) : un sixieme de la largeur. */
export const FRAME_SHIFT = 1 / 6;

/**
 * Le `filmOffset` qui deplace le centre du cadre de `fraction` de sa
 * largeur vers la gauche, donc le sujet vers la droite.
 */
export function filmOffsetFor(fraction: number, camera: PerspectiveCamera): number {
  if (fraction === 0) return 0;
  const tan = Math.tan((camera.fov * Math.PI) / 360) / (camera.zoom || 1);
  return -2 * fraction * camera.getFilmWidth() * tan * camera.aspect;
}

/** Qui a droit au decalage : les quatre directions au bureau. */
export function frameShiftFor(direction: DirectionKey, isMobile: boolean): number {
  if (isMobile || direction === "jade") return 0;
  return FRAME_SHIFT;
}

/**
 * LE SUJET MONTE QUAND LE TEXTE VIENT D'EN BAS (17/12, Sylvain : « sur
 * mobile, le texte vient par-dessus l'image et la mange »).
 *
 * Le pendant telephone du cadre decale. Au bureau, la colonne tient le
 * tiers gauche et le sujet glisse a droite. Au telephone, la colonne est
 * pleine largeur et les cartes ENTRENT PAR LE BAS : le sujet monte, pour
 * rester vu pendant qu'une carte arrive et dans chaque silence entre deux
 * cartes. Releve du meme jour (Pixel 7) : la tete du cerf tombait entre 43
 * et 60 % de la hauteur, la ou la carte suivante arrivait.
 *
 * Meme principe qu'au bureau : on ne touche ni a la trajectoire ni a la
 * visee, on decale la PROJECTION. `filmOffset` ne glisse qu'a l'horizontale ;
 * a la verticale, c'est la fenetre de vue de la camera (`camera.view`, lue
 * par `updateProjectionMatrix` : `top -= offsetY * height / fullHeight`).
 * On pose cette fenetre a la main, en fractions (largeur et hauteur pleines
 * a 1) : `setViewOffset` imposerait son propre format a la camera, que r3f
 * repose a chaque redimensionnement.
 */

/** Un huitieme de la hauteur : du milieu a 37,5 % du haut. */
export const FRAME_RISE = 1 / 8;

/**
 * Qui a droit a la montee : les cinq pages, au telephone. Le Centre en etait
 * exclu (le cerf au centre, 10/10) jusqu'au 29/12 (#278) : la carte du hero,
 * ancree en bas, le recouvrait au premier cadre. Son texte vient d'en bas
 * comme celui des autres pages : le cerf monte comme ailleurs, et le passage
 * vers ou depuis le Centre n'a plus de montee a fondre.
 */
export function frameRiseFor(isMobile: boolean, portraitTablette = false): number {
  return isMobile || portraitTablette ? FRAME_RISE : 0;
}

/**
 * EN PORTRAIT SUR TABLETTE (31/12/2026, #281). De 768 a 1024 px de large, la
 * mise en page est celle du bureau, mais en portrait la colonne tient presque
 * tout l'ecran et le chant des pages se pose en bas, comme au telephone : le
 * texte vient d'en bas, le sujet monte aussi.
 */
export const estPortraitTablette = (largeur: number, hauteur: number): boolean => largeur >= 768 && largeur <= 1024 && hauteur > largeur;

/**
 * Pose la montee (une fraction de la hauteur du cadre) sur la camera. Rend
 * `true` si quelque chose a change : la projection est alors a recalculer.
 */
export function poserMontee(camera: PerspectiveCamera, fraction: number): boolean {
  const actuelle = camera.view?.enabled ? camera.view.offsetY : 0;
  if (Math.abs(actuelle - fraction) < 1e-4) return false;
  if (fraction === 0) {
    if (camera.view) camera.view.enabled = false;
    return true;
  }
  camera.view = { enabled: true, fullWidth: 1, fullHeight: 1, offsetX: 0, offsetY: fraction, width: 1, height: 1 };
  return true;
}
