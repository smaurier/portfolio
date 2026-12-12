import { describe, expect, it } from "vitest";
import { passage } from "./bascule-couche";

/**
 * LA BASCULE (K5, 12/12) : design des couches, section 5. Ce qu'on voit
 * pendant le passage d'une couche a l'autre.
 */
describe("la bascule entre les couches", () => {
  it("de la scene a la planche : l'image figee de la scene se degage au-dessus de la planche", () => {
    expect(passage("scene", "amatl", false)).toBe("image");
  });
  it("de la planche a la scene : la planche reste au-dessus, puis se degage", () => {
    expect(passage("amatl", "scene", false)).toBe("planche");
  });
  it("vers la parole ou depuis elle : le mode recit a son propre passage", () => {
    expect(passage("scene", "parole", false)).toBeNull();
    expect(passage("parole", "amatl", false)).toBeNull();
  });
  it("sous mouvement reduit, aucune morph : bascule directe", () => {
    expect(passage("scene", "amatl", true)).toBeNull();
    expect(passage("amatl", "scene", true)).toBeNull();
  });
  it("sans changement, rien", () => {
    expect(passage("amatl", "amatl", false)).toBeNull();
  });
});
