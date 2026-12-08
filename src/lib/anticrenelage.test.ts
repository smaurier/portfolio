import { describe, expect, it } from "vitest";
import { anticrenelage, lireModeAnticrenelage } from "./anticrenelage";

describe("l'anticrenelage suit la densite de l'ecran", () => {
  it("SMAA sous la densite 2 : plus jamais de tampons multi-echantillonnes", () => {
    for (const densite of [1, 1.25, 1.5, 1.75]) {
      expect(anticrenelage(densite)).toEqual({ echantillons: 0, smaa: true });
    }
  });

  it("rien a partir de la densite 2 : l'ecran sur-echantillonne deja", () => {
    for (const densite of [2, 2.5, 3]) {
      expect(anticrenelage(densite)).toEqual({ echantillons: 0, smaa: false });
    }
  });

  it("la sonde peut forcer un mode pour comparer sur le meme ecran", () => {
    expect(anticrenelage(1, "msaa")).toEqual({ echantillons: 4, smaa: false });
    expect(anticrenelage(2, "smaa")).toEqual({ echantillons: 0, smaa: true });
    expect(lireModeAnticrenelage("aucun")).toBe("aucun");
    expect(lireModeAnticrenelage("n'importe quoi")).toBeNull();
    expect(lireModeAnticrenelage(null)).toBeNull();
  });
});
