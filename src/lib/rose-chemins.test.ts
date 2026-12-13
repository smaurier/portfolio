import { describe, expect, it } from "vitest";
import { PARTITION_CENTRE } from "./partition-texte";
import { ROSE, cibleDuFocus } from "./rose-chemins";

/**
 * LA ROSE DES CHEMINS (08/12, E1). Ce qui ne doit pas bouger sans decision :
 * l'orientation du codex, choisie par Sylvain sur planche, et l'ordre de
 * lecture, demande au panel de visiteurs.
 */
const place = (direction: string) => ROSE.find((c) => c.direction === direction)?.emplacement;

describe("la rose des chemins", () => {
  it("est orientee comme la planche 1 du Fejervary-Mayer : l'Est en haut, le Sud a droite, l'Ouest en bas, le Nord a gauche", () => {
    expect(place("dore")).toBe("haut");
    expect(place("turquoise")).toBe("droite");
    expect(place("cendre")).toBe("bas");
    expect(place("obsidienne")).toBe("gauche");
  });

  it("pose chaque chemin une fois, a une place a lui, vers sa page", () => {
    expect(new Set(ROSE.map((c) => c.emplacement)).size).toBe(4);
    expect(ROSE.map((c) => c.page).sort()).toEqual(["contact", "memoire", "projets", "services"]);
    expect(ROSE.find((c) => c.page === "services")?.direction).toBe("dore");
    expect(ROSE.find((c) => c.page === "projets")?.direction).toBe("turquoise");
    expect(ROSE.find((c) => c.page === "contact")?.direction).toBe("cendre");
    expect(ROSE.find((c) => c.page === "memoire")?.direction).toBe("obsidienne");
  });

  it("le centre n'est pas un chemin : c'est le feu, ou se tient le cerf", () => {
    expect(ROSE.some((c) => c.direction === "jade")).toBe(false);
  });

  it("se lit les taches d'abord : projets, puis contact", () => {
    expect(ROSE.map((c) => c.page).slice(0, 2)).toEqual(["projets", "contact"]);
  });
});

describe("le focus clavier sur la rose (13/12, N4)", () => {
  const { debut } = PARTITION_CENTRE.cloture;

  it("tant que la rose ne se voit pas, mene a la fin du recit, ou elle se pose", () => {
    expect(cibleDuFocus(0, false, false)).toBe(1);
    expect(cibleDuFocus(0.5, false, false)).toBe(1);
    expect(cibleDuFocus(debut, false, false), "elle commence a peine a paraitre").toBe(1);
  });

  it("quand elle se voit tout entiere, ne bouge rien", () => {
    expect(cibleDuFocus(1, false, false)).toBeNull();
  });

  it("en mouvement reduit, elle attend le bas de la page : seul le bas compte, pas le progres", () => {
    expect(cibleDuFocus(1, true, false)).toBe(1);
    expect(cibleDuFocus(0, true, true)).toBeNull();
  });
});
