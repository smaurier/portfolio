import { describe, expect, it } from "vitest";
import { caseDuGrain, frangeEnCases } from "./frange-revelation";

/**
 * LE GRAIN DE LA FRANGE (13/12, N7). Le rayon du halo vit en points CSS
 * (400, converti par la densite de l'ecran) ; la case du bruit restait a
 * 46 pixels de rendu. Sur un Pixel 7 (rendu a 1,5), la frange traversait
 * pres de trois cases et son bord suivait la grille du bruit : les taches
 * du sol en equerres que Sylvain voyait sur son telephone.
 */
const RAYON_CSS = 400;

describe("le grain de la frange", () => {
  it("garde la forme du reglage du 13/09 (bureau, densite 1) : 46 pixels pour un rayon de 400", () => {
    expect(caseDuGrain(RAYON_CSS)).toBeCloseTo(46, 5);
  });

  it("a toute densite, la frange traverse moins de deux cases du bruit", () => {
    for (const densite of [1, 1.5, 2, 2.625, 3]) {
      expect(frangeEnCases(RAYON_CSS * densite), `densite ${densite}`).toBeLessThan(2);
    }
  });

  it("la meme forme a toute densite : le grain grandit avec le halo", () => {
    const reference = frangeEnCases(RAYON_CSS);
    for (const densite of [1.5, 2.625]) expect(frangeEnCases(RAYON_CSS * densite)).toBeCloseTo(reference, 5);
  });
});
