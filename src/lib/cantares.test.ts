import { describe, expect, it } from "vitest";
import { cantarFor, editionUrlFor } from "./cantares";

const DIRECTIONS = ["jade", "dore", "turquoise", "cendre", "obsidienne"] as const;

const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 };
function romanToNumber(r: string): number {
  let total = 0;
  for (let i = 0; i < r.length; i++) {
    const value = ROMAN[r[i]];
    const next = ROMAN[r[i + 1]] ?? 0;
    total += value < next ? -value : value;
  }
  return total;
}

describe("les cantares (M4, 11/09)", () => {
  it("un chant par direction, avec ses trois couches et sa reference", () => {
    for (const dir of DIRECTIONS) {
      const c = cantarFor(dir);
      expect(c.nahuatl.length, `${dir} : nahuatl`).toBeGreaterThan(0);
      expect(c.es.length, `${dir} : espagnol`).toBeGreaterThan(0);
      expect(c.fr.length, `${dir} : francais`).toBeGreaterThan(0);
      expect(c.en.length, `${dir} : anglais`).toBeGreaterThan(0);
      expect(c.chant, `${dir} : chant`).toMatch(/^[IVXLC]+$/);
      expect(c.folio, `${dir} : folio`).toMatch(/^\d+[rv](-\d+[rv])?$/);
      expect(c.strophe).toBeGreaterThan(0);
    }
  });

  it("le lien mene au tome de l'edition qui porte le chant, pas au dossier", () => {
    // 13/12/2026 : le lien du site visait le dossier `.../cantares/`, en
    // 404 ; l'edition vit en pages par tome, cm02 (chants I a LIX) et cm03
    // (chants LX a XCII).
    for (const dir of DIRECTIONS) {
      const c = cantarFor(dir);
      const tome = romanToNumber(c.chant) <= 59 ? "cm02" : "cm03";
      expect(editionUrlFor(c), `${dir} : chant ${c.chant}`).toBe(
        `https://historicas.unam.mx/publicaciones/publicadigital/libros/cantares/${tome}.html`,
      );
    }
  });

  it("la strophe 180 du chant XVIII est entiere : son huitieme vers est rendu", () => {
    // 13/12/2026, relue dans l'edition (cm02, f. 12v) : la strophe finit sur
    // « auh yn amo niccentlamitinemiz a ycnopillotl ohuaya », que le site
    // avait coupe. Le « ohuaya » final tombe, comme les autres vocables.
    const c = cantarFor("cendre");
    expect(c.strophe).toBe(180);
    expect(c.nahuatl.at(-1)).toBe("auh yn amo niccentlamitinemiz a ycnopillotl");
    expect(c.es.at(-1)).toBe("¿No por completo daré fin a mi orfandad?");
    expect(c.fr.at(-1)).toBe("Ne mettrai-je pas tout à fait fin à mon orphelinage ?");
    expect(c.en.at(-1)).toBe("Shall I not put a full end to my orphanhood?");
  });

  it("la strophe 10 du chant II est entiere : ses trois derniers vers sont rendus", () => {
    // 13/12/2026, relue dans l'edition (cm02, f. 2r) : la strophe compte huit
    // vers ; le site s'arretait au vent, au cinquieme.
    const c = cantarFor("dore");
    expect(c.strophe).toBe(10);
    expect(c.nahuatl.slice(-3)).toEqual([
      "iniqui nalquixtia in ompa ontlatenehua",
      "in çaquanhuitzitzil",
      "in ilhuicatlitic",
    ]);
    expect(c.es.slice(-3)).toEqual([
      "Paso allá a donde gorjea el colibrí",
      "color de ave zacuan,",
      "en el interior del cielo.",
    ]);
    expect(c.extrait).toBeUndefined();
  });

  it("une strophe trop longue pour la courte citation est donnee comme un extrait", () => {
    // La strophe 1 du chant I compte une vingtaine de vers : le site en cite
    // les cinq premiers, et le dit (« debut de la strophe »).
    expect(cantarFor("jade").extrait).toBe(true);
    for (const dir of ["dore", "turquoise", "cendre", "obsidienne"] as const) {
      expect(cantarFor(dir).extrait, dir).toBeUndefined();
    }
  });

  it("une strophe par page, jamais plus de huit vers : la courte citation", () => {
    for (const dir of DIRECTIONS) {
      const c = cantarFor(dir);
      expect(c.es.length, `${dir}`).toBeLessThanOrEqual(8);
      expect(c.nahuatl.length, `${dir}`).toBeLessThanOrEqual(8);
    }
  });

  it("aucun tiret cadratin, aucun dieu nomme comme present", () => {
    for (const dir of DIRECTIONS) {
      const c = cantarFor(dir);
      const tout = [...c.nahuatl, ...c.es, ...c.fr, ...c.en].join(" ");
      expect(tout, `${dir} : tiret cadratin`).not.toContain("—");
      // Les noms que l'edition traduit par Dios, Dador de la vida, Dueno del
      // cerca y del junto : aucune strophe retenue ne les porte.
      expect(tout, `${dir}`).not.toMatch(/\bDios\b|Dador de la vida|Dueño del cerca|Tloque|Ipalnemohua/i);
    }
  });

  it("les traductions gardent le nombre de vers de l'espagnol, a un pres", () => {
    // Notre FR et notre EN suivent l'espagnol vers a vers ; un ecart d'un
    // vers est tolere (l'edition coupe parfois un vers long en deux).
    for (const dir of DIRECTIONS) {
      const c = cantarFor(dir);
      expect(Math.abs(c.fr.length - c.es.length), `${dir} : fr`).toBeLessThanOrEqual(1);
      expect(Math.abs(c.en.length - c.es.length), `${dir} : en`).toBeLessThanOrEqual(1);
    }
  });
});
