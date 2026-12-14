import { describe, expect, it } from "vitest";
import { NOON_THRESHOLD, hasReaderPassedText, shouldStrike } from "./strike-silence";

// Un telephone : bandeau de 64 px, ecran de 839 px.
const VIEWPORT = { top: 64, bottom: 839 };
const COLUMN_PASSED = { top: -5000, bottom: 40 };
const CHANT_PASSED = { top: -400, bottom: 30 };

describe("hasReaderPassedText : le lecteur a-t-il tout le texte de la page derriere lui ?", () => {
  it("la colonne couvre l'ecran : non", () => {
    expect(hasReaderPassedText([{ top: -3096, bottom: 2176 }], VIEWPORT)).toBe(false);
  });

  it("le bas de la colonne est encore visible sous le bandeau : non", () => {
    expect(hasReaderPassedText([{ top: -5000, bottom: 120 }], VIEWPORT)).toBe(false);
  });

  it("la colonne est passee sous le bandeau : oui", () => {
    expect(hasReaderPassedText([{ top: -5000, bottom: 64 }], VIEWPORT)).toBe(true);
    expect(hasReaderPassedText([COLUMN_PASSED], VIEWPORT)).toBe(true);
  });

  it("dans l'ecran de silence, le chant encore a venir : non (il n'est pas lu)", () => {
    expect(hasReaderPassedText([COLUMN_PASSED, { top: 900, bottom: 1320 }], VIEWPORT)).toBe(false);
  });

  it("le chant a l'ecran : non", () => {
    expect(hasReaderPassedText([COLUMN_PASSED, { top: 300, bottom: 700 }], VIEWPORT)).toBe(false);
  });

  it("la colonne et le chant passes : oui, c'est la fin de page", () => {
    expect(hasReaderPassedText([COLUMN_PASSED, CHANT_PASSED], VIEWPORT)).toBe(true);
  });

  it("une page sans texte : oui", () => {
    expect(hasReaderPassedText([], VIEWPORT)).toBe(true);
  });
});

describe("shouldStrike : la frappe part au midi, le texte derriere le lecteur, une fois", () => {
  const ready = { armed: true, reducedMotion: false, ignite: 0.9, textPassed: true };

  it("armee, au midi, le texte passe : elle part", () => {
    expect(shouldStrike(ready)).toBe(true);
  });

  it("au midi mais du texte reste a lire : elle attend", () => {
    expect(shouldStrike({ ...ready, textPassed: false })).toBe(false);
  });

  it("le texte passe mais avant le midi : elle attend", () => {
    expect(shouldStrike({ ...ready, ignite: NOON_THRESHOLD })).toBe(false);
  });

  it("deja partie (desarmee) : plus jamais dans la visite", () => {
    expect(shouldStrike({ ...ready, armed: false })).toBe(false);
  });

  it("en mouvement reduit : jamais", () => {
    expect(shouldStrike({ ...ready, reducedMotion: true })).toBe(false);
  });

  it("ne mesure la page que quand le reste est pret (lecture paresseuse)", () => {
    let reads = 0;
    const textPassed = () => {
      reads++;
      return true;
    };
    shouldStrike({ ...ready, armed: false, textPassed });
    shouldStrike({ ...ready, ignite: 0.2, textPassed });
    expect(reads).toBe(0);
    expect(shouldStrike({ ...ready, textPassed })).toBe(true);
    expect(reads).toBe(1);
  });
});
