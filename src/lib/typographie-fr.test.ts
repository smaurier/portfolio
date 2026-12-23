import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * LES ESPACES INSECABLES DU FRANCAIS (23/12, issue #289, TXT-09). Le
 * dictionnaire francais n'en avait aucune : deux-points, points
 * d'interrogation et guillemets pouvaient tomber en debut de ligne. La regle
 * typographique : une insecable (U+00A0) avant « : » et a l'interieur des
 * guillemets, une fine insecable (U+202F) avant « ; », « ? » et « ! ».
 */
function textes(v: unknown): string[] {
  if (typeof v === "string") return [v];
  if (Array.isArray(v)) return v.flatMap(textes);
  if (v && typeof v === "object") return Object.values(v).flatMap(textes);
  return [];
}

const valeurs = textes(JSON.parse(readFileSync(join(process.cwd(), "src", "dictionaries", "fr.json"), "utf8")));

describe("typographie du francais", () => {
  it("aucune espace simple avant les signes doubles ni dans les guillemets", () => {
    const fautes = valeurs.filter((v) => / [:;?!»]|« /.test(v)).map((v) => v.slice(0, 60));
    expect(fautes).toEqual([]);
  });

  it("les insecables sont les bonnes : U+00A0 avant « : » et dans les guillemets, U+202F avant ; ? !", () => {
    const fautes = valeurs.filter((v) => / :| [;?!]|« | »/.test(v)).map((v) => v.slice(0, 60));
    expect(fautes).toEqual([]);
  });
});
