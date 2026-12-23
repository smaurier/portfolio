import { useLayoutEffect } from "react";
import type { DirectionKey } from "@/lib/direction";
import { alphaTraverseeA } from "../../../lib/rampe-traversee";

/**
 * L'INSTANT DE LA BASCULE, partage par tous les fondus (lib/rampe-traversee).
 * Note par useCurrentDirection, au commit de React, avant la premiere image
 * ou les fondus voient la nouvelle direction. Idempotent : le premier
 * composant qui voit la nouvelle direction note l'instant, les autres ne
 * font rien. Les fondus le lisent sans cle (certains suivent l'heure, pas
 * la route). La premiere direction (l'arrivee sur le site) n'est pas une
 * bascule.
 */
let directionNotee: DirectionKey | null = null;
let basculeA = Number.NEGATIVE_INFINITY;

export function noterBascule(direction: DirectionKey, maintenant: number = performance.now()): void {
  if (direction === directionNotee) return;
  if (directionNotee !== null) basculeA = maintenant;
  directionNotee = direction;
}

/** L'instant de la derniere bascule (moins l'infini avant la premiere). */
export function lireBascule(): number {
  return basculeA;
}

/** Le pas des traversees a cette image : nul a la bascule, entier au bout de la rampe. */
export function alphaTraversee(maintenant: number = performance.now()): number {
  return alphaTraverseeA(maintenant - basculeA);
}

export function useNoterBascule(direction: DirectionKey): void {
  useLayoutEffect(() => {
    noterBascule(direction);
  }, [direction]);
}
