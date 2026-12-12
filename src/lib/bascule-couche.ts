import type { Couche } from "./couche";

/**
 * LA BASCULE ENTRE LES COUCHES (K5, 12/12/2026). Design :
 * docs/superpowers/specs/2026-11-02-trois-couches-design.md, section 5.
 * Pure : elle dit ce que l'on voit pendant le passage, le composant le pose.
 *
 *  - De la scene a l'amatl : la scene rend une image, qu'on fige au-dessus
 *    de la planche, puis qu'on degage (un degagement, pas un fondu : le geste
 *    est une fouille). Le contexte WebGL est libere au demontage du canvas.
 *  - De l'amatl a la scene : la planche reste au-dessus le temps que la
 *    scene se pose, puis se degage a son tour.
 *  - Vers la parole, ou depuis elle : le mode recit a deja son passage.
 *  - Sous mouvement reduit : aucune morph, bascule directe.
 */
export type Passage = "image" | "planche" | null;

export function passage(de: Couche, vers: Couche, reduit: boolean): Passage {
  if (reduit || de === vers) return null;
  if (de === "scene" && vers === "amatl") return "image";
  if (de === "amatl" && vers === "scene") return "planche";
  return null;
}

/** La duree du degagement, en millisecondes ; la planche attend que la scene se pose avant le sien. */
export const DUREE_DEGAGEMENT = 1100;
export const ATTENTE_SCENE = 1200;
