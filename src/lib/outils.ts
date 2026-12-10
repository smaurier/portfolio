import type { SceneAction } from "./scene-controls";

/**
 * LES OUTILS DANS UN TIROIR (09/12, E4, choix de Sylvain sur planche : A, le
 * tiroir qui monte, partout ; « Figer » dehors).
 *
 * Le panel de visiteurs ne savait pas lire huit ronds sans nom, et sur
 * telephone la colonne prenait la moitie de la hauteur. Un seul bouton
 * « Outils » ouvre un tiroir ou chaque outil porte son nom, ecrit. Un seul
 * reste dehors : figer la scene, le moyen d'arreter le mouvement (WCAG
 * 2.2.2), qui doit se voir sans chercher.
 *
 * Pur : le rangement seulement. Le composant (outils-tiroir.tsx) rend.
 */
export type Outil = SceneAction | "traces";

/** Les outils qui restent hors du tiroir. */
export const OUTILS_DEHORS: readonly Outil[] = ["pause"];

/** Range les outils, dans leur ordre : dehors, et dans le tiroir. */
export function rangerOutils<T extends { action: Outil }>(outils: readonly T[]): { dehors: T[]; tiroir: T[] } {
  const dehors = outils.filter((o) => OUTILS_DEHORS.includes(o.action));
  const tiroir = outils.filter((o) => !OUTILS_DEHORS.includes(o.action));
  return { dehors, tiroir };
}
