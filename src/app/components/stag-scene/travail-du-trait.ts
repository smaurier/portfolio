import type { Lumiere, Passes } from "@/lib/trait/pinceau";

/**
 * LE TRAVAILLEUR DU TRAIT (30/12/2026). Un seul worker pour la visite, cree
 * a l'avance (trait-de-la-scene) : le creer au choix de la planche ajoutait
 * le chargement de son module au temps du trait.
 */
let travailleur: Worker | null = null;
let suivant = 0;
const attentes = new Map<number, (encre: Uint8ClampedArray | null) => void>();

export function preparerLeTrait(): void {
  if (travailleur || typeof Worker === "undefined") return;
  try {
    travailleur = new Worker(new URL("./trait.worker.ts", import.meta.url));
    travailleur.onmessage = (e: MessageEvent<{ id: number; encre: Uint8ClampedArray }>) => {
      attentes.get(e.data.id)?.(e.data.encre);
      attentes.delete(e.data.id);
    };
    travailleur.onerror = () => {
      attentes.forEach((repondre) => repondre(null));
      attentes.clear();
      travailleur?.terminate();
      travailleur = null;
    };
  } catch {
    travailleur = null;
  }
}

/** Le trait du pinceau tire des passes, hors du fil principal ; null s'il n'a pas pu l'etre. */
export function tirerLeTrait(passes: Passes, lumiere: Lumiere, graine: number): Promise<Uint8ClampedArray | null> {
  preparerLeTrait();
  const t = travailleur;
  if (!t) return Promise.resolve(null);
  const id = ++suivant;
  return new Promise((repondre) => {
    attentes.set(id, repondre);
    const tampons = [passes.ids.buffer, passes.profondeur.buffer, passes.normales.buffer];
    if (passes.herbe) tampons.push(passes.herbe.buffer);
    t.postMessage({ id, passes, lumiere, graine }, tampons as ArrayBuffer[]);
  });
}
