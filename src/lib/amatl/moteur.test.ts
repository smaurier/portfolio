import { describe, expect, it } from "vitest";
import { ajuste, decalerVue, echelleCartouche, entreCles, placeCartouche, rampe } from "./moteur";

describe("le moteur des planches", () => {
  it("une rampe : 0 avant, 1 apres, lineaire entre", () => {
    expect(rampe(0.1, 0.2, 0.4)).toBe(0);
    expect(rampe(0.3, 0.2, 0.4)).toBeCloseTo(0.5);
    expect(rampe(0.9, 0.2, 0.4)).toBe(1);
  });
  it("le cadre s'elargit a l'ecran sans jamais couper le dessin, autour du meme centre", () => {
    const large = ajuste({ x: 0, y: 0, w: 100, h: 100 }, 2);
    expect(large).toEqual({ x: -50, y: 0, w: 200, h: 100 });
    const haut = ajuste({ x: 0, y: 0, w: 100, h: 100 }, 0.5);
    expect(haut).toEqual({ x: 0, y: -50, w: 100, h: 200 });
  });
  it("entre deux cles, en douceur ; avant et apres, la valeur tient", () => {
    const cles = [[0, 0], [0.5, 10], [1, 10]];
    expect(entreCles(cles, 0)).toEqual([0]);
    expect(entreCles(cles, 0.25)[0]).toBeCloseTo(5);
    expect(entreCles(cles, 0.75)).toEqual([10]);
  });
  it("un cartouche garde environ 30 px de haut a l'ecran, jamais sous 24", () => {
    expect(44 * echelleCartouche(1) * 1).toBeCloseTo(30);
    expect(44 * echelleCartouche(0.4) * 0.4).toBeGreaterThanOrEqual(24);
  });
  it("un cartouche qui sortirait de la vue y est ramene", () => {
    const t = placeCartouche([0, 0, 1000, 1000], 1, { cx: 990, cy: 500, w: 100 });
    expect(t).toBe("translate(944.0 500.0) scale(1.00) translate(-990 -500)");
  });

  it("au bureau, la vue glisse d'un sixieme : le sujet passe aux deux tiers, comme celui de la scene", () => {
    const vb = [100, 50, 600, 400] as const;
    const [x, y, w, h] = decalerVue(vb, 1440, 900);
    expect([y, w, h]).toEqual([50, 600, 400]);
    // Le milieu de la vue d'origine tombe aux deux tiers de la nouvelle.
    expect((400 - x) / w).toBeCloseTo(2 / 3, 5);
  });

  it("au telephone, la colonne est pleine largeur : la vue ne glisse pas", () => {
    expect(decalerVue([100, 50, 600, 400], 412, 915)).toEqual([100, 50, 600, 400]);
    expect(decalerVue([100, 50, 600, 400], 767, 600)).toEqual([100, 50, 600, 400]);
  });

  it("en portrait, la planche a sa composition en colonne et le chant se pose en bas : elle ne glisse pas", () => {
    expect(decalerVue([100, 50, 600, 800], 768, 1024)).toEqual([100, 50, 600, 800]);
    expect(decalerVue([100, 50, 600, 400], 1024, 768)).not.toEqual([100, 50, 600, 400]);
  });
});
