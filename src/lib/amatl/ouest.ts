import { ajuste, bezier, douce, melange, rampe, SEUIL_PORTRAIT, teinteEntre, type Cadre, type Point, type VueBox } from "./moteur";

/**
 * LE RECIT DE LA PLANCHE DE L'OUEST (12/12/2026, K4), pur. Porte depuis la
 * planche d'essai (amatl-essai/outils/ouest1.cjs) ; le dessin et ses
 * sources : docs/da/amatl-cahier-dessin.md, section 10. Le soleil que le Sud
 * a mene au zenith descend au couchant et entre dans la terre ; la couleur
 * s'en va avec la lumiere (la planche commence peinte et finit en encre) ;
 * des offrandes au pied de la pierre ; l'etoile du soir ; le cerf se couche ;
 * la route du Nord.
 */

/** I le jour tient, II l'escorte du soleil, III le crepuscule, IV la scene s'eteint. */
export const DEBUTS_OUEST = [0.29, 0.5, 0.75, 1] as const;

const PROCHE_L: Cadre = { x: 150, y: 70, w: 700, h: 690 };
const PROCHE_P: Cadre = { x: 120, y: 80, w: 760, h: 680 };
const NUIT_L: Cadre = { x: 60, y: 0, w: 880, h: 770 };
const NUIT_P: Cadre = { x: 140, y: 20, w: 740, h: 740 };

/** Du zenith (la ou le Sud l'a laisse) au couchant, a droite, sous l'horizon. */
const MIDI: Point = [560, 200];
const ARC: Point = [800, 170];
const COUCHER: Point = [830, 446];

/** Ou la couleur s'en va : chaque element a son seuil, pendant le crepuscule (les offrandes en dernier). */
const RETRAIT: Record<string, number> = { pierre: 0.62, mais1: 0.65, mais2: 0.67, cerf: 0.71, offrandes: 0.8 };

const TEINTES = [[0, [246, 222, 170], 0.32], [0.29, [246, 222, 170], 0.32], [0.5, [240, 170, 120], 0.45], [0.62, [215, 100, 100], 0.48], [0.75, [150, 110, 160], 0.45], [0.9, [140, 132, 146], 0.42]] as const;
/** Le ciel : la lumiere haute, l'abricot, le corail (la scene rougeoie), le mauve, la cendre. */
export const teinteOuest = (t: number) => teinteEntre(TEINTES, t);

export type EtatOuest = {
  chapitre: number;
  portrait: boolean;
  vb: VueBox;
  route: number;
  soleil: Point;
  /** L'etoile du soir, une fois le soleil entre dans la terre. */
  etoile: number;
  /** Les offrandes, posees au crepuscule. */
  offrandes: number;
  /** Le soir est tombe : la couleur des feuilles s'en va aussi. */
  soir: boolean;
  cerf: "debout" | "regard" | "face" | "couche";
  peints: Record<string, boolean>;
};

export function etatOuest(t: number, aspect: number, nuit: number): EtatOuest {
  const [d1, d2, d3] = DEBUTS_OUEST;
  const chapitre = t < d1 ? 0 : t < d2 ? 1 : t < d3 ? 2 : 3;
  const portrait = aspect < SEUIL_PORTRAIT;
  const p = ajuste(portrait ? melange(PROCHE_P, NUIT_P, nuit) : melange(PROCHE_L, NUIT_L, nuit), aspect);
  const route = rampe(t, 0.88, 0.95);
  const vers = douce(rampe(t, 0.86, 0.97));
  const peints: Record<string, boolean> = { soleil: true, "a-nord": route > 0.55, "a-nord-h": route > 0.55 };
  for (const [id, seuil] of Object.entries(RETRAIT)) peints[id] = t < seuil && (id !== "offrandes" || t >= 0.57);
  return {
    chapitre,
    portrait,
    vb: [p.x + (portrait ? 0 : 140 * vers), p.y + (portrait ? 150 * vers : 0), p.w, p.h],
    route,
    soleil: bezier(MIDI, ARC, COUCHER, douce(rampe(t, 0.29, 0.72))),
    etoile: rampe(t, 0.74, 0.8),
    offrandes: rampe(t, 0.57, 0.62),
    soir: t >= 0.75,
    // Il veille ; il regarde le soleil descendre ; au couchant, il nous regarde ; la nuit, il se couche.
    cerf: t < 0.29 ? "debout" : t < 0.6 ? "regard" : t < 0.8 ? "face" : "couche",
    peints,
  };
}
