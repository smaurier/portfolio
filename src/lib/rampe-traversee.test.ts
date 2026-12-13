import { describe, expect, it } from "vitest";
import { TRAVERSEE_ALPHA } from "./arc-fondu";
import { RAMPE_MS, alphaTraverseeA, rampeTraversee } from "./rampe-traversee";

/** Une traversee simulee image par image (60 Hz) : le plus grand pas, en part de l'ecart. */
function plusGrandPas(alpha: (ms: number) => number): number {
  let v = 0;
  let pire = 0;
  for (let i = 0; i < 300; i++) {
    const suivant = v + (1 - v) * alpha(i * (1000 / 60));
    pire = Math.max(pire, suivant - v);
    v = suivant;
  }
  return pire;
}

describe("la rampe des fondus", () => {
  it("ne bouge rien a la bascule, puis rejoint la cadence de toujours", () => {
    expect(rampeTraversee(0)).toBe(0);
    expect(alphaTraverseeA(0)).toBe(0);
    expect(rampeTraversee(RAMPE_MS)).toBe(1);
    expect(alphaTraverseeA(RAMPE_MS * 2)).toBe(TRAVERSEE_ALPHA);
  });

  it("hors passage, le pas est entier", () => {
    expect(alphaTraverseeA(Number.POSITIVE_INFINITY)).toBe(TRAVERSEE_ALPHA);
  });

  it("monte sans jamais redescendre", () => {
    let avant = -1;
    for (let ms = 0; ms <= RAMPE_MS; ms += 5) {
      const r = rampeTraversee(ms);
      expect(r).toBeGreaterThanOrEqual(avant);
      avant = r;
    }
  });

  it("abaisse le plus grand pas d'une traversee d'au moins un quart", () => {
    const sans = plusGrandPas(() => TRAVERSEE_ALPHA);
    const avec = plusGrandPas(alphaTraverseeA);
    expect(sans).toBeCloseTo(TRAVERSEE_ALPHA, 5);
    expect(avec).toBeLessThan(sans * 0.75);
  });
});
