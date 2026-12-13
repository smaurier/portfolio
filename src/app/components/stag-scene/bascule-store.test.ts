import { describe, expect, it } from "vitest";
import { TRAVERSEE_ALPHA } from "../../../lib/arc-fondu";
import { RAMPE_MS } from "../../../lib/rampe-traversee";
import { alphaTraversee, noterBascule } from "./bascule-store";

describe("l'instant de la bascule", () => {
  it("l'arrivee n'est pas une bascule ; un changement l'est, une seule fois", () => {
    noterBascule("obsidienne", 1000);
    expect(alphaTraversee(1000)).toBe(TRAVERSEE_ALPHA);
    noterBascule("dore", 5000);
    expect(alphaTraversee(5000)).toBe(0);
    // un second composant voit la meme direction un peu plus tard : rien ne repart
    noterBascule("dore", 5100);
    expect(alphaTraversee(5100)).toBeGreaterThan(0);
    expect(alphaTraversee(5000 + RAMPE_MS)).toBe(TRAVERSEE_ALPHA);
  });
});
