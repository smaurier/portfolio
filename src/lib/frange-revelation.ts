/**
 * LE GRAIN DE LA FRANGE (13/12, N7). Le bord de la couleur revelee n'est
 * pas un cercle : sa distance au doigt ou a la souris est perturbee par un
 * bruit (« le bord qui a bu », 13/09, cursor-reveal). L'amplitude de cette
 * frange est une part du rayon ; la case du bruit doit l'etre aussi.
 */
export const FRANGE = {
  /** L'amplitude de la frange, en part du rayon (uRevealWobble). */
  amplitude: 0.22,
  /**
   * La case du bruit, en part du rayon : 46 pixels pour 400 au reglage du
   * 13/09, fait sur un bureau en densite 1. Elle etait fixe, en pixels de
   * rendu, quand le rayon suivait la densite : sur un Pixel 7 (rendu a 1,5),
   * la frange traversait pres de trois cases, et son bord suivait la grille
   * du bruit (les taches du sol en equerres).
   */
  case: 46 / 400,
};

/** La case du bruit de la frange, en pixels de rendu, pour un rayon donne. */
export function caseDuGrain(rayonPx: number): number {
  return rayonPx * FRANGE.case;
}

/** Combien de cases du bruit la frange traverse : au-dela de deux, le bord suit la grille du bruit. */
export function frangeEnCases(rayonPx: number, amplitude = FRANGE.amplitude): number {
  return (rayonPx * amplitude) / caseDuGrain(rayonPx);
}
