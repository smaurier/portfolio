import { describe, expect, it } from "vitest";
import { fenetreEnFlux, seuilTeteEcho } from "./partition-echo";
import { SEUIL_TETE } from "./seuil-tete";

describe("la partition des pages echo (10/12, DA-5, spec du 10/10)", () => {
  it("la ligne de seuil est partie avant que le contenu monte jusqu'a elle", () => {
    // Projets au bureau : le contenu touche la ligne apres 620 px, sur un arc de 6209.
    const s = seuilTeteEcho(620, 6209);
    expect(s.goneAt).toBeLessThanOrEqual(620 / 6209 - 0.02 + 1e-9);
    expect(s.holdUntil).toBeLessThan(s.goneAt);
  });
  it("une page courte garde le tempo d'origine : jamais plus tard qu'avant", () => {
    const s = seuilTeteEcho(1500, 1858);
    expect(s.goneAt).toBe(SEUIL_TETE.goneAt);
    expect(s.holdUntil).toBe(SEUIL_TETE.holdUntil);
  });
  it("jamais une ligne qui s'efface avant d'avoir ete lue", () => {
    const s = seuilTeteEcho(50, 6000);
    expect(s.goneAt).toBeGreaterThanOrEqual(0.04);
  });
  it("un bloc dans le flux : sa fenetre va de son entree par le bas a sa sortie par le haut", () => {
    const f = fenetreEnFlux(2400, 3000, 800, 4000);
    expect(f.debut).toBeCloseTo((2400 - 800) / 4000, 9);
    expect(f.fin).toBeCloseTo(3000 / 4000, 9);
  });
  it("bornee a l'arc", () => {
    const f = fenetreEnFlux(4500, 5200, 800, 4000);
    expect(f.debut).toBeLessThan(1);
    expect(f.fin).toBe(1);
    expect(f.fin).toBeGreaterThan(f.debut);
  });
});
