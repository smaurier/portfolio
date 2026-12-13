import type { DirectionKey } from "./direction";
import { directionDuChemin } from "./direction-du-chemin";
import type { LastVisit } from "./instant-link";

/**
 * LE RETOUR D'UN VISITEUR CONNU : DIRE DEPUIS QUAND (13/12, O3). Le site
 * garde la derniere visite (page, moment de l'arc, heure) et, sur l'accueil,
 * propose de reprendre ou l'on etait. Il dit maintenant depuis quand, et ou :
 * « Hier, tu marchais au Nord. » La memoire est le theme meme du Nord (« ce
 * qui a voyage jusqu'ici ne s'efface pas ») ; le site s'en souvient aussi.
 *
 * LA PHRASE EST UN BROUILLON (dans la voix de Sylvain, a relire avant toute
 * mise en ligne). Pur : l'heure et la langue en entree.
 */
export type Langue = "fr" | "en" | "es";

const MINUTE = 60_000;
const HEURE = 60 * MINUTE;
const JOUR = 24 * HEURE;

/** « hier », « avant-hier », « il y a 3 jours », « il y a 2 heures » : le format relatif de la langue, majuscule en tete. */
export function depuisQuand(maintenant: number, at: number, langue: Langue): string {
  const ecart = Math.max(0, maintenant - at);
  const rtf = new Intl.RelativeTimeFormat(langue, { numeric: "auto" });
  const texte =
    ecart < HEURE
      ? rtf.format(-Math.max(1, Math.round(ecart / MINUTE)), "minute")
      : ecart < JOUR
        ? rtf.format(-Math.round(ecart / HEURE), "hour")
        : rtf.format(-Math.round(ecart / JOUR), "day");
  return texte.charAt(0).toLocaleUpperCase(langue) + texte.slice(1);
}

const LIEU: Record<Langue, Record<DirectionKey, string>> = {
  fr: { jade: "au Centre", dore: "à l'Est", turquoise: "au Sud", cendre: "à l'Ouest", obsidienne: "au Nord" },
  en: { jade: "at the Center", dore: "in the East", turquoise: "in the South", cendre: "in the West", obsidienne: "in the North" },
  es: { jade: "por el Centro", dore: "por el Este", turquoise: "por el Sur", cendre: "por el Oeste", obsidienne: "por el Norte" },
};

export function ouTuEtais(direction: DirectionKey, langue: Langue): string {
  return LIEU[langue][direction];
}

const PHRASE: Record<Langue, (depuis: string, lieu: string) => string> = {
  fr: (depuis, lieu) => `${depuis}, tu marchais ${lieu}.`,
  en: (depuis, lieu) => `${depuis}, you were walking ${lieu}.`,
  es: (depuis, lieu) => `${depuis}, caminabas ${lieu}.`,
};

/** La phrase de la bulle de reprise : depuis quand, et ou. */
export function phraseDuRetour(visite: LastVisit, maintenant: number, langue: Langue): string {
  return PHRASE[langue](depuisQuand(maintenant, visite.at, langue), ouTuEtais(directionDuChemin(visite.path), langue));
}
