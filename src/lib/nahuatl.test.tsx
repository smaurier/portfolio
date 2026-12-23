import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { renderWithNahuatl } from "./nahuatl";

/**
 * L'INFOBULLE DE PRONONCIATION, EN FRANCAIS SEULEMENT (23/12, issue #285,
 * TXT-05). La phonetique est une approximation francaise : sur les pages
 * anglaises et espagnoles, « Prononciation : chiou-te-kout-li » etait faux
 * deux fois, par la langue et par la phonetique.
 */
const rendre = (locale?: "fr" | "en" | "es") => renderToStaticMarkup(<>{renderWithNahuatl("Le cerf parle a Xiuhtecuhtli.", locale)}</>);

describe("renderWithNahuatl", () => {
  it("balise le mot nahuatl dans toutes les langues", () => {
    for (const l of ["fr", "en", "es", undefined] as const) expect(rendre(l)).toContain('lang="nah"');
  });

  it("en francais, l'infobulle dit la prononciation", () => {
    expect(rendre("fr")).toContain('title="Prononciation : ');
  });

  it("en anglais, en espagnol ou sans langue, aucune infobulle francaise", () => {
    for (const l of ["en", "es", undefined] as const) expect(rendre(l)).not.toContain("title=");
  });
});
