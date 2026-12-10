/**
 * L'ETOILE DU MATIN ET LE LISERE D'AUBE DE L'EST (10/12, PH1, choix de
 * Sylvain : A).
 *
 * En face sombre, le ciel de l'Est etait un aplat noir : le Centre a sa Voie
 * lactee, le Sud ses quatre cents etoiles, l'Est rien. Or l'etoile du matin
 * y est deja calculee : c'est d'elle que partent les dards de l'aube
 * (lib/est-arc, morningStarDirection). Le ciel dit donc « avant le jour »,
 * comme la ligne de seuil : une seule etoile, Venus, et un pale liseré au
 * ras des montagnes, la ceinture de Venus que l'aube pose sur le ciel
 * oppose (le composant le place a l'antisolaire : c'est ce ciel-la que la
 * camera regarde a l'arrivee). Le jour qui se leve (eastDay) les efface.
 *
 * Pur : la face, la montee du jour, le temps et le mouvement reduit en
 * entree, un eclat entre 0 et 1 en sortie.
 */
import type { Theme } from "./theme";

export const ETOILE_DU_MATIN = {
  /** Le jour de l'Est (eastDay) ou l'etoile a disparu : 0,3, la glace se rompt. */
  finEtoile: 0.3,
  /** Le jour ou le liseré s'est fondu dans l'aube elle-meme. */
  finLisere: 0.7,
  /** L'eclat du liseré a l'arrivee : pale, il ne doit pas annoncer le soleil. */
  lisereMax: 0.6,
  /** Le scintillement : lent et faible, une etoile basse dans l'air froid. */
  periode: 3.4,
  amplitude: 0.16,
} as const;

const borner01 = (x: number) => Math.min(1, Math.max(0, x));
const adoucir = (x: number) => x * x * (3 - 2 * x);

/** L'eclat de Venus : la nuit seulement, effacee par le jour, scintillement fige en mouvement reduit. */
export function eclatEtoile(jour: number, face: Theme, t: number, reduit: boolean): number {
  if (face !== "dark") return 0;
  const presence = 1 - adoucir(borner01(jour / ETOILE_DU_MATIN.finEtoile));
  const scintille = reduit ? 1 : 1 - ETOILE_DU_MATIN.amplitude * (0.5 + 0.5 * Math.sin((2 * Math.PI * t) / ETOILE_DU_MATIN.periode));
  return presence * scintille;
}

/** L'eclat du liseré d'aube : la nuit seulement, fondu dans le jour qui monte. */
export function eclatLisere(jour: number, face: Theme): number {
  if (face !== "dark") return 0;
  return ETOILE_DU_MATIN.lisereMax * (1 - adoucir(borner01(jour / ETOILE_DU_MATIN.finLisere)));
}
