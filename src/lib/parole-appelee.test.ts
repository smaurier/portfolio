import { describe, expect, it } from "vitest";
import { horsDeLaFeuille } from "./parole-appelee";

/**
 * Toucher la scene au-dessus de la feuille la referme (17/12). Un toucher
 * sur la marge interieure de la feuille arrive lui aussi sur le <dialog>
 * lui-meme : seul un point hors de son rectangle est un toucher du fond.
 */
describe("horsDeLaFeuille", () => {
  const feuille = { top: 400, right: 412, bottom: 915, left: 0 };

  it("la scene au-dessus de la feuille est dehors", () => {
    expect(horsDeLaFeuille(feuille, 206, 250)).toBe(true);
  });

  it("la marge de la feuille est dedans", () => {
    expect(horsDeLaFeuille(feuille, 8, 410)).toBe(false);
    expect(horsDeLaFeuille(feuille, 206, 900)).toBe(false);
  });

  it("le bord lui-meme est dedans", () => {
    expect(horsDeLaFeuille(feuille, 0, 400)).toBe(false);
    expect(horsDeLaFeuille(feuille, 412, 915)).toBe(false);
  });

  it("a cote d'une feuille moins large que l'ecran, dehors", () => {
    expect(horsDeLaFeuille({ top: 400, right: 380, bottom: 915, left: 32 }, 10, 600)).toBe(true);
  });
});
