import { describe, expect, it } from "vitest";
import { noterArrivee } from "./arrivee-store";

describe("l'instant « pret » d'une arrivee, partage par tous ses mondes", () => {
  it("le premier monde qui se montre note l'instant ; les autres comptent depuis le meme zero", () => {
    expect(noterArrivee("dore", 1000, 500)).toBe(1000);
    expect(noterArrivee("dore", 1016, 500)).toBe(1000);
    expect(noterArrivee("dore", 1400, 500)).toBe(1000);
  });

  it("une nouvelle visite repart a zero, meme vers une direction deja vue", () => {
    expect(noterArrivee("turquoise", 3000, 2800)).toBe(3000);
    expect(noterArrivee("dore", 6000, 5900)).toBe(6000);
    expect(noterArrivee("dore", 6100, 5900)).toBe(6000);
  });
});
