import { describe, expect, it } from "vitest";
import { OUTILS_DEHORS, rangerOutils, type Outil } from "./outils";

/**
 * LES OUTILS DANS UN TIROIR (09/12, E4, choix de Sylvain sur planche : A, le
 * tiroir qui monte, partout ; « Figer » dehors). Le panel ne savait pas ce
 * que faisaient huit ronds sans nom ; sur telephone, la colonne prenait la
 * moitie de la hauteur. Un seul bouton « Outils », et dans le tiroir chaque
 * outil porte son nom. Figer reste a portee de main : c'est le moyen
 * d'arreter le mouvement (WCAG 2.2.2).
 */
const TOUS: readonly Outil[] = ["text", "fullscreen", "cinematic", "photo", "link", "traces", "pause", "eco"];
const outils = TOUS.map((action) => ({ action }));

describe("rangerOutils", () => {
  it("laisse « Figer » dehors, et lui seul", () => {
    expect(OUTILS_DEHORS).toEqual(["pause"]);
    expect(rangerOutils(outils).dehors.map((o) => o.action)).toEqual(["pause"]);
  });

  it("range les sept autres dans le tiroir, dans leur ordre", () => {
    expect(rangerOutils(outils).tiroir.map((o) => o.action)).toEqual(["text", "fullscreen", "cinematic", "photo", "link", "traces", "eco"]);
  });

  it("ne perd ni ne double aucun outil", () => {
    const { dehors, tiroir } = rangerOutils(outils);
    expect([...dehors, ...tiroir].map((o) => o.action).sort()).toEqual([...TOUS].sort());
  });
});
