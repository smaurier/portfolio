/**
 * LE MOTEUR DES PLANCHES DE L'AMATL (12/12/2026, K4), pur.
 *
 * Les cinq planches (docs/da/amatl-cahier-dessin.md) partagent la meme
 * grammaire : un progres de 0 a 1 (le defilement de la page, le meme que
 * suit la scene 3D), des rampes, un cadrage qui s'ajuste a l'ecran et
 * recule la nuit, des cartouches qui gardent une taille lisible. Ce qui est
 * ici ne touche a rien du document ; le composant qui pose la planche
 * (components/amatl/planche-amatl.tsx) applique ce que ces fonctions
 * rendent.
 */

import { FRAME_SHIFT } from "../frame-offset";
import { MOBILE_BREAKPOINT_PX } from "../mobile-perf";

export type Cadre = { x: number; y: number; w: number; h: number };
export type VueBox = readonly [number, number, number, number];

/** Entre 0 et 1 ; un progres qui arrive NaN vaut 0 (23/12, #254). */
export const borne = (v: number): number => (Number.isNaN(v) ? 0 : Math.min(1, Math.max(0, v)));

/** 0 avant a, 1 apres b, lineaire entre les deux. */
export const rampe = (t: number, a: number, b: number): number => borne((t - a) / (b - a));

export const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;

/** L'aller-retour doux (sinusoidal) de toutes les planches. */
export const douce = (u: number): number => -(Math.cos(Math.PI * u) - 1) / 2;

export const melange = (a: Cadre, b: Cadre, k: number): Cadre => ({
  x: lerp(a.x, b.x, k),
  y: lerp(a.y, b.y, k),
  w: lerp(a.w, b.w, k),
  h: lerp(a.h, b.h, k),
});

/**
 * Le cadre elargi a la proportion de l'ecran, autour du meme centre : on
 * montre au moins le cadre demande, jamais moins (le dessin ne se coupe pas).
 */
export function ajuste(r: Cadre, aspect: number): Cadre {
  // Avant la mise en page, le cadre mesure 0 pixel de large : sans
  // proportion utilisable, le dessin se montre tel quel (23/12, #254 : on
  // divisait par zero, viewBox « 120.0 -Infinity ... »).
  if (!Number.isFinite(aspect) || aspect <= 0) return r;
  return r.w / r.h > aspect
    ? { x: r.x, y: r.y - (r.w / aspect - r.h) / 2, w: r.w, h: r.w / aspect }
    : { x: r.x - (r.h * aspect - r.w) / 2, y: r.y, w: r.h * aspect, h: r.h };
}

/** En dessous de cette proportion (largeur / hauteur), la planche passe en portrait. */
export const SEUIL_PORTRAIT = 0.9;

/**
 * Une suite de cles [avancee, ...valeurs], interpolee en douceur entre deux
 * cles. Les avancees vont croissant ; avant la premiere et apres la
 * derniere, la valeur tient.
 */
export function entreCles(cles: readonly (readonly number[])[], v: number): number[] {
  let k = 0;
  while (k < cles.length - 2 && v > cles[k + 1][0]) k++;
  const a = cles[k];
  const b = cles[k + 1];
  const u = douce(borne((v - a[0]) / (b[0] - a[0])));
  return a.slice(1).map((x, i) => x + (b[i + 1] - x) * u);
}

/**
 * L'echelle d'un cartouche : environ 30 px de haut a l'ecran quelle que soit
 * la distance de la vue (jamais sous les 24 px de WCAG 2.5.8), bornee.
 * `ppu` : pixels d'ecran par unite de la planche.
 */
export function echelleCartouche(ppu: number): number {
  return Math.min(3, Math.max(0.6, 30 / (44 * ppu)));
}

/**
 * La place d'un cartouche : sa place dans la planche, ramenee dans la vue
 * s'il en sort, a son echelle. Rend la transformation SVG a poser.
 */
export function placeCartouche(vb: VueBox, k: number, c: { cx: number; cy: number; w: number }): string {
  const dw = (c.w * k) / 2 + 6;
  const dh = 22 * k + 6;
  const x = Math.min(vb[0] + vb[2] - dw, Math.max(vb[0] + dw, c.cx));
  const y = Math.min(vb[1] + vb[3] - dh, Math.max(vb[1] + dh, c.cy));
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)}) translate(${-c.cx} ${-c.cy})`;
}

export type Point = readonly [number, number];

/** La courbe de Bezier quadratique de p a r, tiree vers q. */
export const bezier = (p: Point, q: Point, r: Point, u: number): [number, number] => [
  (1 - u) * (1 - u) * p[0] + 2 * (1 - u) * u * q[0] + u * u * r[0],
  (1 - u) * (1 - u) * p[1] + 2 * (1 - u) * u * q[1] + u * u * r[1],
];

/**
 * La teinte d'un ciel de planche : des cles [progres, [r, g, b], opacite],
 * interpolees lineairement entre deux cles ; apres la derniere, elle tient.
 */
export function teinteEntre(cles: readonly (readonly [number, readonly number[], number])[], t: number): { couleur: string; opacite: number } {
  let k = 0;
  while (k < cles.length - 2 && t > cles[k + 1][0]) k++;
  const [t0, c0, o0] = cles[k];
  const [t1, c1, o1] = cles[k + 1];
  const u = rampe(t, t0, t1);
  return { couleur: `rgb(${c0.map((v, i) => Math.round(lerp(v, c1[i], u))).join(",")})`, opacite: lerp(o0, o1, u) };
}

/**
 * LE CADRE DECALE, SUR LA PLANCHE (31/12/2026, #281). Au bureau, la colonne
 * de texte tient le tiers gauche et la scene glisse son sujet aux deux tiers
 * (lib/frame-offset, arbitrage de Sylvain du 10/09 : « colonne a gauche,
 * sujet a droite »). La planche des pages restait centree, sous la colonne :
 * a 1024 px, le chant de l'Est couvrait son soleil et son cerf. Elle glisse
 * de meme, d'un sixieme de sa vue. Pas au telephone, ou la colonne est
 * pleine largeur, ni en portrait (sa composition en colonne, et le chant y
 * pose en bas) ; le Centre, sans colonne, ne l'appelle pas.
 */
export function decalerVue(vb: VueBox, largeurEcran: number, hauteurEcran: number): VueBox {
  if (largeurEcran < MOBILE_BREAKPOINT_PX || largeurEcran / hauteurEcran < SEUIL_PORTRAIT) return vb;
  return [vb[0] - vb[2] * FRAME_SHIFT, vb[1], vb[2], vb[3]];
}
