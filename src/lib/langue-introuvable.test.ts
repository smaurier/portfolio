import { describe, expect, it } from "vitest";
import { languesAMontrer } from "./langue-introuvable";

/**
 * LA PAGE INTROUVABLE DANS LA LANGUE DE L'ADRESSE (09/12, V2).
 *
 * Elle disait la chose en trois langues a la suite (13/09) : on pensait
 * qu'elle ne pouvait pas connaitre la langue de la route. Or presque toutes
 * les adresses qui y menent commencent par /fr, /en ou /es : un visiteur
 * arrive par un vieux lien /fr/no-flower-sessions et lit trois pages pour
 * une. Une adresse illisible garde les trois : c'etait l'intention.
 */
const LANGUES = ["fr", "en", "es"] as const;

describe("languesAMontrer", () => {
  it("garde la seule langue que l'adresse annonce", () => {
    expect(languesAMontrer("/fr/no-flower-sessions", LANGUES)).toEqual(["fr"]);
    expect(languesAMontrer("/en/old-page", LANGUES)).toEqual(["en"]);
    expect(languesAMontrer("/es/pagina-vieja/mas", LANGUES)).toEqual(["es"]);
  });

  it("garde les trois quand l'adresse ne se lit pas", () => {
    expect(languesAMontrer("/wp-admin/install.php", LANGUES)).toEqual(["fr", "en", "es"]);
    expect(languesAMontrer("/", LANGUES)).toEqual(["fr", "en", "es"]);
    expect(languesAMontrer(null, LANGUES)).toEqual(["fr", "en", "es"]);
  });
});
