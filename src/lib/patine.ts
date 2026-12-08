/**
 * LA PATINE, PREMIERE PIERRE : LE LAVIS FLORENTIN DE LA FACE JOUR
 * (08/12/2026, R1a du backlog).
 *
 * Decide avec Sylvain le 08/12 : la face jour de la scene prend la maniere
 * du Codex de Florence (Sahagun, 1575-1577), ou les peintres nahuas ont
 * pose un trait d'encre, puis des lavis transparents sur le papier, qui
 * garde son grain ; le pigment s'accumule au bord de chaque lavis. La
 * couche amatl (2D) prend, elle, les aplats prehispaniques : deux moments
 * de la meme tradition, un par couche. A verifier, pour la technique :
 * Magaloni Kerpel, *The Colors of the New World* (Getty, 2014).
 *
 * Jamais un flou : le lavis se lit au trait, au grain et a l'aplat.
 *
 * La passe de patine (patine-effect) naît avec ce lavis ; elle absorbera
 * ensuite le grain de nuit, la halation et la vignette (R1b). La nuit, elle
 * laisse l'image intacte : c'est celle que Sylvain a validee.
 */
export const LAVIS = {
  // Dosage « discret », choisi par Sylvain sur planche le 08/12 (contre
  // « marque » et « fort ») : le plus proche du Codex, le papier domine.
  /** Le trait d'encre, sur les contours nets. */
  encre: 0.35,
  /** Les valeurs posees en couches de lavis transparentes. */
  aplat: 0.35,
  /** Le grain du papier, plus marque la ou il y a du pigment. */
  grain: 0.5,
  /** Le pigment accumule au bord des lavis. */
  bords: 0.4,
  /** L'encre brun-noir des contours du Codex. */
  encreCouleur: "#2a2018",
} as const;

/** La force du lavis selon la part de reflet `k` (0 la nuit, 1 la face claire). */
export function forceLavis(k: number): number {
  const t = Math.min(1, Math.max(0, k));
  return t * t * (3 - 2 * t);
}

/**
 * LA PASSE LEGERE DU MOBILE (08/12/2026, R1c) : le lavis la ou la chaine
 * d'effets n'existe pas (telephone), jamais en eco, en face jour seulement ;
 * la nuit, le rendu reste direct. Voir lavis-leger.tsx.
 */
export function lavisLeger(profil: { postFx: boolean }, eco: boolean, k: number): boolean {
  return !profil.postFx && !eco && forceLavis(k) > 0.001;
}
