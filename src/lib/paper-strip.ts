/**
 * Simulateur de papier (02/09, Nord : bandelettes d'amate aux bois et sur
 * le dos du cerf, demande Sylvain "est-ce que tu as un simulateur de
 * papier ?"). Mythologie : les morts etaient enterres avec des vetements
 * de papier pour se proteger du vent d'obsidienne d'Itzehecayan (cf
 * lib/obsidian-wind.ts) : ces bandelettes sont cette protection.
 *
 * Modele : chaine de points en integration de Verlet (position + position
 * precedente, pas de vitesse explicite), premier point epingle a l'ancre,
 * gravite legere (papier), vent en acceleration, amortissement, puis
 * contraintes de distance resolues par relaxation (Jakobsen). Pur, sans
 * three : testable, et rendu a part (ruban) par le composant.
 */

export type P3 = { x: number; y: number; z: number };

export type Strip = {
  points: P3[];
  prev: P3[];
  /** Longueur d'un segment. */
  segment: number;
};

export type StripOptions = {
  /** Gravite effective (papier : legere). */
  gravity: number;
  /** Amortissement de la vitesse par pas (0..1). */
  damping: number;
  /** Iterations de relaxation des contraintes. */
  iterations: number;
  /** Reponse au vent (acceleration = vent * windResponse). */
  windResponse: number;
  /** Battement (29/12, #284). Une chaine dans un vent uniforme se fige en
   * ligne droite, et une bande droite se lit comme un piquet. Un drapeau bat
   * parce qu'une onde court de la hampe au bout : une acceleration selon la
   * normale de la face, sinusoidale, dephasee le long de la bande et nulle a
   * l'epingle. `time` en secondes, `frequency` en hertz, `waves` = longueurs
   * d'onde sur la bande. */
  flutter?: { amplitude: number; frequency: number; waves: number; time: number; phase: number };
  /** Collider capsule (29/12, #284) : le segment `a`-`b` de rayon `radius`,
   * dont aucun point libre ne peut entrer. Le geste des simulateurs de tissu
   * (capsules attachees aux os) : la bande se pose sur le corps au lieu de
   * le traverser. */
  collider?: { a: P3; b: P3; radius: number };
};

const DEFAULTS: StripOptions = { gravity: 3.5, damping: 0.985, iterations: 6, windResponse: 1.2 };
const TAU = Math.PI * 2;

/** La normale de la face au point `i`, au sens du ruban (`ribbon-geometry`) :
 * cote = tangente x haut, normale = tangente x cote. Ecrite dans `out`. */
function faceNormal(points: P3[], i: number, out: P3): void {
  const a = points[i - 1];
  const b = points[Math.min(points.length - 1, i + 1)];
  const tx = b.x - a.x;
  const ty = b.y - a.y;
  const tz = b.z - a.z;
  let sx = -tz;
  let sz = tx;
  if (sx * sx + sz * sz < 1e-12) {
    sx = 0;
    sz = 1;
  }
  out.x = ty * sz;
  out.y = tz * sx - tx * sz;
  out.z = -ty * sx;
  const l = Math.sqrt(out.x * out.x + out.y * out.y + out.z * out.z) || 1;
  out.x /= l;
  out.y /= l;
  out.z /= l;
}

/** Repousse le point hors de la capsule, au plus court. */
function pushOutOfCapsule(p: P3, c: { a: P3; b: P3; radius: number }): void {
  const abx = c.b.x - c.a.x;
  const aby = c.b.y - c.a.y;
  const abz = c.b.z - c.a.z;
  const l2 = abx * abx + aby * aby + abz * abz;
  let k = l2 > 0 ? ((p.x - c.a.x) * abx + (p.y - c.a.y) * aby + (p.z - c.a.z) * abz) / l2 : 0;
  k = Math.max(0, Math.min(1, k));
  let dx = p.x - (c.a.x + abx * k);
  let dy = p.y - (c.a.y + aby * k);
  let dz = p.z - (c.a.z + abz * k);
  const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (d >= c.radius) return;
  if (d < 1e-9) {
    dx = 0;
    dy = 1;
    dz = 0;
  } else {
    dx /= d;
    dy /= d;
    dz /= d;
  }
  const push = c.radius - d;
  p.x += dx * push;
  p.y += dy * push;
  p.z += dz * push;
}

const normal: P3 = { x: 0, y: 0, z: 0 };
const MAX_DT = 1 / 30;

export function createStrip(count: number, length: number, anchor: P3): Strip {
  const n = Math.max(2, Math.floor(count));
  const segment = length / (n - 1);
  const points: P3[] = [];
  const prev: P3[] = [];
  for (let i = 0; i < n; i++) {
    const p = { x: anchor.x, y: anchor.y - i * segment, z: anchor.z };
    points.push(p);
    prev.push({ ...p });
  }
  return { points, prev, segment };
}

/** Un pas de simulation. `anchor` : position monde de l'epingle (peut
 * bouger, la bandelette suit). `wind` : vent monde (unites/s). */
export function stepStrip(strip: Strip, dt: number, anchor: P3, wind: P3, options: Partial<StripOptions> = {}): void {
  const { gravity, damping, iterations, windResponse, flutter, collider } = { ...DEFAULTS, ...options };
  const h = Math.min(MAX_DT, Math.max(0, dt));
  const h2 = h * h;
  const { points, prev, segment } = strip;
  const n = points.length;

  // Epingle.
  points[0].x = anchor.x;
  points[0].y = anchor.y;
  points[0].z = anchor.z;
  prev[0].x = anchor.x;
  prev[0].y = anchor.y;
  prev[0].z = anchor.z;

  // Verlet sur les points libres.
  for (let i = 1; i < n; i++) {
    const p = points[i];
    const q = prev[i];
    const vx = (p.x - q.x) * damping;
    const vy = (p.y - q.y) * damping;
    const vz = (p.z - q.z) * damping;
    q.x = p.x;
    q.y = p.y;
    q.z = p.z;
    p.x += vx + wind.x * windResponse * h2;
    p.y += vy + (wind.y * windResponse - gravity) * h2;
    p.z += vz + wind.z * windResponse * h2;
    if (flutter && flutter.amplitude !== 0) {
      const u = i / (n - 1);
      const beat = flutter.amplitude * u * Math.sin(TAU * (flutter.frequency * flutter.time - flutter.waves * u) + flutter.phase) * h2;
      faceNormal(points, i, normal);
      p.x += normal.x * beat;
      p.y += normal.y * beat;
      p.z += normal.z * beat;
    }
  }

  // Contraintes de distance (le premier point ne bouge jamais).
  for (let it = 0; it < iterations; it++) {
    for (let i = 1; i < n; i++) {
      const a = points[i - 1];
      const b = points[i];
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let dz = b.z - a.z;
      // sqrt plutot que Math.hypot : hypot protege du depassement de
      // capacite sur des vecteurs enormes ou minuscules, ce qui ne peut
      // pas arriver a l'echelle du decor, et il est quatre fois plus lent
      // (mesure : 1417 ms contre 342 ms pour trente millions d'appels).
      // Ici on est dans la boucle la plus interieure du site.
      let len = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (len < 1e-6) {
        dy = -1e-6;
        len = 1e-6;
      }
      const diff = (len - segment) / len;
      if (i === 1) {
        b.x -= dx * diff;
        b.y -= dy * diff;
        b.z -= dz * diff;
      } else {
        const half = diff * 0.5;
        a.x += dx * half;
        a.y += dy * half;
        a.z += dz * half;
        b.x -= dx * half;
        b.y -= dy * half;
        b.z -= dz * half;
      }
    }
    // Dans la boucle de relaxation (Jakobsen) : contraintes et collisions
    // se resolvent ensemble, la bande ne s'etire pas pour sortir du corps.
    if (collider) for (let i = 1; i < n; i++) pushOutOfCapsule(points[i], collider);
  }
}
