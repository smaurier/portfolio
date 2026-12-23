import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * UNE SEULE ORTHOGRAPHE ANGLAISE, L'AMERICAINE (23/12, issue #292, TXT-13).
 * L'anglais melait « center » et « centre », « color » et « colour »,
 * « specialising » et « Specialized ». L'americain dominait : il l'emporte.
 * Les formes britanniques relevees ne reviennent plus.
 */
const BRITANNIQUES = /\b(?:[Cc]entre[sd]?|(?:re)?colour(?:ed|s)?|travell(?:ed|ing)|specialis(?:ing|ed)|vectoris(?:ed|ing)|honour(?:ed|s)?|licence|modell(?:ed|ing))\b/g;

// Le dictionnaire anglais, et la seule ligne anglaise de la 404 (ses lignes
// francaise et espagnole disent « Centre » et « Centro », a bon droit).
const ligneAnglaise404 = readFileSync(join(process.cwd(), "src", "app", "[locale]", "not-found.tsx"), "utf8")
  .split(/\r?\n/)
  .filter((l) => l.includes('lang: "en"'))
  .join(" ");
const sources = [readFileSync(join(process.cwd(), "src", "dictionaries", "en.json"), "utf8"), ligneAnglaise404];

describe("orthographe de l'anglais", () => {
  it("aucune forme britannique", () => {
    const trouvees = sources.flatMap((s) => s.match(BRITANNIQUES) ?? []);
    expect(trouvees).toEqual([]);
  });
});
