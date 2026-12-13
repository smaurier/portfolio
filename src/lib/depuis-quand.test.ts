import { describe, expect, it } from "vitest";
import { depuisQuand, ouTuEtais, phraseDuRetour } from "./depuis-quand";
import { directionDuChemin } from "./direction-du-chemin";

const MAINTENANT = Date.UTC(2026, 11, 13, 12, 0, 0);
const JOUR = 24 * 3600 * 1000;

describe("le retour d'un visiteur connu : dire depuis quand (O3)", () => {
  it("dit hier, avant-hier, il y a 3 jours, dans chaque langue", () => {
    expect(depuisQuand(MAINTENANT, MAINTENANT - JOUR, "fr")).toBe("Hier");
    expect(depuisQuand(MAINTENANT, MAINTENANT - 2 * JOUR, "fr")).toBe("Avant-hier");
    expect(depuisQuand(MAINTENANT, MAINTENANT - 3 * JOUR, "fr")).toBe("Il y a 3 jours");
    expect(depuisQuand(MAINTENANT, MAINTENANT - 3 * JOUR, "en")).toBe("3 days ago");
    expect(depuisQuand(MAINTENANT, MAINTENANT - 3 * JOUR, "es")).toBe("Hace 3 días");
  });

  it("descend aux heures et aux minutes pour une visite du jour", () => {
    expect(depuisQuand(MAINTENANT, MAINTENANT - 2 * 3600 * 1000, "fr")).toBe("Il y a 2 heures");
    expect(depuisQuand(MAINTENANT, MAINTENANT - 20 * 60 * 1000, "fr")).toBe("Il y a 20 minutes");
    expect(depuisQuand(MAINTENANT, MAINTENANT, "fr")).toBe("Il y a 1 minute");
  });

  it("nomme le lieu de chaque direction", () => {
    expect(ouTuEtais("obsidienne", "fr")).toBe("au Nord");
    expect(ouTuEtais("dore", "fr")).toBe("à l'Est");
    expect(ouTuEtais("cendre", "es")).toBe("por el Oeste");
  });

  it("compose la phrase depuis la derniere visite", () => {
    expect(phraseDuRetour({ path: "/fr/memoire", t: 0.4, at: MAINTENANT - JOUR }, MAINTENANT, "fr")).toBe("Hier, tu marchais au Nord.");
    expect(phraseDuRetour({ path: "/en/projects", t: 0.4, at: MAINTENANT - 3 * JOUR }, MAINTENANT, "en")).toBe("3 days ago, you were walking in the South.");
  });

  it("la table des chemins, descendue du crochet, garde ses directions", () => {
    expect(directionDuChemin("/fr")).toBe("jade");
    expect(directionDuChemin("/es/contacto")).toBe("cendre");
    expect(directionDuChemin("/en/services")).toBe("dore");
    expect(directionDuChemin("/fr/inconnu")).toBe("jade");
    expect(directionDuChemin(null)).toBe("jade");
  });
});
