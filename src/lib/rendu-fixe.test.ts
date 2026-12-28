import { describe, expect, it } from "vitest";
import { RENDU_FIXE, continuerLaComposition, doitComposer, partChangee, instantDePose } from "./rendu-fixe";

/**
 * L'IMAGE FIXE DU MOUVEMENT REDUIT (09/12, AU8, decide par Sylvain le 07/12).
 * Le canvas « a la demande » cessait de rendre avant que la scene soit posee :
 * ni cerf ni decor. Une seance de composition, continue et hors de la vue,
 * pose l'image fixe (voir lib/rendu-fixe).
 */
const base = { ecouleMs: 1000, chaud: true, repliMs: 4300, calmesDeSuite: 0, retenus: 0 };

describe("la seance de composition", () => {
  it("attend que les shaders soient chauds, ou leur repli echu : c'est ce qui revele le cerf", () => {
    expect(continuerLaComposition({ ...base, chaud: false, ecouleMs: 2000, calmesDeSuite: 5 })).toBe(true);
    expect(continuerLaComposition({ ...base, chaud: false, ecouleMs: 4400, calmesDeSuite: 5 })).toBe(false);
  });

  it("dure au moins le temps du televersement, puis s'arrete des que l'image est calme deux fois de suite", () => {
    expect(continuerLaComposition({ ...base, ecouleMs: 300, calmesDeSuite: 5 })).toBe(true);
    expect(continuerLaComposition({ ...base, calmesDeSuite: 1 })).toBe(true);
    expect(continuerLaComposition({ ...base, calmesDeSuite: RENDU_FIXE.calmesRequis })).toBe(false);
  });

  it("ne pose jamais tant qu'un objet visible attend sur la couche froide (28/12, N18)", () => {
    // Les shaders se disent chauds, l'image est calme : un papier vide, parce
    // que tout le monde attend encore son groupe (lib/verite-pret).
    expect(continuerLaComposition({ ...base, ecouleMs: 3000, calmesDeSuite: 5, retenus: 87 })).toBe(true);
    expect(continuerLaComposition({ ...base, ecouleMs: 3000, calmesDeSuite: 5, retenus: 0 })).toBe(false);
    expect(continuerLaComposition({ ...base, ecouleMs: RENDU_FIXE.maxMs, calmesDeSuite: 5, retenus: 87 })).toBe(false);
  });

  it("ne tient jamais la toile cachee au-dela du plafond", () => {
    expect(continuerLaComposition({ ...base, chaud: false, ecouleMs: RENDU_FIXE.maxMs, calmesDeSuite: 0 })).toBe(false);
  });
});

describe("la part d'image changee", () => {
  it("ignore le bruit sous la tolerance, et compte une premiere image comme toute neuve", () => {
    const a = Array.from({ length: 576 }, (_, i) => (i * 7) % 255);
    expect(partChangee(a, a.map((v) => v + 3))).toBe(0);
    expect(partChangee(null, a)).toBe(1);
    const b = [...a];
    b[3] += 60;
    expect(partChangee(a, b)).toBeCloseTo(1 / 576);
  });
});

describe("quand composer", () => {
  it("compose quand la scene ne tourne pas d'elle-meme et que la page se voit", () => {
    expect(doitComposer({ frameloop: "demand", documentCache: false })).toBe(true);
  });

  it("laisse faire la boucle quand elle tourne, et ne compose rien pour une page cachee", () => {
    expect(doitComposer({ frameloop: "always", documentCache: false })).toBe(false);
    expect(doitComposer({ frameloop: "demand", documentCache: true })).toBe(false);
  });
});

describe("l'instant de l'image fixe (10/12, DA-2)", () => {
  it("jamais le tout premier instant : les fondus qui suivent le temps ont fini", () => {
    expect(instantDePose(0.01)).toBeGreaterThanOrEqual(RENDU_FIXE.instantMin);
    expect(RENDU_FIXE.instantMin).toBeGreaterThanOrEqual(2);
  });
  it("une visite deja avancee garde son instant", () => {
    expect(instantDePose(42)).toBe(42);
  });
});
