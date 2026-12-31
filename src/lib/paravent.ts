/**
 * LE PARAVENT (30/12/2026). De la planche au texte, la planche se replie en
 * accordeon vers la gauche et decouvre le texte ; du texte a la planche, elle
 * se deplie. Le codex mixteque est “folded into regular squares like a
 * screen” (Covarrubias, 1957) : le paravent est sa forme. Choisi par Sylvain
 * devant la planche d'intention ; son contre est ecrit (une rotation, un
 * declencheur vestibulaire) : sous mouvement reduit, la bascule reste
 * directe. docs/da/transitions-couches-etat-de-l-art.md, sections 5 et 6.
 *
 * Pure : la geometrie d'un paravent plie d'un angle donne. Le composant
 * (components/amatl/paravent.tsx) la pose sur quatre copies de la planche.
 */

/** Quatre panneaux : assez pour lire un accordeon, peu pour un telephone. */
export const PANNEAUX = 4;

/** La duree du pli, en millisecondes : moins d'une seconde (section 5). */
export const DUREE_PARAVENT = 800;

/** Ferme, le paravent est de chant, en degres : il s'efface de lui-meme (a 86,
 *  une lamelle de 100 px restait a gauche, puis disparaissait d'un coup). */
export const PLI_MAX = 90;

/** Du texte a la planche, le temps laisse a la planche pour arriver. */
export const ATTENTE_PLANCHE = 2000;

export type Sens = "replie" | "deplie";

/** L'angle de pli a la fraction `t` du passage, adouci aux deux bouts. */
export function angleDePli(t: number, sens: Sens): number {
  const u = Math.min(1, Math.max(0, t));
  const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  return (sens === "replie" ? e : 1 - e) * PLI_MAX;
}

export type Panneau = {
  /** Le deplacement horizontal du panneau, en pixels. */
  x: number;
  /** Sa profondeur : negative, il recule. */
  z: number;
  /** Sa rotation autour de son bord gauche, en degres. */
  rotation: number;
  /** L'ombre posee sur lui, de 0 a 1. */
  ombre: number;
};

/**
 * Le panneau `i` d'un paravent plie de `angle` degres, ancre a gauche. Chaque
 * panneau tourne autour de son bord gauche : les pairs reculent vers la
 * droite, les impairs reviennent, comme les plis d'un accordeon.
 */
export function panneau(i: number, angle: number, largeur: number): Panneau {
  const a = (angle * Math.PI) / 180;
  const pair = i % 2 === 0;
  return {
    x: i * largeur * (Math.cos(a) - 1),
    z: pair ? 0 : -largeur * Math.sin(a),
    rotation: pair ? angle : -angle,
    // Un panneau sur deux tourne le dos a la lumiere ; l'ombre s'accentue
    // avec le pli (Josh Comeau, “Folding the DOM”).
    ombre: (pair ? 0.12 : 0.5) * Math.sin(a),
  };
}

/** Les bords gauche et droit du panneau `i`, en [x, z] dans le plan de la page. */
export function bords(i: number, angle: number, largeur: number): { gauche: [number, number]; droite: [number, number] } {
  const p = panneau(i, angle, largeur);
  const r = (p.rotation * Math.PI) / 180;
  // `+ 0` ramene un -0 (le panneau 0) a 0.
  const gauche: [number, number] = [i * largeur + p.x + 0, p.z + 0];
  // rotateY en CSS : x' = x cos r, z' = -x sin r.
  const droite: [number, number] = [gauche[0] + largeur * Math.cos(r), gauche[1] - largeur * Math.sin(r)];
  return { gauche, droite };
}
