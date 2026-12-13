/**
 * LE BOURDON DU COLIBRI (13/12, DA-1). Huitzilin, « celui qui bourdonne ».
 * Le brainstorm du 21/09 posait quatre leviers pour que le colibri du Sud
 * soit la chose vue en quittant Projets : proximite, isolement, geste
 * lisible, son. Le passage du 10/10 a livre les trois premiers ; « le son
 * attend » (spec du passage, option C : spatialise, qui monte quand un
 * oiseau est pres). Le son du site reste coupe par defaut.
 *
 * Pur : distance, vitesse et place a l'ecran en entree ; niveau, hauteur et
 * panoramique en sortie. Le module audio ne fait que les appliquer.
 */
export const BOURDON = {
  /** Hz : le battement d'ailes d'un petit colibri (40 a 80 battements par seconde). */
  battement: 62,
  /** Distance du stationnaire devant l'objectif (lib/passage-colibri, 1,3 u) : le bourdon y est plein. */
  proche: 1.3,
  /** Au-dela, silence : les colibris de la boite vivent a 8 u et plus de l'objectif. */
  loin: 6,
  /** Dans le volume general. A 0,06 (premier essai), il se perdait sous les autres sons du Sud,
   * meme dans sa bande (enregistrement du 13/12) ; un colibri a un pas de l'oreille doit s'entendre
   * nettement, le temps qu'il est la. Le lit de chaleur de midi est a 0,07, mais lui dure. */
  niveauMax: 0.18,
  /** Ecart de hauteur par unite de vitesse vers l'objectif (u/s) : l'effet Doppler, borne. */
  doppler: 0.012,
  ecartMax: 0.15,
} as const;

/** 1 au stationnaire, 0 au-dela de `loin`, decroissance douce (l'oreille entend en carre inverse). */
export function niveauBourdon(distance: number): number {
  if (!Number.isFinite(distance) || distance >= BOURDON.loin) return 0;
  if (distance <= BOURDON.proche) return 1;
  const t = (BOURDON.loin - distance) / (BOURDON.loin - BOURDON.proche);
  return t * t;
}

/** La hauteur : plus aigue quand l'oiseau vient, plus grave quand il file. `vitesse` > 0 = il s'approche. */
export function hauteurBourdon(vitesse: number): number {
  const ecart = Math.max(-BOURDON.ecartMax, Math.min(BOURDON.ecartMax, vitesse * BOURDON.doppler));
  return BOURDON.battement * (1 + ecart);
}

/** La panoramique depuis la place a l'ecran (-1 a gauche, 1 a droite), adoucie : un oiseau, pas un casque. */
export function panoramiqueBourdon(xEcran: number): number {
  if (!Number.isFinite(xEcran)) return 0;
  return Math.max(-1, Math.min(1, xEcran)) * 0.7;
}
