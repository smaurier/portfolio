/**
 * LA LIGNE DE SEUIL SUIT LA FACE (10/12, L3, choix de Sylvain : A).
 *
 * Le miroir suit le mode de l'utilisateur (07/12) : face sombre, la nuit dans
 * toutes les directions. Une ligne qui nomme une heure du jour (le Sud,
 * « le midi ») a donc sa version de nuit ; les autres n'en ont pas besoin et
 * gardent leur ligne unique.
 */
import type { Theme } from "./theme";

export type SeuilsNuit<D extends string> = Partial<Record<D, string>>;

/** La ligne de nuit d'une direction, s'il y en a une. */
export function seuilNuit<D extends string>(nuits: SeuilsNuit<D> | undefined, direction: D): string | undefined {
  return nuits?.[direction] || undefined;
}

/** La ligne a dire sous cette face : la nuit quand elle existe et que la face est sombre. */
export function seuilDeLaFace(jour: string, nuit: string | undefined, face: Theme): string {
  return face === "dark" && nuit ? nuit : jour;
}
