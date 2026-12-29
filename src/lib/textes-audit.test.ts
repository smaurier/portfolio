import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import fr from "../dictionaries/fr.json";
import en from "../dictionaries/en.json";
import es from "../dictionaries/es.json";
import { AUTHOR_LINKEDIN } from "./seo";

/**
 * LES TEXTES DE L'AUDIT DU 22/12, TRANCHÉS LE 28/12 (issues #268 à #297,
 * points 3 et 6 du point par point). Chaque bloc garde une décision : la
 * faute ne revient pas, le choix tient dans les trois langues.
 */
type Dico = typeof fr;
function chaines(o: unknown, chemin = ""): [string, string][] {
  if (typeof o === "string") return [[chemin, o]];
  if (o && typeof o === "object") return Object.entries(o).flatMap(([k, v]) => chaines(v, chemin ? `${chemin}.${k}` : k));
  return [];
}
const DICOS = { fr, en, es } as const;
const ou = (d: unknown, motif: RegExp, sauf: RegExp = /^$/) =>
  chaines(d).filter(([cle, t]) => motif.test(t) && !sauf.test(cle)).map(([cle]) => cle);

function fichiers(dossier: string): string[] {
  return readdirSync(dossier).flatMap((n) => {
    const p = join(dossier, n);
    return statSync(p).isDirectory() ? fichiers(p) : /\.(tsx?|json)$/.test(n) ? [p] : [];
  });
}
const SRC = join(process.cwd(), "src");

describe("#288 une seule adresse LinkedIn", () => {
  it("la bonne (corrigée le 22/07 : smaurier), et nulle part en dur hors de lib/seo", () => {
    expect(AUTHOR_LINKEDIN).toBe("https://www.linkedin.com/in/smaurier/");
    const enDur = fichiers(SRC).filter((f) => !f.endsWith(join("lib", "seo.ts")) && !f.endsWith(".test.ts") && /linkedin\.com\/in\//.test(readFileSync(f, "utf8")));
    expect(enDur).toEqual([]);
    // Il lit tout `src` : 5 s ne suffisent pas quand une suite e2e tourne a
    // cote (29/12, deux poussees refusees pour un depassement de temps, vert seul).
  }, 20_000);
});

describe("#297 noms propres et crédits", () => {
  it("LinkedIn et GitHub portent leur casse dans l'en-tête", () => {
    const entete = readFileSync(join(SRC, "app", "components", "header.tsx"), "utf8");
    expect(entete).not.toMatch(/>\s*linkedin\s*</);
    expect(entete).not.toMatch(/>\s*github\s*</);
  });
  it.each(Object.entries(DICOS))("%s : la licence de la police a son nom, le code n'est pas en clair", (_l, d) => {
    expect(ou(d.credits, /SIL Open Font (licence|license)\b|licence SIL Open Font|licencia SIL Open Font/)).toEqual([]);
    expect(ou(d.credits, /`/)).toEqual([]);
  });
  it("le Radar ne se glose plus « business intelligence »", () => {
    expect(en.projets.radar.title).not.toMatch(/business intelligence/i);
  });
});

describe("#290 un seul nom pour la bête", () => {
  it("venado en espagnol, stag en anglais (le signe du calendrier garde « Deer »)", () => {
    expect(ou(es, /ciervo/i)).toEqual([]);
    expect(ou(en, /\bdeer\b/i, /^codex\.tonalpohualli\./)).toEqual([]);
    expect(es.home.chapters[0].line).not.toMatch(/Pastorea/);
  });
});

describe("#291 l'espagnol sans calques", () => {
  it("ni anglicismes, ni calques, ni masculin par défaut", () => {
    expect(ou(es, /\bcheap\b|\bembers\b|cursor custom|carta gráfica|Sitios vitrina|Posicionamiento raro|Retroalimentación|Estás orientado/)).toEqual([]);
    expect(es.memoire.entries[0].text).toContain("Retirada en lugar de ajustarla");
    expect(es.memoire.entries[5].text).toContain("Sustituida");
  });
});

describe("#292 l'anglais", () => {
  it("les tournures relevées ne reviennent pas", () => {
    expect(ou(en, /Scroll down the tale|photothèque|16px as at 2m/)).toEqual([]);
  });
});

describe("#293 Itztlacoliuhqui est le gel, pas le cerf", () => {
  it.each(Object.entries(DICOS))("%s", (_l, d) => {
    expect((d as Dico).common.sceneDescriptions.dore).not.toMatch(/Itztlacoliuhqui, (le cerf|the stag|el venado)/);
  });
});

describe("#294 le français, et le point médian réservé aux noms et aux pauses", () => {
  it("les fautes relevées ne reviennent pas, et personne n'est accordé au masculin", () => {
    expect(ou(fr, /neo-grotesque|builder|trainée|coupure sec|planes triangulaires/)).toEqual([]);
    expect(ou(fr, /\btu es (tourné|resté|entré|venu)\b/i)).toEqual([]);
  });
  it.each(Object.entries(DICOS))("%s : pas de point médian au milieu d'une phrase de prose", (_l, d) => {
    const fautes = chaines(d)
      .filter(([, t]) => t.length > 80)
      .filter(([, t]) => / · /.test(t.replace(/Teyol[ií]a · (Mémoire|Memory|Memoria)/g, "")))
      .map(([cle]) => cle);
    expect(fautes).toEqual([]);
  });
});

describe("#295 les noms nahuatl suivent le lexique de lib/nahuatl", () => {
  it.each(Object.entries(DICOS))("%s : Xolotl, Quetzalcoatl, Tlaloc, sans accent espagnol", (_l, d) => {
    expect(ou(d, /Xólotl|Quetzalcóatl|Tláloc/)).toEqual([]);
  });
});

describe("#296 la confidentialité ne se contredit plus", () => {
  it.each(Object.entries(DICOS))("%s : « aucune donnée PERSONNELLE »", (_l, d) => {
    expect((d as Dico).confidentialite.sections[0].text).toMatch(/personnelle|personal/);
  });
});

describe("#268 et #269 les libellés", () => {
  it("le miroir se dit comme un geste, en anglais et en espagnol", () => {
    expect(en.common.theme.toDark).not.toMatch(/^Turn the mirror:/);
    expect(es.common.theme.toDark).not.toMatch(/^Voltear el espejo:/);
  });
  it.each(Object.entries(DICOS))("%s : le mode texte n'a qu'un nom, celui de la truelle", (_l, d) => {
    expect(ou(d, /mode récit|reading mode|modo relato/i)).toEqual([]);
  });
});

describe("#271 et #272 le métier et le parcours", () => {
  it("l'accueil dit le métier dès la première carte", () => {
    expect(fr.home.heroLigne).toMatch(/développeur frontend/);
    expect(en.home.heroLigne).toMatch(/frontend developer/);
    expect(es.home.heroLigne).toMatch(/desarrollador frontend/);
  });
  it("Projets dit l'ancienneté et où lire le parcours", () => {
    expect(fr.projets.intro).toMatch(/dix ans/);
    expect(en.projets.intro).toMatch(/ten years/);
    expect(es.projets.intro).toMatch(/diez años/);
    for (const d of [fr, en, es]) expect(d.projets.intro).toMatch(/LinkedIn/);
  });
});

describe("#275 la fiche du Radar", () => {
  it.each(Object.entries(DICOS))("%s : elle repère des entreprises, elle ne raconte pas une recherche d'emploi", (_l, d) => {
    const r = (d as Dico).projets.radar;
    expect(`${r.context} ${r.detail.narrative[0].text}`).not.toMatch(/Chercher un poste|veille emploi|job search|Applying to|Buscar empleo/);
  });
});
