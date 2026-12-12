import { describe, expect, it } from "vitest";
import { etatNord, teinteNord } from "./nord";

/**
 * LE RECIT DU NORD, PORTE DE LA PLANCHE D'ESSAI (12/12). Les valeurs de
 * reference sont celles que rend le script d'origine (nord1.cjs).
 */
describe("la planche du Nord", () => {
  it("le cadrage, puis la camera suit la route du retour, vers la gauche", () => {
    expect(etatNord(0, 1.6, 0).vb.map((v) => +v.toFixed(1))).toEqual([-58, 228, 1176, 735]);
    expect(etatNord(1, 1.6, 0).vb.map((v) => +v.toFixed(1))).toEqual([-198, 228, 1176, 735]);
    expect(etatNord(1, 0.5, 0).vb.map((v) => +v.toFixed(1))).toEqual([22, -202, 800, 1600]);
  });
  it("la lueur violette s'approfondit", () => {
    expect(teinteNord(0.45).couleur).toBe("rgb(88,57,153)");
    expect(teinteNord(0.45).opacite).toBeCloseTo(0.2527);
  });
  it("les lames passent pendant le II", () => {
    expect(etatNord(0.2, 1.6, 0).lames).toBe(0);
    expect(etatNord(0.45, 1.6, 0).lames).toBe(1);
    expect(etatNord(0.7, 1.6, 0).lames).toBe(0);
  });
  it("la gomme efface element apres element : l'horizon, l'herbe, le mais, puis la couleur de la pierre", () => {
    const g = etatNord(0.42, 1.6, 0).gommes;
    expect(g.horizon).toBe(1);
    expect(g.herbe).toBeCloseTo(6 / 7);
    expect(g.mais1).toBeCloseTo(2 / 9);
    expect(g.pierre).toBe(0);
    expect(etatNord(0.6, 1.6, 0).gommes).toEqual({ horizon: 1, herbe: 1, mais1: 1, pierre: 1 });
  });
  it("les chiens : le blanc et le noir, puis le jaune ; au IV, le jaune seul, pres du cerf", () => {
    expect(etatNord(0.61, 1.6, 0).chiens).toBe("");
    expect(etatNord(0.65, 1.6, 0)).toMatchObject({ chiens: "deux", peints: { "chien-blanc": true, "chien-jaune": false } });
    expect(etatNord(0.75, 1.6, 0)).toMatchObject({ chiens: "rive", peints: { "chien-jaune": true, "chien-jaune2": false } });
    expect(etatNord(0.9, 1.6, 0)).toMatchObject({ chiens: "reste", peints: { "chien-blanc": false, "chien-jaune": false, "chien-jaune2": true } });
  });
  it("le cerf arrive, leve la tete dans le vent, regarde les chiens, nous regarde, puis se couche", () => {
    expect(["debout", "regard", "debout", "face", "couche"]).toEqual([0.1, 0.4, 0.7, 0.85, 0.95].map((t) => etatNord(t, 1.6, 0).cerf));
  });
});
