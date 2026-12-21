/**
 * L'ETAT VIVANT DE LA CHAUFFE (21/12, lib/verite-pret).
 *
 * Ecrit a chaque image par ShaderWarmup (dans le Canvas), lu par le voile
 * (RevealTrigger, hors du Canvas, donc sans contexte React commun) : un etat
 * de module, comme foyer-store. `pret` dit que tout ce qui sera vu est
 * compile et rendu a sa couche ; `battements` compte les images de la
 * chauffe, pour distinguer une chauffe lente d'une chauffe arretee.
 *
 * Les abonnes ne sont prevenus que quand `pret` change : les battements
 * changent a chaque image et ne reveillent personne.
 */
export type EtatChauffe = { readonly pret: boolean; readonly battements: number };

let etat: EtatChauffe = { pret: false, battements: 0 };
const abonnes = new Set<() => void>();

export function lireChauffe(): EtatChauffe {
  return etat;
}

/** Une image de la chauffe : son verdict du moment. */
export function noterChauffe(pret: boolean): void {
  const change = pret !== etat.pret;
  etat = { pret, battements: etat.battements + 1 };
  if (change) for (const f of abonnes) f();
}

/** La chauffe s'en va (Canvas demonte) : plus rien n'est pret. */
export function oublierChauffe(): void {
  noterChauffe(false);
}

export function abonnerChauffe(f: () => void): () => void {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
}
