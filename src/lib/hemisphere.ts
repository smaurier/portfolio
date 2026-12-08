import { Color } from "three";

/**
 * LA LUMIERE D'HEMISPHERE A LA PLACE DE L'AMBIANTE PLATE (08/12/2026, L2).
 *
 * Avant : une `AmbientLight`, la meme lumiere de tous les cotes. Le cerf et
 * le decor n'avaient que la directionnelle pour leur volume, et la nuit,
 * quand elle est basse, ils sortaient en aplats.
 *
 * Une lumiere d'hemisphere a la meme energie, mais elle vient du ciel par
 * le haut et de la terre par le bas : le dos et le poitrail se detachent,
 * le ventre s'assombrit. Elle coute une boucle de lumiere de plus dans les
 * shaders eclaires, rien d'autre : elle tient sur toutes les machines, la
 * ou cinq cartes d'environnement cuites (la piste d'origine de L2) auraient
 * ajoute une lecture de texture par pixel, pour un gain a peine visible a
 * l'essai du Nord (08/12).
 *
 * La base reste la couleur ambiante calculee par reveal-lighting : elle
 * porte deja la teinte de la direction et le papier de la face jour.
 * L'hemisphere la partage seulement entre le haut et le bas, au contraste
 * choisi par Sylvain sur planche (0,6, le cerf du Centre en fin d'arc).
 */
export const HEMISPHERE = {
  contraste: 0.6,
  nuit: { ciel: "#b8c8ff", terre: "#e0b070" },
  jour: { ciel: "#fff4e0", terre: "#c8a878" },
} as const;

/** Une teinte ramenee a une luminance de 1 : elle colore sans changer l'energie. */
function teinte(hex: string): Color {
  const c = new Color(hex);
  return c.multiplyScalar(1 / (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b));
}

const NUIT_CIEL = teinte(HEMISPHERE.nuit.ciel);
const NUIT_TERRE = teinte(HEMISPHERE.nuit.terre);
const JOUR_CIEL = teinte(HEMISPHERE.jour.ciel);
const JOUR_TERRE = teinte(HEMISPHERE.jour.terre);

/**
 * Le ciel et le sol de l'hemisphere, depuis la couleur ambiante `base` et la
 * part de reflet `k` (0 la nuit, 1 la face claire). Ecrit dans `ciel` et
 * `terre`, sans rien allouer : appelee a chaque image.
 */
export function poserHemisphere(base: Color, k: number, ciel: Color, terre: Color): void {
  const t = Math.min(1, Math.max(0, k));
  ciel.copy(NUIT_CIEL).lerp(JOUR_CIEL, t).multiply(base).multiplyScalar(1 + HEMISPHERE.contraste);
  terre.copy(NUIT_TERRE).lerp(JOUR_TERRE, t).multiply(base).multiplyScalar(1 - HEMISPHERE.contraste);
}
