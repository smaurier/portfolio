/**
 * LE TRAIT DU PINCEAU (30/12/2026). Le trait de la vraie 3D, stylise : C,
 * choisi par Sylvain devant la planche des quatre essais
 * (docs/da/transitions-couches-etat-de-l-art.md, section 2 bis).
 *
 *  - les bords d'objet (une couleur par maillage, Omar Shehata), les fortes
 *    ruptures de profondeur et les aretes vives : un trait propre, sans le
 *    bruit des normales ni la masse de l'herbe ;
 *  - reduits a un squelette d'un pixel (Zhang et Suen), les bouts trop
 *    courts retires ;
 *  - retraces au pinceau : plus epais pres et a l'ombre, effiles aux bouts ;
 *  - l'herbe revient en touffes de trois brins, clairsemees.
 *
 * Pure : des images (RGBA, rangees du haut vers le bas) en entree, une
 * image d'encre (alpha, 0 a 255) en sortie. Elle tourne dans un worker.
 */

export type Passes = {
  largeur: number;
  hauteur: number;
  /** Une couleur par objet ; le vide en noir. */
  ids: Uint8Array;
  /** Blanc pres, noir loin. */
  profondeur: Uint8Array;
  /** Les normales de vue, codees de 0 a 255. */
  normales: Uint8Array;
  /** L'herbe seule, blanche pres, noire loin ; absente, pas de touffes. */
  herbe?: Uint8Array;
};

/** Le passage du lineaire au sRGB, octet par octet. */
const SRGB = Uint8Array.from({ length: 256 }, (_, v) => {
  const c = v / 255;
  return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055));
});

function enSrgb(rgba: Uint8Array): Uint8Array {
  const out = new Uint8Array(rgba.length);
  for (let i = 0; i < rgba.length; i++) out[i] = (i & 3) === 3 ? rgba[i] : SRGB[rgba[i]];
  return out;
}

/**
 * Les passes rendues dans une cible hors ecran sont lineaires (three) ;
 * celles de l'essai, rendues a l'ecran, etaient en sRGB, et les seuils du
 * trait y ont ete regles. On les y ramene.
 */
export function passesEnSrgb(p: Passes): Passes {
  return {
    ...p,
    ids: enSrgb(p.ids),
    profondeur: enSrgb(p.profondeur),
    normales: enSrgb(p.normales),
    herbe: p.herbe && enSrgb(p.herbe),
  };
}

/** Une direction de lumiere, dans l'espace de la vue. */
export type Lumiere = [number, number, number];

// Les seuils de l'essai du 30/12 (scratch story-style.py), sur des passes de
// 1440 x 900 : les memes valeurs, pour le meme trait.
const SEUIL_IDS = 0.12 * 255;
const SEUIL_PROFONDEUR = 0.32;
const SEUIL_NORMALES = 2.2;
const BOUT_MINI = 18;
const EFFILE = 14;

function gris(rgba: Uint8Array, n: number): Float32Array {
  const g = new Float32Array(n);
  for (let i = 0; i < n; i++) g[i] = (rgba[i * 4] + rgba[i * 4 + 1] + rgba[i * 4 + 2]) / (3 * 255);
  return g;
}

function canal(rgba: Uint8Array, n: number, c: number): Float32Array {
  const g = new Float32Array(n);
  for (let i = 0; i < n; i++) g[i] = rgba[i * 4 + c] / 255;
  return g;
}

/** La norme du gradient de Sobel ; le cadre d'un pixel reste a zero. */
function sobel(v: Float32Array, l: number, h: number): Float32Array {
  const out = new Float32Array(l * h);
  for (let y = 1; y < h - 1; y++) {
    let i = y * l + 1;
    for (let x = 1; x < l - 1; x++, i++) {
      const a = v[i - l - 1], b = v[i - l], c = v[i - l + 1];
      const d = v[i - 1], f = v[i + 1];
      const g = v[i + l - 1], hh = v[i + l], k = v[i + l + 1];
      const gx = c + 2 * f + k - a - 2 * d - g;
      const gy = g + 2 * hh + k - a - 2 * b - c;
      out[i] = Math.sqrt(gx * gx + gy * gy);
    }
  }
  return out;
}

/** Les bords : frontieres d'objet, fortes ruptures de profondeur, aretes vives. */
export function bords(p: Passes): Uint8Array {
  const { largeur: l, hauteur: h, ids } = p;
  const n = l * h;
  const m = new Uint8Array(n);
  const ecart = (a: number, b: number) =>
    Math.abs(ids[a * 4] - ids[b * 4]) + Math.abs(ids[a * 4 + 1] - ids[b * 4 + 1]) + Math.abs(ids[a * 4 + 2] - ids[b * 4 + 2]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < l; x++) {
      const i = y * l + x;
      if (x + 1 < l && ecart(i, i + 1) > SEUIL_IDS) m[i] = m[i + 1] = 1;
      if (y + 1 < h && ecart(i, i + l) > SEUIL_IDS) m[i] = m[i + l] = 1;
    }
  const gp = sobel(gris(p.profondeur, n), l, h);
  const gn = [0, 1, 2].map((c) => sobel(canal(p.normales, n, c), l, h));
  for (let i = 0; i < n; i++) {
    if (gp[i] > SEUIL_PROFONDEUR || gn[0][i] + gn[1][i] + gn[2][i] > SEUIL_NORMALES) m[i] = 1;
  }
  return m;
}

/** Un pas de dilatation 3 x 3 (en deux passes) : les bords voisins se rejoignent avant l'amincissement. */
export function dilater(m: Uint8Array, l: number, h: number): Uint8Array {
  const ligne = new Uint8Array(l * h);
  for (let y = 0; y < h; y++) {
    const o = y * l;
    for (let x = 0; x < l; x++) ligne[o + x] = m[o + x] | (x > 0 ? m[o + x - 1] : 0) | (x + 1 < l ? m[o + x + 1] : 0);
  }
  const out = new Uint8Array(l * h);
  for (let y = 0; y < h; y++) {
    const o = y * l;
    for (let x = 0; x < l; x++) out[o + x] = ligne[o + x] | (y > 0 ? ligne[o + x - l] : 0) | (y + 1 < h ? ligne[o + x + l] : 0);
  }
  return out;
}

/** Zhang et Suen (1984) : le squelette d'un pixel de large. Ne parcourt que les pixels allumes ; le cadre reste eteint. */
export function amincir(masque: Uint8Array, l: number, h: number): Uint8Array {
  const img = new Uint8Array(l * h);
  let liste: number[] = [];
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < l - 1; x++) {
      const i = y * l + x;
      if (masque[i]) {
        img[i] = 1;
        liste.push(i);
      }
    }
  const effacer: number[] = [];
  for (;;) {
    let change = false;
    for (let etape = 0; etape < 2; etape++) {
      effacer.length = 0;
      for (const i of liste) {
        const p2 = img[i - l], p3 = img[i - l + 1], p4 = img[i + 1], p5 = img[i + l + 1];
        const p6 = img[i + l], p7 = img[i + l - 1], p8 = img[i - 1], p9 = img[i - l - 1];
        const b = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
        if (b < 2 || b > 6) continue;
        const a =
          (p2 === 0 && p3 === 1 ? 1 : 0) + (p3 === 0 && p4 === 1 ? 1 : 0) + (p4 === 0 && p5 === 1 ? 1 : 0) + (p5 === 0 && p6 === 1 ? 1 : 0) +
          (p6 === 0 && p7 === 1 ? 1 : 0) + (p7 === 0 && p8 === 1 ? 1 : 0) + (p8 === 0 && p9 === 1 ? 1 : 0) + (p9 === 0 && p2 === 1 ? 1 : 0);
        if (a !== 1) continue;
        if (etape === 0 ? p2 * p4 * p6 === 0 && p4 * p6 * p8 === 0 : p2 * p4 * p8 === 0 && p2 * p6 * p8 === 0) effacer.push(i);
      }
      for (const i of effacer) img[i] = 0;
      if (effacer.length) {
        change = true;
        liste = liste.filter((i) => img[i] === 1);
      }
    }
    if (!change) return img;
  }
}

/**
 * Les points du squelette dont la composante fait au moins `mini` pixels,
 * et leur distance le long du trait a l'extremite la plus proche (une boucle
 * fermee n'en a pas : sa distance reste grande).
 */
export function traits(sq: Uint8Array, l: number, h: number, mini: number = BOUT_MINI): { points: Int32Array; distances: Int32Array } {
  const n = l * h;
  const vu = new Uint8Array(n);
  const garde = new Uint8Array(n);
  const voisins = (i: number, f: (j: number) => void) => {
    const x = i % l;
    const y = (i - x) / l;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const xx = x + dx;
        const yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < l && yy < h) f(yy * l + xx);
      }
  };
  const points: number[] = [];
  const file: number[] = [];
  for (let i = 0; i < n; i++) {
    if (!sq[i] || vu[i]) continue;
    const comp = [i];
    vu[i] = 1;
    for (let k = 0; k < comp.length; k++)
      voisins(comp[k], (j) => {
        if (sq[j] && !vu[j]) {
          vu[j] = 1;
          comp.push(j);
        }
      });
    if (comp.length >= mini) for (const j of comp) (garde[j] = 1), points.push(j);
  }
  const dist = new Int32Array(n).fill(-1);
  for (const i of points) {
    let k = 0;
    voisins(i, (j) => (k += garde[j]));
    if (k <= 1) {
      dist[i] = 0;
      file.push(i);
    }
  }
  for (let q = 0; q < file.length; q++)
    voisins(file[q], (j) => {
      if (garde[j] && dist[j] < 0) {
        dist[j] = dist[file[q]] + 1;
        file.push(j);
      }
    });
  return { points: Int32Array.from(points), distances: Int32Array.from(points, (i) => (dist[i] < 0 ? 9999 : dist[i])) };
}

/** La fenetre des moyennes locales (pres d'un flou gaussien de rayon 2 de l'essai). */
const FENETRE = 4;

/** Le rayon du pinceau en chaque point : plus epais pres et a l'ombre, effile aux bouts. */
export function rayonsPinceau(points: Int32Array, distances: Int32Array, p: Passes, lumiere: Lumiere): Float32Array {
  const { largeur: l, hauteur: h, profondeur, normales } = p;
  const norme = Math.hypot(...lumiere) || 1;
  const [lx, ly, lz] = lumiere.map((c) => c / norme);
  const r = new Float32Array(points.length);
  for (let k = 0; k < points.length; k++) {
    const i = points[k];
    const x = i % l;
    const y = (i - x) / l;
    let pres = 0;
    let n = 0;
    let nx = 0, ny = 0, nz = 0, m = 0;
    for (let yy = Math.max(0, y - FENETRE); yy <= Math.min(h - 1, y + FENETRE); yy++)
      for (let xx = Math.max(0, x - FENETRE); xx <= Math.min(l - 1, x + FENETRE); xx++) {
        const j = (yy * l + xx) * 4;
        pres += profondeur[j] + profondeur[j + 1] + profondeur[j + 2];
        n++;
        // Les normales du vide (noires) ne comptent pas.
        if (normales[j] + normales[j + 1] + normales[j + 2] > 5) {
          nx += normales[j];
          ny += normales[j + 1];
          nz += normales[j + 2];
          m++;
        }
      }
    pres /= n * 3 * 255;
    let eclaire = 0;
    if (m) eclaire = Math.min(1, Math.max(0, ((nx / m / 255) * 2 - 1) * lx + ((ny / m / 255) * 2 - 1) * ly + ((nz / m / 255) * 2 - 1) * lz));
    const base = 0.7 + 1.5 * pres * (0.55 + 0.75 * (1 - eclaire));
    r[k] = base * Math.min(1, 0.25 + distances[k] / EFFILE);
  }
  return r;
}

/** Les disques du pinceau, couverture analytique (bord adouci d'un pixel), en alpha. */
export function tracer(points: Int32Array, rayons: Float32Array, l: number, h: number, alpha: Uint8ClampedArray = new Uint8ClampedArray(l * h)): Uint8ClampedArray {
  for (let k = 0; k < points.length; k++) disque(alpha, l, h, (points[k] % l) + 0.5, Math.floor(points[k] / l) + 0.5, rayons[k]);
  return alpha;
}

function disque(alpha: Uint8ClampedArray, l: number, h: number, cx: number, cy: number, r: number): void {
  const x0 = Math.max(0, Math.floor(cx - r - 1));
  const x1 = Math.min(l - 1, Math.ceil(cx + r + 1));
  const y0 = Math.max(0, Math.floor(cy - r - 1));
  const y1 = Math.min(h - 1, Math.ceil(cy + r + 1));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const c = Math.min(1, Math.max(0, r + 0.5 - Math.hypot(x + 0.5 - cx, y + 0.5 - cy)));
      const v = Math.round(c * 255);
      const j = y * l + x;
      if (v > alpha[j]) alpha[j] = v;
    }
}

/** Un generateur pseudo-aleatoire a graine (mulberry32). */
function hasard(graine: number): () => number {
  let s = graine >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** L'herbe en touffes de trois brins, comme les codex la dessinent : [x, y, presence]. */
export function touffes(herbe: Uint8Array, l: number, h: number, graine: number, nMax: number = 140): [number, number, number][] {
  const alea = hasard(graine);
  const pts: [number, number, number][] = [];
  const echelle = Math.max(l, h) / 1440;
  for (let essai = 0; essai < 6000 && pts.length < nMax; essai++) {
    const x = Math.floor(20 + alea() * (l - 40));
    const y = Math.floor(20 + alea() * (h - 40));
    if (x < 0 || y < 0 || x >= l || y >= h) continue;
    const i = (y * l + x) * 4;
    const v = (herbe[i] + herbe[i + 1] + herbe[i + 2]) / (3 * 255);
    if (v < 0.35 || alea() > v * 0.5) continue;
    const ecart = 60 * v * echelle;
    if (pts.some(([a, b]) => (x - a) ** 2 + (y - b) ** 2 < ecart * ecart)) continue;
    pts.push([x, y, v]);
  }
  return pts;
}

function tracerTouffes(alpha: Uint8ClampedArray, l: number, h: number, pts: [number, number, number][]): void {
  const echelle = Math.max(l, h) / 1440;
  for (const [x, y, v] of pts) {
    const haut = (8 + 18 * v) * echelle;
    for (const [k, pente] of [[-1, -0.45], [0, 0], [1, 0.45]] as const) {
      const x0 = x + 0.5 + k * 3 * echelle;
      const y0 = y + 0.5;
      const x1 = x0 + pente * haut * 0.6;
      const y1 = y0 - haut * (k ? 0.75 : 1);
      for (let s = 0; s <= 8; s++) {
        const t = s / 8;
        const r = 1.5 * echelle * (1 - t * 0.8) * (0.6 + 0.5 * v);
        const courbe = k === 0 ? 0 : 2 * echelle * Math.sin(t * Math.PI);
        disque(alpha, l, h, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - courbe, r);
      }
    }
  }
}

/** Le trait entier : des passes de la scene a l'encre du pinceau. */
export function traitPinceau(p: Passes, options: { lumiere: Lumiere; graine: number }): Uint8ClampedArray {
  const { largeur: l, hauteur: h } = p;
  const sq = amincir(dilater(bords(p), l, h), l, h);
  const { points, distances } = traits(sq, l, h);
  const alpha = tracer(points, rayonsPinceau(points, distances, p, options.lumiere), l, h);
  if (p.herbe) tracerTouffes(alpha, l, h, touffes(p.herbe, l, h, options.graine));
  return alpha;
}
