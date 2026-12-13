import { describe, expect, it } from "vitest";
import fr from "../dictionaries/fr.json";
import en from "../dictionaries/en.json";
import es from "../dictionaries/es.json";
import { PHRASES_DU_JOUR, SCRIPT_PHRASE_DU_JOUR_AVANT_PAINT, indexPhraseDuJour, jourLocal } from "./phrase-du-jour";

function executerLeScript(instant: Date): string | undefined {
  const attributs: Record<string, string> = {};
  class DateFigee extends Date {
    constructor() {
      super(instant.getTime());
    }
  }
  new Function("document", "Date", SCRIPT_PHRASE_DU_JOUR_AVANT_PAINT)(
    { documentElement: { setAttribute: (k: string, v: string) => (attributs[k] = v) } },
    DateFigee,
  );
  return attributs["data-phrase-du-jour"];
}

describe("la phrase du jour (O4)", () => {
  it("la meme toute la journee locale, de minuit a 23 h 59", () => {
    const matin = new Date(2026, 11, 13, 0, 1);
    const soir = new Date(2026, 11, 13, 23, 59);
    expect(indexPhraseDuJour(matin)).toBe(indexPhraseDuJour(soir));
  });

  it("une autre chaque jour, et les cinq en cinq jours", () => {
    const vues = new Set<number>();
    for (let j = 0; j < PHRASES_DU_JOUR; j++) vues.add(indexPhraseDuJour(new Date(2026, 11, 13 + j, 12)));
    expect(vues.size).toBe(PHRASES_DU_JOUR);
    expect(indexPhraseDuJour(new Date(2026, 11, 14, 12))).toBe((indexPhraseDuJour(new Date(2026, 11, 13, 12)) + 1) % PHRASES_DU_JOUR);
  });

  it("compte les jours sans trou au changement d'heure", () => {
    expect(jourLocal(new Date(2026, 9, 26, 12)) - jourLocal(new Date(2026, 9, 24, 12))).toBe(2);
    expect(jourLocal(new Date(2027, 2, 29, 12)) - jourLocal(new Date(2027, 2, 27, 12))).toBe(2);
  });

  it("le script d'avant le premier paint choisit la meme phrase que la lib", () => {
    for (let j = 0; j < 12; j++) {
      const instant = new Date(2026, 11, 10 + j, 9 + (j % 12));
      expect(executerLeScript(instant)).toBe(String(indexPhraseDuJour(instant)));
    }
  });

  it("les trois langues ont autant de phrases, chacune avec sa source", () => {
    for (const dict of [fr, en, es]) {
      expect(dict.lab.loadingPhrases).toHaveLength(PHRASES_DU_JOUR);
      for (const p of dict.lab.loadingPhrases) expect(p.source.length).toBeGreaterThan(20);
    }
  });
});
