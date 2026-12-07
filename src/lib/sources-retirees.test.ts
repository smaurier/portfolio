import { describe, expect, it } from "vitest";
import fr from "../dictionaries/fr.json";
import en from "../dictionaries/en.json";
import es from "../dictionaries/es.json";

/**
 * CE QUE LE SITE NE DIT PLUS (07/12/2026).
 *
 * Audit des sources du 07/12, pendant le mois ou Mexicolore fait du site
 * son « Link of the Month » : des enseignants le lisent, en anglais. Six
 * affirmations publiques etaient fausses ou plus fortes que les sources, et
 * elles avaient ete ecrites avec soin. C'est ce qui rend le retour probable :
 * une session future qui reprend un vieux brouillon, une traduction refaite
 * depuis une note, et la formule revient.
 *
 * Chaque formule retiree garde ici sa raison. Les sources sont dans
 * `docs/da/nord-sources.md`, `ouest-sources.md` et `est-sources.md`.
 */

const RETIREES: { raison: string; fr: string; en: string; es: string }[] = [
  {
    raison: "Le compte a neuf strates vient du Codex Vaticanus A seul ; Sahagun nomme quatre lieux (Florence III, f. 25v-26v)",
    fr: "selon Sahagún (livre III) et le Codex Vaticanus A",
    en: "according to Sahagún (book III) and the Codex Vaticanus A",
    es: "según Sahagún (libro III) y el Códice Vaticano A",
  },
  {
    raison: "Le Mictlan finit sur « complete disappearance » (Florence III, f. 26v) : le repos est de la vulgarisation",
    fr: "le lieu du repos",
    en: "the place of rest",
    es: "el lugar del reposo",
  },
  {
    raison: "Temiminaloyan : « shot with arrows » (Bierhorst) ; les mains invisibles sont de la vulgarisation",
    fr: "mains invisibles",
    en: "invisible hands",
    es: "manos invisibles",
  },
  {
    raison: "Le cempasuchil guide des morts n'est atteste que par la vulgarisation et la couche coloniale",
    fr: "pont entre les vivants et Mictlán",
    en: "bridge between the living and Mictlán",
    es: "puente entre los vivos y Mictlán",
  },
  {
    raison: "Idem : la fleur des ofrendas d'aujourd'hui, pas un rite prehispanique",
    fr: "la fleur qui guide les morts",
    en: "the flower that guides the dead",
    es: "la flor que guía a los muertos",
  },
  {
    raison: "La litiere de plumes de quetzal n'est confirmee par aucun folio relu : elle est notre lecture, pas un fait atteste",
    fr: "Ce qui est attesté : la litière",
    en: "What is attested: the litter",
    es: "Lo atestiguado: las andas",
  },
  {
    raison: "Le soleil immobile pousse par le vent est raconte par Sahagun (livre VII) ; les dards de Tlahuizcalpantecuhtli, par la Leyenda de los Soles (est-sources.md)",
    fr: "La Leyenda de los Soles raconte qu'à Teotihuacan",
    en: "The Leyenda de los Soles tells that at Teotihuacan",
    es: "La Leyenda de los Soles cuenta que en Teotihuacan",
  },
];

const DICOS = { fr, en, es } as const;

describe("les formulations retirees le 07/12 ne reviennent pas", () => {
  for (const langue of ["fr", "en", "es"] as const) {
    const texte = JSON.stringify(DICOS[langue]);
    for (const r of RETIREES) {
      it(`${langue} : « ${r[langue]} » (${r.raison})`, () => {
        expect(texte.includes(r[langue])).toBe(false);
      });
    }
  }
});
