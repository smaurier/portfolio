import { describe, expect, it } from "vitest";
import { garderLaScene, passage, scenePosee } from "./bascule-couche";

/**
 * LA BASCULE (K5, 12/12) : design des couches, section 5. Ce qu'on voit
 * pendant le passage d'une couche a l'autre.
 */
describe("la bascule entre les couches", () => {
  it("de la scene a la planche : le trait de la 3D, puis l'encre qui le boit (30/12)", () => {
    expect(passage("scene", "amatl", false)).toBe("traits");
  });
  it("de la planche a la scene : la planche reste au-dessus, puis se degage", () => {
    expect(passage("amatl", "scene", false)).toBe("planche");
  });
  it("de la scene a la parole : le mode recit a son propre passage", () => {
    expect(passage("scene", "parole", false)).toBeNull();
  });
  it("de la parole a la scene : la page devient papier, le trait de la scene s'y dessine (30/12)", () => {
    expect(passage("parole", "scene", false)).toBe("papier");
    expect(passage("parole", "scene", true)).toBeNull();
  });
  it("entre la planche et la parole : le paravent se replie, ou se deplie (30/12)", () => {
    expect(passage("amatl", "parole", false)).toBe("paravent");
    expect(passage("parole", "amatl", false)).toBe("paravent");
  });
  it("sous mouvement reduit, aucune morph : bascule directe", () => {
    expect(passage("scene", "amatl", true)).toBeNull();
    expect(passage("amatl", "scene", true)).toBeNull();
    expect(passage("amatl", "parole", true)).toBeNull();
    expect(passage("parole", "amatl", true)).toBeNull();
  });
  it("sans changement, rien", () => {
    expect(passage("amatl", "amatl", false)).toBeNull();
  });
});

/**
 * LE RETOUR VERS LA SCENE (30/12) : la scene quittee pour la planche reste en
 * pause le temps d'un aller-retour, et la planche ne part qu'une fois la scene
 * rendue.
 */
describe("le retour vers la scene", () => {
  it("de la scene a la planche, la scene reste montee, en pause", () => {
    expect(garderLaScene("scene", "amatl")).toBe(true);
  });
  it("vers la parole, rien n'est garde : le mode recit demonte la scene", () => {
    expect(garderLaScene("scene", "parole")).toBe(false);
    expect(garderLaScene("amatl", "parole")).toBe(false);
  });
  it("une planche ouverte d'emblee n'a pas de scene a garder", () => {
    expect(garderLaScene("amatl", "amatl")).toBe(false);
    expect(garderLaScene("parole", "amatl")).toBe(false);
  });
  it("la premiere image porte la compilation : la scene n'est posee qu'a la deuxieme", () => {
    expect(scenePosee(0)).toBe(false);
    expect(scenePosee(1)).toBe(false);
    expect(scenePosee(2)).toBe(true);
  });
});
