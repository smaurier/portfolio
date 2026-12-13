import { describe, expect, it } from "vitest";
import { DIRECTION_FOG_RANGE } from "./direction-fog";
import { HORIZON_NORD, approcheHorizon, horizonNordCible } from "./horizon-nord";

describe("l'horizon du Nord se fond dans la nuit (F4e)", () => {
  it("vise un fondu plein au Nord la nuit, nul ailleurs et sur le papier", () => {
    expect(horizonNordCible("obsidienne", 0)).toBe(1);
    expect(horizonNordCible("obsidienne", 1)).toBe(0);
    expect(horizonNordCible("obsidienne", 0.25)).toBeCloseTo(0.75);
    for (const d of ["jade", "dore", "turquoise", "cendre"] as const) expect(horizonNordCible(d, 0)).toBe(0);
  });

  it("ne touche que le lointain, au-dela du brouillard, pas le bassin ni les dunes proches", () => {
    expect(HORIZON_NORD.debut).toBeGreaterThan(DIRECTION_FOG_RANGE.obsidienne.far);
    expect(HORIZON_NORD.debut).toBeGreaterThan(DIRECTION_FOG_RANGE.obsidienne.near * 2);
    expect(HORIZON_NORD.fin).toBeGreaterThan(HORIZON_NORD.debut);
  });

  it("garde une teinte d'obsidienne, sombre mais pas un noir neutre", () => {
    const { r, g, b } = HORIZON_NORD.couleur;
    expect(r + g + b).toBeLessThan(150);
    expect(b).toBeGreaterThan(r);
    expect(r).toBeGreaterThan(g);
  });

  it("s'adoucit a chaque image et finit pose sur sa cible", () => {
    let v = 1;
    const pas: number[] = [];
    for (let i = 0; i < 400; i++) {
      const avant = v;
      v = approcheHorizon(v, 0, 0.06);
      pas.push(avant - v);
    }
    expect(Math.max(...pas)).toBeLessThanOrEqual(0.06 + 1e-9);
    expect(v).toBe(0);
  });
});
