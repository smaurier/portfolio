import { describe, expect, it } from "vitest";
import { PAS_SCENE_LUM, pasDeLuminosite } from "./scene-lum";

/**
 * LA LUMINOSITE DE LA SCENE, ECRITE AUX PAS VISIBLES (13/12, B3). Ecrite sur
 * la racine du document, `--scene-lum` recalcule le style de toute la page a
 * chaque ecriture ; elle ne regle que l'opacite des panneaux (0,3 x lum). Au
 * pas de 0,01, cent ecritures par arc pour des ecarts invisibles ; au pas de
 * 0,05, vingt, pour 1,5 % d'opacite au plus.
 */
describe("la luminosite de la scene, aux pas visibles", () => {
  it("le pas est de 0,05", () => {
    expect(PAS_SCENE_LUM).toBe(0.05);
  });
  it("une valeur monte au pas suivant (jamais un panneau moins dense, le contraste d'abord), bornee a 0 et 1", () => {
    expect(pasDeLuminosite(0)).toBe(0);
    expect(pasDeLuminosite(0.02)).toBe(0.05);
    expect(pasDeLuminosite(0.05)).toBe(0.05);
    expect(pasDeLuminosite(0.51)).toBe(0.55);
    expect(pasDeLuminosite(0.999)).toBe(1);
    expect(pasDeLuminosite(1.2)).toBe(1);
    expect(pasDeLuminosite(-0.1)).toBe(0);
  });
  it("sur un arc de 0 a 1 par centiemes, vingt et un pas, donc vingt changements", () => {
    const pas = new Set([...Array(101)].map((_, k) => pasDeLuminosite(k / 100)));
    expect(pas.size).toBe(21);
  });
});
