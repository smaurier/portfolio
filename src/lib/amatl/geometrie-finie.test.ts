import { describe, expect, it } from "vitest";
import { cadrageCentre } from "./centre";
import { etatEst } from "./est";
import { etatSud } from "./sud";
import { etatOuest } from "./ouest";
import { etatNord } from "./nord";

/**
 * LA PLANCHE NE CALCULE JAMAIS NaN NI L'INFINI (23/12, issue #254, ROB-12).
 * Avant la mise en page, le cadre mesure 0 pixel de large : la proportion
 * vaut 0 et le cadrage divisait par elle (viewBox « 120.0 -Infinity ... »).
 * Et le progres pouvait arriver NaN. Dix a vingt erreurs console par visite.
 */
function nonFinis(o: unknown, chemin = ""): string[] {
  if (typeof o === "number") return Number.isFinite(o) ? [] : [`${chemin}=${o}`];
  if (o && typeof o === "object") return Object.entries(o).flatMap(([k, v]) => nonFinis(v, `${chemin}.${k}`));
  return [];
}

const PLANCHES = {
  centre: (t: number, a: number) => cadrageCentre(t, a, 0),
  est: (t: number, a: number) => etatEst(t, a, 0, false),
  sud: (t: number, a: number) => etatSud(t, a, 0),
  ouest: (t: number, a: number) => etatOuest(t, a, 0),
  nord: (t: number, a: number) => etatNord(t, a, 0),
};

describe("geometrie finie des planches", () => {
  for (const [nom, etat] of Object.entries(PLANCHES)) {
    it(`${nom} : proportion nulle, infinie ou NaN, progres NaN, tout reste fini`, () => {
      const fautes: string[] = [];
      for (const aspect of [0, Infinity, NaN, 1.6, 0.46]) {
        for (const t of [0, 0.5, 1, NaN]) {
          for (const f of nonFinis(etat(t, aspect))) fautes.push(`aspect ${aspect}, t ${t} : ${f}`);
        }
      }
      expect(fautes).toEqual([]);
    });
  }
});
