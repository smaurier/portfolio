import { describe, expect, it } from "vitest";
import { milpaEchelle } from "./milpa-pousse";

/**
 * LE MAIS SE LIT COMME DU MAIS (07/12/2026, L4 du backlog).
 *
 * Au Centre, a l'arrivee, la pousse vaut 0 : la hauteur etait ecrasee a
 * 0,1 % et la largeur restait pleine. Vu d'en haut, chaque plant devenait une
 * etoile de feuilles a plat, que l'audit du 07/12 a prise pour des fleurs de
 * cempasuchil. Sylvain : « du mais lisible ». Un plant doit donc etre DEBOUT
 * a toute pousse : jeune au depart, plein a la fin, jamais une etoile a plat.
 * L'Est garde son mais gele, petit et couche : un choix de DA a part.
 */
describe("l'echelle d'un plant de mais", () => {
  it("a l'arrivee, hors de l'Est, le plant est un jeune plant debout, pas une etoile a plat", () => {
    const e = milpaEchelle(0, false);
    expect(e.y).toBeGreaterThanOrEqual(0.3);
    // Jamais plus aplati que large : la hauteur suit au moins la moitie de la largeur.
    expect(e.y).toBeGreaterThanOrEqual(0.5 * e.xz);
  });

  it("a pleine pousse, le plant a sa taille d'origine", () => {
    expect(milpaEchelle(1, false)).toEqual({ xz: 1, y: 1 });
  });

  it("la pousse ne fait que grandir le plant", () => {
    let avant = milpaEchelle(0, false);
    for (let i = 1; i <= 20; i++) {
      const e = milpaEchelle(i / 20, false);
      expect(e.y).toBeGreaterThanOrEqual(avant.y);
      expect(e.xz).toBeGreaterThanOrEqual(avant.xz);
      avant = e;
    }
  });

  it("a l'Est, rien ne change : la hauteur suit la pousse, la largeur reste pleine", () => {
    expect(milpaEchelle(0.25, true)).toEqual({ xz: 1, y: 0.25 });
    expect(milpaEchelle(1, true)).toEqual({ xz: 1, y: 1 });
  });
});
