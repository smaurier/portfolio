import type { DirectionKey } from "@/lib/direction";
import { lireBascule } from "./bascule-store";

/**
 * L'INSTANT « PRET » D'UNE ARRIVEE, PARTAGE PAR TOUS SES MONDES (21/12,
 * temps 2, lib/depart-du-monde).
 *
 * Le premier monde de la destination qui se montre (sa chauffe faite, ou
 * son secours) note l'instant ; les autres le lisent. Leurs rangs comptent
 * donc depuis le meme zero : c'est ce qui fait de leurs sorties de terre un
 * seul geste, au lieu d'une horloge par monde. Une nouvelle visite (une
 * bascule de route, `bascule-store`) repart a zero, meme vers une direction
 * deja vue.
 */
let direction: DirectionKey | null = null;
let visite = Number.NaN;
let depuis = 0;

export function noterArrivee(d: DirectionKey, maintenant: number, bascule: number = lireBascule()): number {
  if (d !== direction || bascule !== visite) {
    direction = d;
    visite = bascule;
    depuis = maintenant;
  }
  return depuis;
}
