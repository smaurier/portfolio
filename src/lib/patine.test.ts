import { describe, expect, it } from "vitest";
import { LAVIS, forceLavis } from "./patine";

describe("le lavis florentin ne vit qu'en face jour", () => {
  it("laisse la nuit intacte", () => {
    expect(forceLavis(0)).toBe(0);
  });

  it("est plein en face claire", () => {
    expect(forceLavis(1)).toBe(1);
  });

  it("monte sans a-coup pendant la traversee d'une face a l'autre", () => {
    let precedent = forceLavis(0);
    for (let k = 0.05; k <= 1.0001; k += 0.05) {
      const f = forceLavis(k);
      expect(f).toBeGreaterThanOrEqual(precedent);
      precedent = f;
    }
    expect(forceLavis(-0.2)).toBe(0);
    expect(forceLavis(1.3)).toBe(1);
  });

  it("garde ses dosages entre 0 et 1, jamais un flou", () => {
    for (const v of [LAVIS.encre, LAVIS.aplat, LAVIS.grain, LAVIS.bords]) {
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});
