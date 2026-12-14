import { describe, expect, it } from "vitest";
import { NOON_THRESHOLD, isTextSilent, shouldStrike } from "./strike-silence";

// Un telephone : bandeau de 64 px, ecran de 839 px.
const VIEWPORT = { top: 64, bottom: 839 };

describe("isTextSilent : la colonne a-t-elle quitte l'ecran utile ?", () => {
  it("la colonne couvre l'ecran : le texte parle", () => {
    expect(isTextSilent({ top: -3096, bottom: 2176 }, VIEWPORT)).toBe(false);
  });

  it("le bas de la colonne est encore visible sous le bandeau : le texte parle", () => {
    expect(isTextSilent({ top: -5000, bottom: 120 }, VIEWPORT)).toBe(false);
  });

  it("le bas de la colonne est passe sous le bandeau : silence", () => {
    expect(isTextSilent({ top: -5000, bottom: 64 }, VIEWPORT)).toBe(true);
    expect(isTextSilent({ top: -5000, bottom: -300 }, VIEWPORT)).toBe(true);
  });

  it("la colonne n'est pas encore entree par le bas : silence", () => {
    expect(isTextSilent({ top: 839, bottom: 9000 }, VIEWPORT)).toBe(true);
  });

  it("une page sans colonne se tait toujours", () => {
    expect(isTextSilent(null, VIEWPORT)).toBe(true);
  });
});

describe("shouldStrike : la frappe part au midi, dans un silence, une fois", () => {
  const ready = { armed: true, reducedMotion: false, ignite: 0.9, textSilent: true };

  it("armee, au midi, dans le silence : elle part", () => {
    expect(shouldStrike(ready)).toBe(true);
  });

  it("au midi mais le texte est a l'ecran : elle attend", () => {
    expect(shouldStrike({ ...ready, textSilent: false })).toBe(false);
  });

  it("dans le silence mais avant le midi : elle attend", () => {
    expect(shouldStrike({ ...ready, ignite: NOON_THRESHOLD })).toBe(false);
  });

  it("deja partie (desarmee) : plus jamais dans la visite", () => {
    expect(shouldStrike({ ...ready, armed: false })).toBe(false);
  });

  it("en mouvement reduit : jamais", () => {
    expect(shouldStrike({ ...ready, reducedMotion: true })).toBe(false);
  });

  it("ne mesure le texte que quand le reste est pret (le silence est lu paresseusement)", () => {
    let reads = 0;
    const textSilent = () => {
      reads++;
      return true;
    };
    shouldStrike({ ...ready, armed: false, textSilent });
    shouldStrike({ ...ready, ignite: 0.2, textSilent });
    expect(reads).toBe(0);
    expect(shouldStrike({ ...ready, textSilent })).toBe(true);
    expect(reads).toBe(1);
  });
});
