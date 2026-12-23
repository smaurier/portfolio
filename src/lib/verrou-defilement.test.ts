import { describe, expect, it } from "vitest";
import { creerVerrou } from "./verrou-defilement";

function espion() {
  const journal: string[] = [];
  const verrouiller = creerVerrou(() => {
    journal.push("pose");
    return () => journal.push("leve");
  });
  return { journal, verrouiller };
}

describe("verrou-defilement", () => {
  it("une boite : pose a l'ouverture, leve a la fermeture", () => {
    const { journal, verrouiller } = espion();
    const liberer = verrouiller();
    expect(journal).toEqual(["pose"]);
    liberer();
    expect(journal).toEqual(["pose", "leve"]);
  });

  it("deux boites qui se chevauchent : la page se libere a la derniere fermeture", () => {
    const { journal, verrouiller } = espion();
    const a = verrouiller();
    const b = verrouiller();
    a();
    expect(journal).toEqual(["pose"]);
    b();
    expect(journal).toEqual(["pose", "leve"]);
  });

  it("une liberation repetee ne compte qu'une fois", () => {
    const { journal, verrouiller } = espion();
    const a = verrouiller();
    const b = verrouiller();
    a();
    a();
    expect(journal).toEqual(["pose"]);
    b();
    expect(journal).toEqual(["pose", "leve"]);
  });

  it("se reverrouille apres une liberation complete", () => {
    const { journal, verrouiller } = espion();
    verrouiller()();
    verrouiller();
    expect(journal).toEqual(["pose", "leve", "pose"]);
  });
});
