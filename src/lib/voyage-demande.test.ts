import { describe, expect, it } from "vitest";
import { demandeDeVoyage } from "./voyage-demande";

describe("voyage-demande", () => {
  it("sans voyage en cours, on part", () => {
    expect(demandeDeVoyage(null, "turquoise")).toBe("partir");
  });

  it("vers la direction deja en route (double clic), on ignore", () => {
    expect(demandeDeVoyage("turquoise", "turquoise")).toBe("ignorer");
  });

  it("vers une autre direction, on attend la fin du voyage", () => {
    expect(demandeDeVoyage("turquoise", "cendre")).toBe("attendre");
  });
});
