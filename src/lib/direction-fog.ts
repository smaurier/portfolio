import type { DirectionKey } from "@/lib/direction";

/**
 * Fog par direction (01/09, etage 1 du sprint identites de scene, cf
 * memory project-nahual-da + Codex Nahual section 04 "les cinq heures
 * du monde"). La densite du fog EST le mood : chaque heure cosmique a
 * son air. Jusqu'ici near/far etaient identiques partout (10/34,
 * decision du 20/08 "le fog ne touche jamais la scene proche") : cette
 * regle reste vraie au Centre/Est/Sud, l'Ouest s'en approche, et le
 * Nord y DEROGE explicitement (arbitrage Sylvain 01/09) : on ne voit
 * pas loin au Mictlan, c'est son identite.
 */
export type FogRange = { near: number; far: number };

export const DIRECTION_FOG_RANGE: Record<DirectionKey, FogRange> = {
  /** Centre/home : la reference historique du 20/08, inchangee. */
  jade: { near: 10, far: 34 },
  /** Est/aube : l'air le plus limpide du site, l'aube est claire. */
  dore: { near: 12, far: 38 },
  /** Sud/zenith : sec et clair, a peine moins ouvert que l'aube. */
  turquoise: { near: 11, far: 36 },
  /** Ouest/crepuscule : l'air s'epaissit, le seuil approche. */
  cendre: { near: 8, far: 26 },
  /** Nord/minuit : le fog mange l'horizon des le second plan. */
  // 5/18 -> 3.5/13 (03/09, retour Sylvain "desepaissir le fog... on voit
  // trop nettement la margelle au fond pour que ce soit credible").
  // 3.5/13 -> 4.2/15 (03/09 bis, "un peu fort dans le fond, on ne
  // distingue plus rien, Xolotl se voit a peine").
  obsidienne: { near: 4.2, far: 15 },
};

export function getFogRange(direction: DirectionKey): FogRange {
  return DIRECTION_FOG_RANGE[direction];
}

/**
 * LA NUIT DE L'OUEST (30/12/2026, #284 DA-19) : “montagnes grises sans relief
 * a l'arrivee”. Les montagnes (le sol sculpte, ground.tsx) sont au-dela de
 * 26 u, la ou le brouillard de l'Ouest est plein : il n'en restait que la
 * silhouette, gris sur gris. La nuit, il s'ouvre jusqu'a 38 u : leurs
 * facettes reviennent sous la lumiere du couchant, et l'air reste epais
 * devant (near inchange). Le jour garde son air ; entre les deux faces,
 * la portee suit `k` (0 la nuit, 1 le jour), sans saut.
 */
export const FOG_FAR_NUIT: Partial<Record<DirectionKey, number>> = {
  cendre: 38,
};

export function fogSelonLaNuit(direction: DirectionKey, range: FogRange, k: number): FogRange {
  const nuit = FOG_FAR_NUIT[direction];
  if (nuit === undefined) return range;
  const t = Math.min(1, Math.max(0, k));
  return { near: range.near, far: nuit + (range.far - nuit) * t };
}

export type FogTint = { r: number; g: number; b: number };

/**
 * Teinte cible du brouillard en fin d'arc. Par defaut elle est derivee de
 * la couleur de la direction (deriveFogTint, direction-colors.ts : 75 %
 * de la couleur). Le SUD y deroge (04/09, go Sylvain « le fond de page en
 * plein midi, franchement clair ») : l'horizon devient un vrai ciel de
 * midi, turquoise clair, bien plus lumineux que le bleu chalchihuitl
 * profond de son liseré. Le haut de page reste noir (la nuit des 400
 * etoiles) : c'est l'arc de revelation qui fait monter cette teinte.
 */
export const FOG_TINT_OVERRIDE: Partial<Record<DirectionKey, FogTint>> = {
  turquoise: { r: 62, g: 168, b: 196 },
};

export function getFogTint(direction: DirectionKey, derived: FogTint): FogTint {
  return FOG_TINT_OVERRIDE[direction] ?? derived;
}

/** Seuil sous lequel on snap sur la cible (evite l'asymptote infinie
 * de l'easing exponentiel, meme logique que le lerp alpha de
 * CardinalAmbience). */
const SNAP_EPSILON = 0.01;

function approachValue(current: number, target: number, alpha: number): number {
  const next = current + (target - current) * alpha;
  return Math.abs(target - next) < SNAP_EPSILON ? target : next;
}

/**
 * Rapproche le range courant de la cible par easing exponentiel
 * frame-based (~800ms de crossfade a alpha 0.06 / 60fps, calé sur le
 * FADE_SPEED des ambiances cardinales). Retourne un nouveau range,
 * l'appelant garde l'etat dans sa ref.
 */
export function approachFog(current: FogRange, target: FogRange, alpha: number): FogRange {
  return {
    near: approachValue(current.near, target.near, alpha),
    far: approachValue(current.far, target.far, alpha),
  };
}

/**
 * LA TEINTE PASSE COMME LA PORTEE (16/09). Jusqu'ici approachFog lissait
 * near/far, mais la teinte, elle, basculait d'un coup au commit de la
 * route : `getFogColor` recevait `fogTint`, une propriete de la
 * direction. Mesure du 15/09, echantillon du canvas en vrais pixels :
 * Sud vers Ouest passait de 20 a 72 de luminance moyenne EN UNE IMAGE.
 * Est vers Sud et Ouest vers Nord semblaient propres, mais ils avaient le
 * meme defaut : leur ecart de teinte est simplement trop faible pour
 * qu'on le voie.
 *
 * CE N'EST PAS QU'UNE CORRECTION. Le passage cardinal dure deux secondes
 * (le tour de camera autour du cerf) et il ne cache rien : on veut donc
 * VOIR la lumiere d'une direction devenir celle d'une autre pendant ce
 * tour. La nuit turquoise du Sud qui glisse vers le crepuscule cendre de
 * l'Ouest, c'est Nepantla, l'entre-deux, et il se regarde.
 *
 * MEME ALPHA, MEME EPSILON que approachFog, et c'est deliberé : une
 * teinte qui se poserait apres sa portee ferait un second mouvement
 * visible la ou on en veut un seul.
 *
 * CE QU'ON N'EASE PAS : la noirceur de l'arc. `getFogColor` multiplie la
 * teinte par `getRevealFloor(progress)`, et ca doit rester instantane,
 * colle au defilement. Seule l'IDENTITE de la direction passe en
 * fondu ; l'heure de la page, elle, suit la molette sans retard.
 */
export function approachTint(current: FogTint, target: FogTint, alpha: number): FogTint {
  return {
    r: approachValue(current.r, target.r, alpha),
    g: approachValue(current.g, target.g, alpha),
    b: approachValue(current.b, target.b, alpha),
  };
}
