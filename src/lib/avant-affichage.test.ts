import { describe, expect, it } from "vitest";
import { AVANT_AFFICHAGE, SCRIPT_AVANT_AFFICHAGE, scriptsARejouer } from "./avant-affichage";
import { SCRIPT_THEME_AVANT_PAINT } from "./theme";
import { SCRIPT_COUCHE_AVANT_PAINT } from "./couche";
import { SCRIPT_PHRASE_DU_JOUR_AVANT_PAINT } from "./phrase-du-jour";

describe("avant-affichage", () => {
  it("le script du <head> est celui d'avant, dans le meme ordre", () => {
    expect(SCRIPT_AVANT_AFFICHAGE).toBe(SCRIPT_THEME_AVANT_PAINT + SCRIPT_COUCHE_AVANT_PAINT + SCRIPT_PHRASE_DU_JOUR_AVANT_PAINT);
  });

  it("rien a rejouer quand tout est pose", () => {
    expect(scriptsARejouer(() => true)).toEqual([]);
  });

  it("tout a rejouer quand la racine a ete videe (changement de langue, 404)", () => {
    expect(scriptsARejouer(() => false)).toEqual(AVANT_AFFICHAGE.map((e) => e.script));
  });

  it("seulement ce qui manque", () => {
    const poses = new Set(["data-theme", "data-phrase-du-jour"]);
    expect(scriptsARejouer((a) => poses.has(a))).toEqual([SCRIPT_COUCHE_AVANT_PAINT]);
  });
});
