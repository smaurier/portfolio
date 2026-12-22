import type { DirectionKey } from "@/lib/direction";

/**
 * L'HORIZON DU NORD SE FOND DANS LA NUIT (12/12, F4e, la nuit).
 *
 * Les montagnes du Nord sont le sol lui-meme, entre 14 et 53 unites de la
 * camera, au-dela du brouillard (far 15) : elles en prennent la couleur
 * pleine, un violet moyen, puis la desaturation par la distance les grise.
 * Sur le ciel noir, des decoupes grises. Une vraie brume fond l'horizon dans
 * le ciel ; on ne voit toujours pas loin au Mictlan (arbitrage du 01/09).
 *
 * Pourquoi pas la teinte du brouillard (essaye le 12/12, #24123a) : elle est
 * commune a toute la scene, et le passage Nord vers Est reculait
 * (passage-continu, 0,17-0,18 pour un seuil de 0,15) : a la bascule de
 * route, l'Est apparait d'un coup au-dessus d'un Nord devenu plus sombre.
 * Ici seul le SOL lointain se fond, apres le brouillard et la
 * desaturation, et le reglage s'adoucit comme la brume a chaque passage.
 *
 * Le jour, rien : le Nord y est deja tout papier (REFLET_FOG_PAPER).
 */
export const HORIZON_NORD = {
  /** Distance a la camera ou le fondu commence : le brouillard du Nord est plein a 15. */
  debut: 20,
  /** Distance ou le sol lointain a pris la couleur de l'horizon. */
  fin: 34,
  /** --obsidienne-bg : la teinte sombre d'obsidienne du site, a peine plus claire que le ciel. */
  couleur: { r: 36, g: 18, b: 58 },
} as const;

/** La part de fondu visee : pleine au Nord la nuit, nulle ailleurs et sur le papier. */
export function horizonNordCible(direction: DirectionKey, refletK: number): number {
  if (direction !== "obsidienne") return 0;
  return Math.min(1, Math.max(0, 1 - refletK));
}

const SNAP = 0.001;

/** Rapproche le fondu de sa cible, pas exponentiel (meme geste que la brume, `TRAVERSEE_ALPHA`). */
export function approcheHorizon(courant: number, cible: number, alpha: number): number {
  const suivant = courant + (cible - courant) * alpha;
  return Math.abs(cible - suivant) < SNAP ? cible : suivant;
}
