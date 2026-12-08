import { describe, expect, it } from "vitest";
import fr from "../dictionaries/fr.json";
import en from "../dictionaries/en.json";
import es from "../dictionaries/es.json";

/**
 * LA CERTIFICATION NE SE DATE PAS, ET NE S'AFFIRME PAS (08/12).
 *
 * Trouve en relisant les textes de l'accueil pour E8 : douze phrases, quatre
 * par langue (Services, Nuada, Codex, declaration d'accessibilite),
 * annoncaient encore « l'examen du 23 octobre 2026 » comme a venir, ou la
 * certification « en octobre 2026 ». Une date d'examen dans un texte public
 * se perime le lendemain, sans que rien ne le signale. Decision de Sylvain :
 * « en preparation », sans date.
 *
 * Oracles, sur toutes les chaines des trois dictionnaires :
 *  - une phrase qui parle de la certification ne porte pas d'annee ;
 *  - aucune ne dit que Sylvain est certifie.
 */
function chaines(o: unknown, chemin = ""): [string, string][] {
  if (typeof o === "string") return [[chemin, o]];
  if (o && typeof o === "object") return Object.entries(o).flatMap(([k, v]) => chaines(v, chemin ? `${chemin}.${k}` : k));
  return [];
}

const PHRASES = /[^.!?]+[.!?]?/g;

describe.each([["fr", fr], ["en", en], ["es", es]] as const)("%s : la certification", (_langue, dico) => {
  it("ne porte jamais de date", () => {
    const datees = chaines(dico).flatMap(([cle, texte]) =>
      (texte.match(PHRASES) ?? []).filter((p) => /certifi|access42/i.test(p) && /\b20\d{2}\b/.test(p)).map((p) => `${cle} : ${p.trim()}`),
    );
    expect(datees).toEqual([]);
  });

  it("ne s'affirme jamais obtenue", () => {
    const affirmees = chaines(dico).filter(([, texte]) => /\bcertifiée?s?\b|\bcertified\b|\bcertificad[oa]s?\b/i.test(texte)).map(([cle]) => cle);
    expect(affirmees).toEqual([]);
  });
});
