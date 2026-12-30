import { describe, expect, it } from "vitest";
import { PANNEAUX, PLI_MAX, angleDePli, bords, panneau } from "./paravent";

/**
 * LE PARAVENT (30/12/2026) : de la planche au texte, la planche se replie en
 * accordeon vers la gauche et decouvre le texte ; du texte a la planche, elle
 * se deplie. Choisi par Sylvain devant la planche d'intention
 * (docs/da/transitions-couches-etat-de-l-art.md, section 6).
 */
describe("le paravent", () => {
  it("ouvert, il est la planche elle-meme : aucun panneau ne bouge", () => {
    for (let i = 0; i < PANNEAUX; i++) {
      const p = panneau(i, 0, 360);
      expect(p.x).toBeCloseTo(0);
      expect(p.z).toBeCloseTo(0);
      expect(p.rotation).toBeCloseTo(0);
      expect(p.ombre).toBeCloseTo(0);
    }
  });

  it("plie, ses panneaux restent attaches par leurs charnieres", () => {
    for (const angle of [10, 37, 60, PLI_MAX]) {
      for (let i = 0; i < PANNEAUX - 1; i++) {
        const droite = bords(i, angle, 360).droite;
        const gauche = bords(i + 1, angle, 360).gauche;
        expect(droite[0]).toBeCloseTo(gauche[0]);
        expect(droite[1]).toBeCloseTo(gauche[1]);
      }
    }
  });

  it("il se replie vers la gauche : son premier bord ne bouge pas, sa largeur fond", () => {
    expect(bords(0, PLI_MAX, 360).gauche).toEqual([0, 0]);
    const largeur = bords(PANNEAUX - 1, PLI_MAX, 360).droite[0];
    expect(largeur).toBeLessThan(0.1 * PANNEAUX * 360);
  });

  it("un panneau sur deux tourne le dos a la lumiere, et l'ombre s'accentue avec le pli", () => {
    expect(panneau(1, 60, 360).ombre).toBeGreaterThan(panneau(0, 60, 360).ombre);
    expect(panneau(1, 80, 360).ombre).toBeGreaterThan(panneau(1, 30, 360).ombre);
  });

  it("replie, il va d'ouvert a ferme ; deplie, de ferme a ouvert", () => {
    expect(angleDePli(0, "replie")).toBeCloseTo(0);
    expect(angleDePli(1, "replie")).toBeCloseTo(PLI_MAX);
    expect(angleDePli(0, "deplie")).toBeCloseTo(PLI_MAX);
    expect(angleDePli(1, "deplie")).toBeCloseTo(0);
  });

  it("hors du passage, l'angle reste borne", () => {
    expect(angleDePli(-0.5, "replie")).toBeCloseTo(0);
    expect(angleDePli(1.5, "replie")).toBeCloseTo(PLI_MAX);
  });
});
