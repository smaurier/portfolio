import { describe, expect, it } from "vitest";
import { dardEnVol, etatEst, prochainGel, teinteEst } from "./est";

/**
 * LE RECIT DE L'EST, PORTE DE LA PLANCHE D'ESSAI (12/12). Les valeurs de
 * reference sont celles que rend le script d'origine (est1.cjs) aux memes
 * entrees.
 */
describe("le gel de l'Est", () => {
  it("il eclate passe 0,5, par une volee de dards", () => {
    expect(prochainGel("pris", 0.49, false)).toBe("pris");
    expect(prochainGel("pris", 0.5, false)).toBe("volee");
  });
  it("il se reforme si l'on remonte sous 0,4, meme en pleine volee", () => {
    expect(prochainGel("eclate", 0.45, false)).toBe("eclate");
    expect(prochainGel("eclate", 0.39, false)).toBe("pris");
    expect(prochainGel("volee", 0.39, false)).toBe("pris");
  });
  it("en mouvement reduit, pas de volee : pris ou eclate", () => {
    expect(prochainGel("pris", 0.6, true)).toBe("eclate");
    expect(prochainGel("eclate", 0.3, true)).toBe("pris");
  });
});

describe("les dards de l'Est", () => {
  it("un dard de l'aube, en vol, suit sa courbe", () => {
    const d = dardEnVol(0, 300)!;
    expect([+d.x.toFixed(2), +d.y.toFixed(2), +d.angle.toFixed(2), d.opacite]).toEqual([360.14, 189.3, -13.3, 1]);
  });
  it("le dard du soleil descend vers la glace", () => {
    const d = dardEnVol(3, 1200)!;
    expect([+d.x.toFixed(2), +d.y.toFixed(2), +d.angle.toFixed(2), d.opacite]).toEqual([650.11, 302.1, 45.1, 1]);
  });
  it("hors de son vol, un dard n'est pas la", () => {
    expect(dardEnVol(3, 500)).toBeNull();
    expect(dardEnVol(0, 900)).toBeNull();
  });
});

describe("la planche de l'Est", () => {
  it("le ciel passe du bleu du gel au rouge de l'aube, puis a l'or", () => {
    expect(teinteEst(0.46).couleur).toBe("rgb(195,155,144)");
    expect(teinteEst(0.46).opacite).toBeCloseTo(0.46);
    expect(teinteEst(0.7)).toEqual({ couleur: "rgb(242,193,78)", opacite: 0.42 });
  });
  it("le cadrage, puis la camera suit la route du Sud (a droite, ou vers le bas en portrait)", () => {
    expect(etatEst(0, 1.6, 0, false).vb.map((v) => +v.toFixed(1))).toEqual([4, 140, 992, 620]);
    expect(etatEst(1, 1.6, 0, true).vb.map((v) => +v.toFixed(1))).toEqual([144, 140, 992, 620]);
    expect(etatEst(1, 0.5, 0, true).vb.map((v) => +v.toFixed(1))).toEqual([200, 0, 600, 1200]);
  });
  it("dans le gel, le cerf est immobile et rien n'a de couleur que le soleil", () => {
    const e = etatEst(0.48, 1.6, 0, false);
    expect(e.cerf).toBe("debout");
    expect(e.peints).toMatchObject({ soleil: true, cerf: false, pierre: false, rayon: false });
  });
  it("libre, il releve la tete, nous regarde, puis respire ; la couleur revient", () => {
    expect(etatEst(0.6, 1.6, 0, true)).toMatchObject({ cerf: "regard", peints: { cerf: true, rayon: true, or: false } });
    expect(etatEst(0.8, 1.6, 0, true).cerf).toBe("face");
    expect(etatEst(0.9, 1.6, 0, true)).toMatchObject({ cerf: "debout", peints: { "a-sud": true } });
  });
  it("Citlalpol parait a 0,15, puis palit au jour ; le soleil monte de derriere l'horizon", () => {
    expect(etatEst(0.1, 1.6, 0, false)).toMatchObject({ venusParu: false, venus: 0 });
    expect(etatEst(0.3, 1.6, 0, false)).toMatchObject({ venusParu: true, venus: 1 });
    expect(etatEst(0.7, 1.6, 0, true).venus).toBeCloseTo(0.35);
    expect(etatEst(0.3, 1.6, 0, false).soleilBas).toBeCloseTo(178.4);
    expect(etatEst(0.7, 1.6, 0, true).soleilBas).toBe(0);
  });
});
