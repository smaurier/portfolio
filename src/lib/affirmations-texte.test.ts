import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import fr from "../dictionaries/fr.json";
import en from "../dictionaries/en.json";
import es from "../dictionaries/es.json";

/**
 * CE QUE LE SITE AFFIRME, IL DOIT POUVOIR LE MONTRER (28/12, audit du 22/12).
 *
 * Le site d'un développeur qui vend de l'accessibilité se lit avec axe et
 * avec le RGAA à la main : chaque affirmation qu'un visiteur peut démentir
 * en deux minutes coûte plus que le silence. Sept phrases ont été retirées
 * ou réécrites : un titre d'« auditeur RGAA », une conformité « par
 * construction » sans audit, « il fonctionne pour tout le monde », des
 * chiffres qui ne se vérifient pas ou qui périment (283 tests, 3 prospects,
 * divisé par 3, couverture > 80 %) et le sigle d'un employeur.
 *
 * La déclaration d'accessibilité suit le modèle imposé
 * (accessibilite.numerique.gouv.fr/obligations/declaration-accessibilite/,
 * lu le 28/12) : l'état de conformité sous l'une des trois formes, « non
 * conforme » tant qu'aucun audit n'existe, et les trois voies de recours
 * vers le Défenseur des droits.
 */
function chaines(o: unknown, chemin = ""): [string, string][] {
  if (typeof o === "string") return [[chemin, o]];
  if (o && typeof o === "object") return Object.entries(o).flatMap(([k, v]) => chaines(v, chemin ? `${chemin}.${k}` : k));
  return [];
}

const RETIREES: [string, RegExp][] = [
  ["un titre d'auditeur", /auditeur RGAA|accessibility auditor|auditor de accesibilidad/i],
  ["une conformité sans audit", /par construction|by construction|por construcción|Conformité WCAG|WCAG 2\.2 compliance|Conformidad WCAG/i],
  ["la preuve par tout le monde", /fonctionne pour tout le monde|It works for everyone|Que funciona para todos/i],
  ["un chiffre invérifiable", /283 tests|coverage > 80|cobertura superior al 80|3 prospect|divisé par 3|divided by 3|cut by 3|dividido por 3/i],
  ["le sigle d'un employeur", /mission LR|LR mission|misión LR/i],
  ["un examen daté", /octobre 2026|October 2026|octubre de 2026/i],
];

const MANIFESTE = readFileSync(new URL("../app/manifest.ts", import.meta.url), "utf8");

describe.each([["fr", fr], ["en", en], ["es", es]] as const)("%s : ce que le site affirme", (_langue, dico) => {
  it.each(RETIREES)("ne dit plus %s", (_nom, motif) => {
    const trouvees = chaines(dico).filter(([, texte]) => motif.test(texte)).map(([cle]) => cle);
    expect(trouvees).toEqual([]);
  });

  it("déclare un état de conformité sous une forme légale : non conforme, faute d'audit", () => {
    const etat = dico.accessibilite.sections[0].text;
    expect(etat).toMatch(/\bnon conforme\b|\bnon-compliant\b|\bno conforme\b/);
    expect(etat).not.toMatch(/totalement conforme|partiellement conforme|fully compliant|partially compliant|totalmente conforme|parcialmente conforme/);
  });

  it("donne les trois voies de recours vers le Défenseur des droits", () => {
    const tout = dico.accessibilite.sections
      .flatMap((s: { text: string; links?: { href: string }[] }) => [s.text, ...(s.links ?? []).map((l) => l.href)])
      .join("\n");
    expect(tout).toContain("https://www.defenseurdesdroits.fr/nous-contacter-355");
    expect(tout).toContain("https://www.defenseurdesdroits.fr/carte-des-delegues");
    expect(tout).toContain("Libre réponse 71120");
    expect(tout).toMatch(/75342\sParis\sCEDEX\s07/);
  });

  it("vise la version en vigueur du RGAA, la 4.1.2", () => {
    expect(dico.accessibilite.intro).toContain("4.1.2");
  });
});

describe("le manifeste", () => {
  it("ne dit plus auditeur", () => {
    expect(MANIFESTE).not.toMatch(/auditeur RGAA/i);
  });
});
