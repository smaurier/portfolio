import type { Theme } from "@/lib/theme";

/**
 * La part de reflet de la scene (13/09, le miroir fumant, lot 2) : 0 la
 * nuit, 1 dans le miroir, lissee une fois par image par RevealLighting (le
 * rig qui possede l'atmosphere) et lue par les autres machineries (grade,
 * Voie lactee). Meme pattern que frostStore : un objet mute, pas d'etat
 * React a 60 fps.
 *
 * `sauter` (28/12 au soir) : la face vers laquelle la part de reflet doit
 * SAUTER au lieu de s'en approcher, posee par le passage du miroir (le monde
 * change sous la photographie de la transition de vue) ; RevealLighting la
 * consomme a la premiere image ou la scene a pris cette face.
 */
export const refletStore: { k: number; sauter: Theme | null } = { k: 0, sauter: null };

/** Le saut demande vers cette face, consomme une fois (RevealLighting, a la
 *  premiere image ou la scene a pris la face du passage). */
export function consommerSaut(theme: Theme): boolean {
  if (refletStore.sauter !== theme) return false;
  refletStore.sauter = null;
  return true;
}
