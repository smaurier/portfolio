import { Color } from "three";
import { describe, expect, it } from "vitest";
import { HEMISPHERE, poserHemisphere } from "./hemisphere";

const lum = (c: Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;

describe("la lumiere d'hemisphere remplace l'ambiante plate", () => {
  it("garde l'energie de l'ambiante : la moyenne du ciel et du sol vaut la base", () => {
    const base = new Color(0.4, 0.4, 0.4);
    const ciel = new Color();
    const terre = new Color();
    for (const k of [0, 0.5, 1]) {
      poserHemisphere(base, k, ciel, terre);
      expect((lum(ciel) + lum(terre)) / 2).toBeCloseTo(lum(base), 5);
    }
  });

  it("eclaire par le haut : le ciel plus fort que le sol, au contraste valide par Sylvain", () => {
    const ciel = new Color();
    const terre = new Color();
    poserHemisphere(new Color(1, 1, 1), 0, ciel, terre);
    expect(HEMISPHERE.contraste).toBe(0.6);
    expect(lum(ciel) / lum(terre)).toBeCloseTo((1 + 0.6) / (1 - 0.6), 5);
  });

  it("la nuit, un ciel froid et une terre chaude", () => {
    const ciel = new Color();
    const terre = new Color();
    poserHemisphere(new Color(1, 1, 1), 0, ciel, terre);
    expect(ciel.b).toBeGreaterThan(ciel.r);
    expect(terre.r).toBeGreaterThan(terre.b);
  });

  it("garde la teinte de la direction portee par la base", () => {
    const ciel = new Color();
    const terre = new Color();
    poserHemisphere(new Color(0.2, 0.6, 0.3), 0, ciel, terre);
    expect(ciel.g).toBeGreaterThan(ciel.r);
    expect(terre.g).toBeGreaterThan(terre.b);
  });

  it("le jour, un ciel couleur papier", () => {
    const ciel = new Color();
    const terre = new Color();
    poserHemisphere(new Color(1, 1, 1), 1, ciel, terre);
    expect(ciel.r).toBeGreaterThan(ciel.b);
    expect(ciel.g).toBeGreaterThan(ciel.b);
  });
});
