import { describe, expect, it } from "vitest";
import { creerSuivi, suivreProgres, SUIVI_TAU } from "./suivi";

describe("suivreProgres : la planche suit le defilement comme un regard", () => {
  it("un cran de molette n'est pas fait en un instant", () => {
    // Un cran au bureau : environ 5 % de l'arc de l'accueil.
    const apres150 = suivreProgres(0.7, 0.75, 0.15);
    expect((apres150 - 0.7) / 0.05).toBeLessThanOrEqual(0.3);
  });

  it("il est fait en une seconde et demie", () => {
    let v = 0.7;
    for (let i = 0; i < 90; i++) v = suivreProgres(v, 0.75, 1 / 60);
    expect((v - 0.7) / 0.05).toBeGreaterThanOrEqual(0.95);
  });

  it("ne depasse jamais la cible, dans les deux sens", () => {
    let v = 0.2;
    for (let i = 0; i < 600; i++) {
      const s = suivreProgres(v, 0.9, 1 / 30);
      expect(s).toBeGreaterThanOrEqual(v);
      expect(s).toBeLessThanOrEqual(0.9);
      v = s;
    }
    expect(v).toBe(0.9);
    for (let i = 0; i < 600; i++) v = suivreProgres(v, 0.1, 1 / 30);
    expect(v).toBe(0.1);
  });

  it("sans temps ecoule, rien ne bouge", () => {
    expect(suivreProgres(0.4, 0.6, 0)).toBe(0.4);
  });

  it("la constante de temps est une demi-seconde", () => {
    expect(SUIVI_TAU).toBe(0.5);
  });
});

describe("creerSuivi : l'etat d'une planche posee", () => {
  it("a son arrivee, la planche est deja ou en est la page", () => {
    const suivre = creerSuivi();
    expect(suivre(0.62, 1000)).toBe(0.62);
  });

  it("puis elle suit avec l'inertie, selon le temps reel entre deux images", () => {
    const suivre = creerSuivi();
    suivre(0.5, 0);
    const v = suivre(0.6, 150);
    expect(v).toBeGreaterThan(0.5);
    expect(v).toBeLessThan(0.53);
  });

  it("apres un onglet en arriere-plan, elle reprend sans sauter", () => {
    const suivre = creerSuivi();
    suivre(0, 0);
    const v = suivre(1, 60_000);
    expect(v).toBeLessThan(0.2);
  });

  it("deux lectures dans la meme image rendent la meme valeur", () => {
    const suivre = creerSuivi();
    suivre(0, 0);
    const a = suivre(1, 16);
    expect(suivre(1, 16)).toBe(a);
  });
});
