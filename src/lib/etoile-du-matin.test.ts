import { describe, expect, it } from "vitest";
import { eclatEtoile, eclatLisere } from "./etoile-du-matin";

describe("l'etoile du matin et le liseré d'aube de l'Est (10/12, PH1, choix A)", () => {
  it("face claire : rien, c'est le jour", () => {
    expect(eclatEtoile(0, "light", 0, false)).toBe(0);
    expect(eclatLisere(0, "light")).toBe(0);
  });
  it("face sombre, a l'arrivee (le jour n'est pas leve) : l'etoile brille, l'aube point", () => {
    expect(eclatEtoile(0, "dark", 0, true)).toBeGreaterThan(0.9);
    expect(eclatLisere(0, "dark")).toBeGreaterThan(0.2);
  });
  it("le jour leve les efface : plus d'etoile une fois la glace rompue, plus de liseré en plein jour", () => {
    expect(eclatEtoile(0.3, "dark", 0, true)).toBe(0);
    expect(eclatLisere(1, "dark")).toBe(0);
    expect(eclatEtoile(0.15, "dark", 0, true)).toBeLessThan(eclatEtoile(0, "dark", 0, true));
  });
  it("elle scintille doucement, et pas du tout en mouvement reduit", () => {
    const vus = [0, 0.7, 1.4, 2.1, 2.8].map((t) => eclatEtoile(0, "dark", t, false));
    expect(Math.max(...vus) - Math.min(...vus)).toBeGreaterThan(0.05);
    expect(Math.max(...vus) - Math.min(...vus)).toBeLessThan(0.3);
    const figes = [0, 0.7, 1.4].map((t) => eclatEtoile(0, "dark", t, true));
    expect(new Set(figes).size).toBe(1);
  });
});
