import { describe, expect, it } from "vitest";
import { blocsDeTexte } from "./blocs-de-texte";

describe("blocsDeTexte", () => {
  it("une ligne vide sépare deux paragraphes", () => {
    expect(blocsDeTexte("Un.\n\nDeux.")).toEqual([{ paragraphe: "Un." }, { paragraphe: "Deux." }]);
  });

  it("des lignes qui commencent par un tiret font une liste, et la phrase qui les annonce reste un paragraphe", () => {
    expect(blocsDeTexte("Connues :\n- la première ;\n- la seconde.\n\nFin.")).toEqual([
      { paragraphe: "Connues :" },
      { liste: ["la première ;", "la seconde."] },
      { paragraphe: "Fin." },
    ]);
  });

  it("un texte sans saut reste un seul paragraphe, et les blancs autour disparaissent", () => {
    expect(blocsDeTexte("  Seul.  ")).toEqual([{ paragraphe: "Seul." }]);
    expect(blocsDeTexte("")).toEqual([]);
  });

  it("un tiret au milieu d'une phrase ne fait pas de liste", () => {
    expect(blocsDeTexte("Nord - Sud.")).toEqual([{ paragraphe: "Nord - Sud." }]);
  });
});
