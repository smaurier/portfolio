import { describe, expect, it } from "vitest";
import { BOURDON, hauteurBourdon, niveauBourdon, panoramiqueBourdon } from "./bourdon-colibri";
import { PASSAGE } from "./passage-colibri";

describe("le bourdon du colibri", () => {
  it("plein au stationnaire du passage, silencieux pour les oiseaux de la boite", () => {
    expect(niveauBourdon(PASSAGE.distance)).toBe(1);
    expect(niveauBourdon(8)).toBe(0);
    expect(niveauBourdon(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it("monte a mesure que l'oiseau approche, sans saut", () => {
    let avant = 0;
    for (let d = BOURDON.loin; d >= BOURDON.proche; d -= 0.1) {
      const n = niveauBourdon(d);
      expect(n).toBeGreaterThanOrEqual(avant);
      expect(n - avant).toBeLessThan(0.1);
      avant = n;
    }
  });

  it("plus aigu quand il vient, plus grave quand il file, borne", () => {
    expect(hauteurBourdon(0)).toBe(BOURDON.battement);
    expect(hauteurBourdon(5)).toBeGreaterThan(BOURDON.battement);
    expect(hauteurBourdon(-9)).toBeLessThan(BOURDON.battement);
    expect(hauteurBourdon(1000)).toBeCloseTo(BOURDON.battement * (1 + BOURDON.ecartMax), 6);
  });

  it("suit sa place a l'ecran, adoucie", () => {
    expect(panoramiqueBourdon(0)).toBe(0);
    expect(panoramiqueBourdon(0.6)).toBeGreaterThan(0);
    expect(Math.abs(panoramiqueBourdon(5))).toBeLessThan(1);
    expect(panoramiqueBourdon(Number.NaN)).toBe(0);
  });
});
