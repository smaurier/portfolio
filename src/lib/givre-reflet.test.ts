import { describe, expect, it } from "vitest";
import { CERF_DE_JOUR, GIVRE, bordDuVerre, givreCouleurs } from "./givre-reflet";

/**
 * LE GEL EN PLEIN JOUR (08/12/2026, F4b du backlog).
 *
 * Le givre de l'Est se pose apres l'eclairage et le brouillard, avec des
 * couleurs ecrites en dur : un bleu profond de nuit. En face claire, il
 * recouvrait la lumiere et le papier, et l'Est restait une nuit bleue dans
 * les deux faces. Decision de Sylvain (L3, F4b) : le mode de l'utilisateur
 * fait la loi, face claire = le jour, partout.
 */
const luminance = (c: readonly [number, number, number]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

describe("le givre suit la face", () => {
  it("la nuit, rien ne bouge : ce sont les couleurs d'origine", () => {
    const c = givreCouleurs(0);
    expect(c.profond).toEqual(GIVRE.nuit.profond);
    expect(c.traverse).toEqual(GIVRE.nuit.traverse);
    expect(GIVRE.nuit.profond).toEqual([0.14, 0.32, 0.6]);
    expect(GIVRE.nuit.traverse).toEqual([0.55, 0.72, 1.0]);
  });

  it("en plein jour, le coeur de la glace est nettement plus clair que la nuit, sans etre dilue", () => {
    const jour = givreCouleurs(1).profond;
    const nuit = GIVRE.nuit.profond;
    // Plus clair que la nuit, nettement : ce n'est plus le bleu de nuit.
    expect(luminance(jour)).toBeGreaterThan(luminance(nuit) + 0.2);
    // Mais pas le papier : Sylvain a ecarte le dosage pale (0,76 de luminance
    // et plus), ou le cerf de verre se perdait (« le dilue sur l'amate »).
    expect(luminance(jour)).toBeLessThan(0.7);
    // Moins sature que la nuit, et toujours une glace : le bleu domine.
    expect(jour[2] - jour[0]).toBeLessThan(nuit[2] - nuit[0]);
    expect(jour[2]).toBeGreaterThan(jour[0]);
  });

  it("le passage de la nuit au jour est continu (la fumee du miroir le joue)", () => {
    const a = givreCouleurs(0.5);
    for (let i = 0; i < 3; i++) {
      const min = Math.min(GIVRE.nuit.profond[i], GIVRE.jour.profond[i]);
      const max = Math.max(GIVRE.nuit.profond[i], GIVRE.jour.profond[i]);
      expect(a.profond[i]).toBeGreaterThanOrEqual(min);
      expect(a.profond[i]).toBeLessThanOrEqual(max);
    }
  });
});

/**
 * LE BORD DU GIVRE SUR LE CERF (30/12/2026, #284 DA-10) : “face jour, l'Est
 * noie le sujet”. Le givre blanchit les bords du cerf de verre : la nuit, ce
 * lisere blanc le decoupe ; le jour, sur le givre blanc, il disparaissait.
 * Le jour, le bord fonce vers une encre bleu-gris ; la nuit ne bouge pas.
 */
describe("le bord du verre suit la face", () => {
  const lum = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

  it("la nuit, le bord reste blanc, au pixel pres", () => {
    expect(bordDuVerre(0)).toEqual([0.9, 0.96, 1.0]);
  });

  it("le jour, il fonce : une encre, pas un lisere", () => {
    expect(lum(bordDuVerre(1))).toBeLessThan(0.3);
  });

  it("entre les faces, il passe sans saut", () => {
    expect(lum(bordDuVerre(0.5))).toBeLessThan(lum(bordDuVerre(0)));
    expect(lum(bordDuVerre(0.5))).toBeGreaterThan(lum(bordDuVerre(1)));
  });
});

describe("le cerf de verre de jour", () => {
  const lum = (c: readonly number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

  it("son coeur est plus sombre que celui du givre de jour", () => {
    expect(lum(CERF_DE_JOUR.coeur)).toBeLessThan(lum(GIVRE.jour.profond) - 0.2);
  });

  it("sa glace est plus opaque que celle du monde (0,4)", () => {
    expect(CERF_DE_JOUR.opacite).toBeGreaterThan(0.6);
  });
});
