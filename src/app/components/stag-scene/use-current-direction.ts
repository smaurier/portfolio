"use client";

import { usePathname } from "next/navigation";
import { directionDuChemin } from "@/lib/direction-du-chemin";
import type { DirectionKey } from "./direction-colors";
// La rampe des fondus a la bascule (12/12, lib/rampe-traversee) : la direction et l'instant ou elle change.
import { useNoterBascule } from "./bascule-store";
export { alphaTraversee } from "./bascule-store";

/**
 * Hook client qui dérive la direction cardinale courante depuis le
 * pathname (28/08 refactor Phase A). Utilisé par PersistentScene pour
 * animer les couleurs de la scène 3D en douceur (lerp) au changement
 * de page : la scène persiste, seule la palette évolue.
 *
 * Mapping (Codex Nahual section 03) :
 *  - Racine locale (/fr, /en, /es) = jade (Centre)
 *  - Services = dore (Est)
 *  - Projets = turquoise (Sud)
 *  - Contact = cendre (Ouest)
 *  - Memoire = obsidienne (Nord)
 *
 * Fallback jade si pathname non reconnu (404, edge cases).
 */

export function useCurrentDirection(): DirectionKey {
  const direction = directionDuChemin(usePathname());
  useNoterBascule(direction);
  return direction;
}
