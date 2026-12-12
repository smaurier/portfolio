import { ajuste, entreCles, melange, rampe, SEUIL_PORTRAIT, type Cadre, type VueBox } from "./moteur";

/**
 * LE RECIT DE LA PLANCHE DU CENTRE (12/12/2026, K4), pur. Porte depuis la
 * planche d'essai (Downloads/nahual-e1-e2/amatl-essai/outils/centre8.cjs) ;
 * le dessin et ses raisons : docs/da/amatl-cahier-dessin.md, sections 6 et 7.
 *
 * Le progres est celui de la page (le meme que suit la scene 3D) : les
 * debuts des chapitres sont ceux du texte de l'accueil.
 */

/** I l'approche, II le regard, III face a face, IV les chemins. */
export const DEBUTS_CENTRE = [0.28, 0.45, 0.68, 1] as const;

/** Les quatre bras, par leur PLACE a l'ecran (l'Est en haut, comme le codex). */
export type Bras = "N" | "E" | "S" | "W";
export const BRAS: readonly Bras[] = ["N", "E", "S", "W"];

/** Chaque route s'ouvre quand la camera la regarde (le tour du IV, dans la course du soleil). */
const OUVERTURE_BRAS: Record<Bras, readonly [number, number]> = { N: [0.7, 0.75], E: [0.755, 0.805], S: [0.81, 0.86], W: [0.865, 0.915] };

/** Le tour du IV sur ecran large : (avancee dans le IV, decalage x, decalage y), a taille constante. */
const TOUR = [[0, 0, 0], [0.18, 0, -200], [0.36, 240, 100], [0.54, 0, 270], [0.72, -240, 100], [0.9, 0, 0], [1, 0, 0]] as const;

const PROCHE_L: Cadre = { x: 192, y: 257, w: 616, h: 486 };
const PROCHE_P: Cadre = { x: 245, y: 352, w: 510, h: 395 };
/** De nuit, le cadrage laisse la place au ciel : le cerf descend dans l'image. */
const PROCHE_L_NUIT: Cadre = { x: 150, y: 90, w: 700, h: 660 };
const PROCHE_P_NUIT: Cadre = { x: 225, y: 180, w: 550, h: 570 };

/** Les stations de la colonne (portrait), dans l'ordre du soleil ; y : la hauteur de la station. */
export const STATIONS = [
  { id: "est", y: 850, cote: 1 },
  { id: "sud", y: 1040, cote: -1 },
  { id: "ouest", y: 1230, cote: 1 },
  { id: "nord", y: 1420, cote: -1 },
] as const;
const TRONC = { haut: 729, bas: 1480, fin: 1440 };

export type PoseCerf = "debout" | "regard" | "face" | "marche" | "pas" | "broute";
export type PoseMais = "rien" | "pousse" | "jeune" | "adulte";

export type PartitionCentre = {
  /** Le chapitre : 0 a 3. */
  chapitre: number;
  fini: boolean;
  /** La pierre qui se pose, de 0 a 1 (depuis le centre). */
  pierre: number;
  mais: readonly [PoseMais, PoseMais];
  feu: boolean;
  herbe: boolean;
  cerf: PoseCerf;
  /** Le pas du cerf vers les chemins, en unites de la planche. */
  x: number;
  /** L'ouverture de chaque route, de 0 a 1. */
  bras: Record<Bras, number>;
};

export function partitionCentre(t: number): PartitionCentre {
  const [d1, d2, d3] = DEBUTS_CENTRE;
  const chapitre = t < d1 ? 0 : t < d2 ? 1 : t < d3 ? 2 : 3;
  const pierre = rampe(t, 0, 0.12);
  // Ce que la pierre porte n'apparait qu'une fois la pierre posee sous lui.
  const couvre = (cx: number) => Math.abs(cx - 500) <= 290 * pierre;
  const mais = (d: number, cx: number): PoseMais => {
    if (!couvre(cx)) return "rien";
    const u = rampe(t, 0.08 + d, 0.26 + d);
    return u < 0.34 ? "pousse" : u < 0.67 ? "jeune" : "adulte";
  };
  let cerf: PoseCerf = "debout";
  let x = 0;
  if (chapitre === 1) cerf = "regard";
  // III, face a face : il s'arrete et nous regarde.
  if (chapitre === 2) cerf = "face";
  // IV : il part vers les chemins, puis broute.
  if (chapitre === 3) {
    const u = rampe(t, d3, 0.88);
    cerf = u < 1 ? (["marche", "debout", "pas", "debout"] as const)[Math.floor(u * 10) % 4] : "broute";
    x = u * 18;
  }
  return {
    chapitre,
    fini: t >= 0.985,
    pierre,
    mais: [mais(0, 253), mais(0.03, 750)],
    feu: couvre(331),
    herbe: couvre(669),
    cerf,
    x,
    bras: { N: rampe(t, ...OUVERTURE_BRAS.N), E: rampe(t, ...OUVERTURE_BRAS.E), S: rampe(t, ...OUVERTURE_BRAS.S), W: rampe(t, ...OUVERTURE_BRAS.W) },
  };
}

export type CadrageCentre = { portrait: boolean; vb: VueBox };

/**
 * La vue : proche du cerf, plus haute la nuit (le ciel). Au IV, le dessin ne
 * retrecit pas : sur ecran large, la camera fait le tour de la croisee et
 * revient au centre ; en portrait, elle suit la route qui descend.
 */
export function cadrageCentre(t: number, aspect: number, nuit: number): CadrageCentre {
  const portrait = aspect < SEUIL_PORTRAIT;
  const p = ajuste(portrait ? melange(PROCHE_P, PROCHE_P_NUIT, nuit) : melange(PROCHE_L, PROCHE_L_NUIT, nuit), aspect);
  let cx = p.x + p.w / 2;
  let cy = p.y + p.h / 2;
  const v4 = rampe(t, DEBUTS_CENTRE[2], 1);
  if (!portrait && v4 > 0) {
    const [dx, dy] = entreCles(TOUR, v4);
    cx += dx;
    cy += dy;
  }
  if (portrait) {
    const front = TRONC.haut + (TRONC.bas - TRONC.haut) * rampe(t, 0.72, 0.95);
    cy = Math.max(cy, Math.min(front - p.h * 0.18, 1590 - p.h / 2));
  }
  return { portrait, vb: [cx - p.w / 2, cy - p.h / 2, p.w, p.h] };
}

/** La colonne (portrait) : jusqu'ou la route est descendue, et l'ouverture de chaque station. */
export function colonneCentre(t: number): { bas: number; troncHaut: number; stations: Record<(typeof STATIONS)[number]["id"], number> } {
  const bas = TRONC.haut + (TRONC.bas - TRONC.haut) * rampe(t, 0.72, 0.95);
  const ouverture = (y: number) => rampe(bas, y - 10, y + 45);
  return {
    bas,
    troncHaut: Math.min(bas, TRONC.fin) - TRONC.haut + 20,
    stations: { est: ouverture(850), sud: ouverture(1040), ouest: ouverture(1230), nord: ouverture(1420) },
  };
}
