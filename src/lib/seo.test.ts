import { describe, expect, it } from "vitest";
import { descriptionDePage, metaDePage } from "./seo";

describe("descriptionDePage", () => {
  it("un chapeau court reste tel quel, espaces resserres", () => {
    expect(descriptionDePage("  Quatre projets   récents. ")).toBe("Quatre projets récents.");
  });

  it("un chapeau long se coupe au mot, sous la limite, avec des points de suspension", () => {
    const long = "Un projet de site, un besoin d'audit accessibilité, ou juste une question sur ce que tu viens de voir dans les cinq directions du monde, écris-moi, je réponds toujours.";
    const d = descriptionDePage(long);
    expect(d.length).toBeLessThanOrEqual(160);
    expect(d.endsWith("…")).toBe(true);
    expect(long.startsWith(d.slice(0, -1))).toBe(true);
    expect(d.slice(0, -1).endsWith(" ")).toBe(false);
  });

  it("ne laisse pas de ponctuation pendante avant les points de suspension", () => {
    const d = descriptionDePage("a".repeat(100) + ", " + "b".repeat(100), 120);
    expect(d).toBe("a".repeat(100) + "…");
  });
});

describe("metaDePage", () => {
  const meta = metaDePage({ titre: "Services", chapeau: "Le chapeau de la page.", chemin: "/fr/services", chemins: { fr: "/fr/services", en: "/en/services" }, image: "/fr/services/opengraph-image" });

  it("la canonique est la page elle-meme, jamais l'accueil", () => {
    expect(meta.alternates?.canonical).toBe("https://nahual.fr/fr/services");
    expect(meta.alternates?.languages).toEqual({ fr: "/fr/services", en: "/en/services" });
  });

  it("la description est le chapeau de la page", () => {
    expect(meta.description).toBe("Le chapeau de la page.");
  });

  it("le titre porte le nom du site", () => {
    expect(meta.title).toBe("Services · Nahual");
  });
});
