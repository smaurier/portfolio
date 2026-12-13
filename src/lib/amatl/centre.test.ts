import { describe, expect, it } from "vitest";
import { cadrageCentre, colonneCentre, partitionCentre } from "./centre";

/**
 * LE RECIT DU CENTRE, PORTE DE LA PLANCHE D'ESSAI (12/12). Les valeurs
 * attendues sont celles que rend le script d'origine (centre8.cjs) aux memes
 * progres : le portage ne doit rien changer a ce que la planche raconte.
 */
describe("la partition du Centre", () => {
  it("I, l'approche : rien n'est pose, le cerf est debout", () => {
    const e = partitionCentre(0);
    expect(e).toMatchObject({ chapitre: 0, pierre: 0, mais: ["rien", "rien"], feu: false, herbe: false, cerf: "debout", x: 0, fini: false });
  });
  it("la pierre se pose depuis le centre, et ce qu'elle porte vient apres elle", () => {
    const e = partitionCentre(0.06);
    expect(e.pierre).toBeCloseTo(0.5);
    expect(e.feu).toBe(false); // le feu (x 331) est a 169 du centre, au-dela des 145 deja poses
    expect(partitionCentre(0.12).feu).toBe(true);
  });
  it("II, le regard ; le mais est adulte", () => {
    expect(partitionCentre(0.3)).toMatchObject({ chapitre: 1, cerf: "regard", pierre: 1, feu: true, herbe: true });
    expect(partitionCentre(0.3).mais[0]).toBe("adulte");
  });
  it("III, face a face", () => {
    expect(partitionCentre(0.5)).toMatchObject({ chapitre: 2, cerf: "face" });
  });
  it("IV : il marche vers les chemins, les routes s'ouvrent dans la course du soleil, puis il broute", () => {
    const a = partitionCentre(0.7);
    expect(a).toMatchObject({ chapitre: 3, cerf: "marche" });
    expect(a.x).toBeCloseTo(1.8);
    expect(a.bras.N).toBe(0);
    expect(partitionCentre(0.75)).toMatchObject({ cerf: "debout", bras: { N: 1, E: 0 } });
    const b = partitionCentre(0.9);
    expect(b).toMatchObject({ cerf: "broute", x: 18 });
    expect(b.bras).toMatchObject({ N: 1, E: 1, S: 1 });
    expect(b.bras.W).toBeCloseTo(0.7);
    expect(partitionCentre(0.985).fini).toBe(true);
  });
});

describe("le cadrage du Centre", () => {
  it("ecran large, au debut : le cadre proche, elargi a l'ecran autour du cerf", () => {
    const c = cadrageCentre(0, 1.6, 0);
    expect(c.portrait).toBe(false);
    expect(c.vb.map((v) => +v.toFixed(1))).toEqual([111.2, 257, 777.6, 486]);
  });
  it("au IV, le tour de la croisee : l'Est en haut d'abord", () => {
    const debut = cadrageCentre(0, 1.6, 0).vb;
    const est = cadrageCentre(0.68 + 0.32 * 0.18, 1.6, 0).vb;
    expect(est[0]).toBeCloseTo(debut[0]);
    expect(est[1]).toBeCloseTo(debut[1] - 200);
    expect(est[2]).toBeCloseTo(debut[2]); // a taille constante : le dessin ne retrecit pas
  });
  it("en portrait, la vue suit la route qui descend", () => {
    const c = cadrageCentre(1, 0.5, 0);
    expect(c.portrait).toBe(true);
    expect(c.vb.map((v) => +v.toFixed(1))).toEqual([245, 570, 510, 1020]);
  });
  it("la nuit, le cadre monte vers le ciel", () => {
    expect(cadrageCentre(0, 1.6, 1).vb[1]).toBeLessThan(cadrageCentre(0, 1.6, 0).vb[1]);
  });
});

describe("la colonne du Centre (portrait)", () => {
  it("rien d'ouvert avant le IV, tout ouvert a la fin", () => {
    expect(colonneCentre(0.72).stations).toEqual({ est: 0, sud: 0, ouest: 0, nord: 0 });
    const fin = colonneCentre(1);
    expect(fin.stations).toEqual({ est: 1, sud: 1, ouest: 1, nord: 1 });
    expect(fin.troncHaut).toBe(731);
  });
});
