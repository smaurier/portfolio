import type { DirectionKey } from "./direction";
import { pageKeys, slugs, type PageKey } from "./routes";

/**
 * La direction d'un chemin (28/08, descendue de use-current-direction le
 * 13/12 pour servir aussi le retour d'un visiteur, O3). Mapping (Codex
 * Nahual, section 03) : racine locale = jade (Centre), Services = dore (Est),
 * Projets = turquoise (Sud), Contact = cendre (Ouest), Memoire = obsidienne
 * (Nord) ; jade pour tout chemin non reconnu.
 */
const DIRECTION_BY_KEY: Record<PageKey, DirectionKey> = {
  services: "dore",
  projets: "turquoise",
  contact: "cendre",
  memoire: "obsidienne",
  codex: "jade",
  mentionsLegales: "jade",
  planDuSite: "jade",
  accessibilite: "jade",
  confidentialite: "jade",
  credits: "jade",
};

export function directionDuChemin(pathname: string | null): DirectionKey {
  if (!pathname) return "jade";
  if (/^\/[a-z]{2}\/?$/i.test(pathname)) return "jade";
  const match = pathname.match(/^\/[a-z]{2}\/([^/?#]+)/i);
  if (!match) return "jade";
  const slug = match[1];
  for (const key of pageKeys) {
    for (const locale of ["fr", "en", "es"] as const) {
      if (slugs[key][locale] === slug) return DIRECTION_BY_KEY[key];
    }
  }
  return "jade";
}
