import type { FogRange } from "./direction-fog";
import type { GradeRig } from "./direction-grade";
import type { Theme } from "./theme";

/**
 * LE REFLET (13/09, le miroir fumant, lot 2) : la scene vue dans le
 * tezcatl. Pas un « mode jour » : le monde entier passe dans le miroir et
 * en ressort a l'envers de sa lumiere. La nuit du site est un theatre
 * eclaire par ses sources (le foyer, la lune, le puits) ; le reflet est un
 * dessin a l'encre sur amate : le fond est du papier, l'air est une brume
 * claire qui mange l'horizon de plus pres, la lumiere vient de partout,
 * les couleurs se rabattent, rien ne brille, les etoiles s'effacent.
 *
 * Un seul nombre pilote tout : k, la part de reflet (0 la nuit, 1 la face
 * claire), lissee par approachReflet a la cadence des autres rigs (~800 ms)
 * pendant que la fumee couvre l'ecran. Chaque fonction ci-dessous compose
 * le reflet PAR-DESSUS le rig de la direction (brouillard, lumiere, grade)
 * : a k = 0 c'est l'identite, la nuit ne bouge pas d'un poil (teste).
 *
 * Ce rig est COMMUN aux cinq directions ; ce que chaque monde devient dans
 * le miroir (le zenith du Sud, le ciel du Nord) est le lot 3, avec l'oeil
 * de Sylvain. Sources et lecture : docs/da/miroir-fumant.md.
 */
export type ColorRgb255 = { r: number; g: number; b: number };

/** Le papier d'amate de la face claire (= --background light, globals.css). */
export const REFLET_PAPER: ColorRgb255 = { r: 243, g: 236, b: 224 };

export const REFLET = {
  /** Part de papier dans la couleur du brouillard a plein reflet : le reste
   * est la teinte de la direction, un souvenir dans l'horizon. */
  fogPaper: 0.88,
  /** Le monde se dissout un peu plus pres dans la brume claire (facteur
   * sur le far de la direction). Le near ne bouge PAS : la regle du 20/08
   * (le brouillard ne touche jamais la scene proche, near > rayon d'orbite)
   * tient dans le miroir ; a 0,8 le cerf se delavait dans le papier en
   * tete de page (premiere capture du 13/09). */
  fogNear: 1,
  fogFar: 0.85,
  /** La lumiere vient de partout : l'ambiante monte, la directionnelle a
   * peine (les ombres restent lisibles, le modele ne s'aplatit pas). */
  ambient: 2.2,
  directional: 1.15,
  /** L'ambiante prend la teinte du papier. */
  ambientPaper: 0.5,
  /** Grade : le cadre s'ouvre (pas de coins sombres sur du papier), rien
   * ne brille.
   *
   * LA SATURATION NE SE RABAT PLUS (15/09). Elle valait -0,2 : l'etalonnage
   * RETIRAIT de la couleur a toute l'image, en plus du brouillard couleur
   * papier, de l'ambiante doublee et teintee papier, et de l'horizon
   * ramene plus pres. Quatre dilutions qui se cumulaient. Capture du
   * 15/09, accueil, face claire, en haut de l'arc : un brouillard beige
   * sans une seule couleur, le cerf reduit a un fantome. Retour de
   * Sylvain : « la lumiere est revenue au dilue », « le dilue sur
   * l'amate ».
   *
   * Et c'est la meme erreur que celle deja corrigee dans le pigment du
   * curseur le 13/09, notee mot pour mot dans cursor-reveal.ts : « un
   * lavage vers le blanc DESATURE, c'est le contraire d'un pigment ». Le
   * papier doit venir de la couleur du papier et de sa lumiere, jamais du
   * retrait de la couleur. */
  saturation: 0,
  vignetteAdd: -0.3,
  bloomScale: 0.45,
  /** LE FOYER NE BRULE PAS LE PAPIER (07/12/2026, F4a du backlog). Le foyer
   * du Centre est une lumiere ponctuelle a 0,9 du sol (copal-braziers.tsx).
   * La nuit, sur un sol sombre, c'est la lueur du theatre. Dans le reflet,
   * sur le sol clair, elle saturait en une tache rouge sous le cerf : 3,5 %
   * de rouge sature au centre de l'image, plus aucun des un facteur 0,3
   * (mesure sur le site en ligne). Sylvain : « c'est tres mauvais » et « on
   * ne doit pas avoir de lumieres brulees ». En plein jour, un feu n'eclaire
   * presque rien autour de lui.
   *
   * 0,15 LE 07/12, PUIS 0,05 LE 08/12. A 0,15 le bureau n'avait plus de
   * rouge sature, mais sur mobile la camera voit plus de sol proche : un
   * voile brun-rouge en couvrait encore 22 % du bas de l'ecran (8,5 % a 0,05,
   * 2,8 % sans foyer : le sol lui-meme). Dosage choisi par Sylvain sur trois
   * images. Les braises restent visibles par leurs propres sprites.
   *
   * 0 LE 08/12 (F4h). Le sol de jour s'eclaircit (REFLET_SOL) ; sur une terre
   * moyenne, meme 0,05 mettait un halo orange-rouge autour du cerf sur
   * mobile. Sylvain : le foyer n'eclaire plus en face claire. */
  hearth: 0,
} as const;

export function refletK(theme: Theme): number {
  return theme === "light" ? 1 : 0;
}

const SNAP_EPSILON = 0.002;
/** Meme convention que approachFog/approachRig/approachGrade. */
export function approachReflet(current: number, target: number, alpha: number): number {
  const next = current + (target - current) * alpha;
  return Math.abs(target - next) < SNAP_EPSILON ? target : next;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function refletFogColor(night: ColorRgb255, k: number): ColorRgb255 {
  const t = REFLET.fogPaper * k;
  return { r: lerp(night.r, REFLET_PAPER.r, t), g: lerp(night.g, REFLET_PAPER.g, t), b: lerp(night.b, REFLET_PAPER.b, t) };
}

export function refletFogRange(range: FogRange, k: number): FogRange {
  return { near: range.near * lerp(1, REFLET.fogNear, k), far: range.far * lerp(1, REFLET.fogFar, k) };
}

export function refletLight(k: number): { ambientScale: number; directionalScale: number; paperMix: number; hearthScale: number } {
  return {
    ambientScale: lerp(1, REFLET.ambient, k),
    directionalScale: lerp(1, REFLET.directional, k),
    paperMix: REFLET.ambientPaper * k,
    hearthScale: lerp(1, REFLET.hearth, k),
  };
}

export function refletGrade(grade: GradeRig, k: number): GradeRig {
  return {
    vignetteAdd: grade.vignetteAdd + REFLET.vignetteAdd * k,
    bloomScale: grade.bloomScale * lerp(1, REFLET.bloomScale, k),
    saturation: grade.saturation + REFLET.saturation * k,
  };
}

export function refletStarOpacity(k: number): number {
  return 1 - k;
}

/**
 * LOT 3 : direction par direction (13/09, choix faits sans Sylvain, a
 * verifier avec son oeil). La regle : le reflet inverse la lumiere, pas le
 * recit. Chaque monde garde son arc et son heure ; ce qui change, c'est
 * la matiere : le papier a la place de la nuit.
 */
import type { DirectionKey } from "@/lib/direction";

/** Part de papier dans le brouillard, PAR direction. L'Ouest et l'Est
 * gardent plus de leur teinte (crepuscule abricot puis mauve, aube rouge
 * puis or) : a 0,88 l'Ouest etait tout papier au tiers de l'arc. */
export const REFLET_FOG_PAPER: Partial<Record<DirectionKey, number>> = {
  cendre: 0.68,
  dore: 0.78,
  // Le Nord tout papier (12/12, F4e) : un souvenir de violet decoupait ses
  // montagnes noyees en aplats gris aux bords en escalier ; elles se
  // dissolvent dans le papier, comme le vide d'un lavis.
  obsidienne: 1,
};
export function fogPaperFor(direction?: DirectionKey): number {
  return (direction && REFLET_FOG_PAPER[direction]) ?? REFLET.fogPaper;
}
export function refletFogColorFor(night: ColorRgb255, k: number, direction?: DirectionKey): ColorRgb255 {
  return refletFogColorPapier(night, k, fogPaperFor(direction));
}
/** La meme couleur, pour une part de papier donnee (celle qui traverse). */
export function refletFogColorPapier(night: ColorRgb255, k: number, papier: number): ColorRgb255 {
  const t = papier * k;
  return { r: lerp(night.r, REFLET_PAPER.r, t), g: lerp(night.g, REFLET_PAPER.g, t), b: lerp(night.b, REFLET_PAPER.b, t) };
}

/**
 * LA PART DE PAPIER PASSE COMME LA TEINTE (29/12, N20). Elle suivait la
 * route : au changement de page, elle sautait d'une image en face claire
 * (Nord vers Est : 94 % du passage en une image ; le Nord est tout papier,
 * l'Est a 0,78), quand la teinte traverse depuis le 16/09 (approachTint).
 * Meme easing, meme alpha de traversee ; a la premiere image, elle se pose.
 */
export function approachPapier(courant: number | null, cible: number, alpha: number): number {
  if (courant === null) return cible;
  const suivant = courant + (cible - courant) * alpha;
  return Math.abs(cible - suivant) < 1e-3 ? cible : suivant;
}

/** Le dome de ciel (Sud, Ouest, Est) : la photo, l'aube, le crepuscule
 * passent dans le papier mais y laissent un lavis (0,7 de papier a plein
 * reflet : la bande rouge de l'aube reste une bande rose). */
export const REFLET_SKY_PAPER = 0.7;
export function refletSkyMix(k: number): number {
  return REFLET_SKY_PAPER * k;
}

/** Les astres : additifs la nuit (ils ajoutent leur lumiere au noir), ils
 * disparaitraient sur le papier. Dans le miroir ils deviennent des disques
 * d'ENCRE poses sur le papier (soleil d'or de codex, lune d'encre bleue,
 * Venus une pointe d'encre) : la bascule de fusion se fait a mi-reflet,
 * sous la fumee. */
export const INK_BODIES = { sun: "#b8862a", moon: "#6b6f86", venus: "#3a3550" } as const;
export function bodiesInInk(k: number): boolean {
  return k >= 0.5;
}

/** LES HALOS ADDITIFS S'EFFACENT SUR LE PAPIER (11/12, F4c). On les croyait
 * invisibles sur le papier ; le papier n'est pas blanc : un orange AJOUTE a
 * la creme sature vers le jaune pale. Le halo du passage du colibri y faisait
 * un nuage brule (« pas de lumieres brulees », Sylvain, 07/12). La part du
 * halo qui reste suit la face : entier la nuit, rien sur le papier, et il
 * s'eteint pendant le miroir comme la scene bascule. */
export function haloSurPapier(k: number): number {
  return Math.min(1, Math.max(0, 1 - k));
}

/** LE SOL SUIT LA FACE (08/12/2026, F4h du backlog). Le sol du Centre
 * (ground.tsx) etait brun presque noir dans les deux faces. De jour, une bande
 * sombre occupait le bas de l'ecran mobile, ou la camera voit beaucoup de sol
 * proche (58 % de pixels sombres) ; l'audit l'avait d'abord prise pour de la
 * fumee. La nuit garde son brun-noir ; le jour prend une terre moyenne,
 * choisie par Sylvain sur quatre essais appliques en direct. Un sol plus clair
 * renvoyait la lumiere du foyer en orange : d'ou REFLET.hearth = 0. */
export const REFLET_SOL: { nuit: ColorRgb255; jour: ColorRgb255 } = {
  nuit: { r: 0x24, g: 0x1d, b: 0x14 },
  jour: { r: 0x8b, g: 0x7a, b: 0x60 },
};

export function refletSol(k: number): ColorRgb255 {
  const t = Math.min(1, Math.max(0, k));
  if (t === 0) return REFLET_SOL.nuit;
  if (t === 1) return REFLET_SOL.jour;
  return { r: lerp(REFLET_SOL.nuit.r, REFLET_SOL.jour.r, t), g: lerp(REFLET_SOL.nuit.g, REFLET_SOL.jour.g, t), b: lerp(REFLET_SOL.nuit.b, REFLET_SOL.jour.b, t) };
}
