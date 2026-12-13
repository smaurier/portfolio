import { describe, expect, it } from "vitest";
import { etatOuest, teinteOuest } from "./ouest";

/**
 * LE RECIT DE L'OUEST, PORTE DE LA PLANCHE D'ESSAI (12/12). Les valeurs de
 * reference sont celles que rend le script d'origine (ouest1.cjs).
 */
describe("la planche de l'Ouest", () => {
  it("le cadrage, puis la camera suit la route du Nord (a droite, ou vers le bas en portrait)", () => {
    expect(etatOuest(0, 1.6, 0).vb.map((v) => +v.toFixed(1))).toEqual([-52, 70, 1104, 690]);
    expect(etatOuest(1, 1.6, 0).vb.map((v) => +v.toFixed(1))).toEqual([88, 70, 1104, 690]);
    expect(etatOuest(1, 0.5, 0).vb.map((v) => +v.toFixed(1))).toEqual([120, -190, 760, 1520]);
  });
  it("le soleil descend du zenith au couchant et entre dans la terre", () => {
    expect(etatOuest(0, 1.6, 0).soleil).toEqual([560, 200]);
    expect(etatOuest(0.5, 1.6, 0).soleil.map((v) => +v.toFixed(1))).toEqual([742.5, 242.1]);
    expect(etatOuest(0.8, 1.6, 0).soleil).toEqual([830, 446]);
  });
  it("le ciel passe de l'abricot au corail, puis au mauve et a la cendre", () => {
    expect(teinteOuest(0.55).couleur).toBe("rgb(230,141,112)");
    expect(teinteOuest(0.55).opacite).toBeCloseTo(0.4625);
    expect(teinteOuest(0.85).couleur).toBe("rgb(143,125,151)");
  });
  it("la planche commence peinte ; la couleur s'en va element apres element, les offrandes en dernier", () => {
    expect(etatOuest(0.1, 1.6, 0).peints).toMatchObject({ pierre: true, cerf: true, offrandes: false });
    expect(etatOuest(0.6, 1.6, 0).peints).toMatchObject({ pierre: true, cerf: true, offrandes: true });
    expect(etatOuest(0.66, 1.6, 0).peints).toMatchObject({ pierre: false, mais1: false, mais2: true, cerf: true, offrandes: true });
    expect(etatOuest(0.85, 1.6, 0).peints).toMatchObject({ cerf: false, offrandes: false, soleil: true });
  });
  it("les offrandes paraissent au crepuscule, l'etoile du soir apres le coucher ; le cerf se couche", () => {
    expect(etatOuest(0.5, 1.6, 0)).toMatchObject({ offrandes: 0, etoile: 0, cerf: "regard", soir: false });
    expect(etatOuest(0.7, 1.6, 0)).toMatchObject({ offrandes: 1, cerf: "face" });
    expect(etatOuest(0.9, 1.6, 0)).toMatchObject({ etoile: 1, cerf: "couche", soir: true });
  });
});
