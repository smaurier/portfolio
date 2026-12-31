/**
 * LE CERF CALE (31/12/2026). Au passage de la scene a la planche
 * (lib/trait/passage), le trait de la 3D se pose la ou etait le cerf 3D, puis
 * l'encre le boit et decouvre la planche. Le cerf de la planche n'etait pas a
 * la meme place : 2,2 fois plus grand, ailleurs, de profil quand le cerf 3D
 * de l'accueil nous fait face (docs/da/transitions-couches-etat-de-l-art.md,
 * section 7). Il part donc de la place du cerf 3D, a sa taille, et de face
 * si celui-ci nous regardait ; l'encre bue, il va a sa place, se tourne et
 * grandit. Seul le cerf bouge : caler toute l'image la zoomerait (le
 * mouvement a risque de la section 5), et le trait fige s'y epaissirait.
 *
 * Pure : des boites a l'ecran en entree, une transformation SVG en sortie.
 */

export type Boite = { x: number; y: number; w: number; h: number };
/** Les pieds d'un cerf (le milieu du bas de sa boite) et sa hauteur. */
export type Pied = { x: number; y: number; h: number };

/**
 * Les couleurs du cerf dans la passe des identifiants : rouge plein, vert nul,
 * un bleu par morceau (le pinceau garde ses bords entre les bois et le
 * corps). Aucun autre objet ne les prend : leur teinte (saturation 0,95,
 * clarte de 0,25 a 0,75) n'atteint jamais 255 en rouge avec 0 en vert.
 */
export function couleurDuCerf(i: number): [number, number, number] {
  return [255, 0, 128 + ((i * 37) % 128)];
}
const estDuCerf = (r: number, v: number) => r >= 254 && v <= 1;

/** La boite du cerf dans la passe des identifiants (RGBA, rangees du haut vers le bas), ou null s'il n'y est pas. */
export function boiteDuCerf(rgba: Uint8Array, largeur: number, hauteur: number): Boite | null {
  let x0 = largeur, y0 = hauteur, x1 = -1, y1 = -1;
  for (let y = 0; y < hauteur; y++)
    for (let x = 0; x < largeur; x++) {
      const i = (y * largeur + x) * 4;
      if (!estDuCerf(rgba[i], rgba[i + 1])) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/** Plus haut que large d'autant : le cerf nous fait face (de profil, il est plus large que haut). */
export const SEUIL_DE_FACE = 0.85;
export const vuDeFace = (b: Boite): boolean => b.w / b.h < SEUIL_DE_FACE;

export const piedsDe = (b: Boite): Pied => ({ x: b.x + b.w / 2, y: b.y + b.h, h: b.h });

/** Le temps que met le cerf a aller de la place du cerf 3D a la sienne, l'encre bue. */
export const DUREE_DU_CALAGE = 1100;
/** Sous cette part, le cerf a quitte la place du cerf 3D : il prend sa propre pose. */
export const TOURNE = 0.6;

/**
 * Ou en est le cerf : 1 a la place du cerf 3D, 0 a la sienne. Il y reste tant
 * que le passage n'est pas fini (`depuis` nul), puis y va, sans a-coup.
 */
export function partDuCalage(depuis: number | null): number {
  if (depuis === null) return 1;
  const u = Math.min(1, Math.max(0, depuis / DUREE_DU_CALAGE));
  return 1 - u * u * (3 - 2 * u);
}

/**
 * La transformation qui pose le cerf, ses pieds et sa hauteur, entre sa place
 * (`sien`, k = 0) et celle du cerf 3D (`cale`, k = 1), dans le repere de son
 * parent. A k = 0, aucune : la planche est telle qu'elle a ete dessinee.
 */
export function transformDuCalage(sien: Pied, cale: Pied, k: number): string | null {
  if (k <= 0 || sien.h <= 0) return null;
  const s = 1 + (cale.h / sien.h - 1) * k;
  const x = sien.x + (cale.x - sien.x) * k;
  const y = sien.y + (cale.y - sien.y) * k;
  const n = (v: number) => Number(v.toFixed(2));
  return `translate(${n(x)} ${n(y)}) scale(${Number(s.toFixed(4))}) translate(${n(-sien.x)} ${n(-sien.y)})`;
}
