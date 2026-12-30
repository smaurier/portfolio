import { describe, expect, it } from "vitest";
import { amincir, bords, passesEnSrgb, rayonsPinceau, touffes, tracer, traitPinceau, traits, type Passes } from "./pinceau";

/**
 * LE TRAIT DU PINCEAU (30/12/2026) : le trait de la vraie 3D, stylise.
 * Choisi par Sylvain (C, docs/da/transitions-couches-etat-de-l-art.md,
 * section 2 bis) : les bords d'objet, reduits a un squelette, plus epais pres
 * et a l'ombre, effiles aux bouts.
 */

/** Une image RGBA unie de `l` x `h`, dont `peindre` choisit la couleur pixel par pixel. */
function image(l: number, h: number, peindre: (x: number, y: number) => [number, number, number]): Uint8Array {
  const d = new Uint8Array(l * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < l; x++) {
      const [r, g, b] = peindre(x, y);
      const i = (y * l + x) * 4;
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
      d[i + 3] = 255;
    }
  return d;
}

/** Un carre d'objet (id rouge, proche, normale vers nous) sur le vide. */
function scene(l = 60, h = 60): Passes {
  const dedans = (x: number, y: number) => x >= 20 && x < 40 && y >= 20 && y < 40;
  return {
    largeur: l,
    hauteur: h,
    ids: image(l, h, (x, y) => (dedans(x, y) ? [200, 30, 30] : [0, 0, 0])),
    profondeur: image(l, h, (x, y) => (dedans(x, y) ? [230, 230, 230] : [0, 0, 0])),
    normales: image(l, h, (x, y) => (dedans(x, y) ? [128, 128, 255] : [0, 0, 0])),
  };
}

const compter = (m: ArrayLike<number>) => Array.from(m).filter((v) => v > 0).length;

describe("le trait du pinceau", () => {
  it("les bords d'objet : la frontiere entre deux objets, rien a l'interieur", () => {
    const l = 20;
    const h = 10;
    const p: Passes = {
      largeur: l,
      hauteur: h,
      ids: image(l, h, (x) => (x < 10 ? [200, 30, 30] : [30, 30, 200])),
      profondeur: image(l, h, () => [128, 128, 128]),
      normales: image(l, h, () => [128, 128, 255]),
    };
    const m = bords(p);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < l; x++) {
        const attendu = x === 9 || x === 10;
        expect(m[y * l + x] > 0, `(${x}, ${y})`).toBe(attendu);
      }
  });

  it("le squelette : une barre epaisse devient un trait d'un pixel", () => {
    const l = 40;
    const h = 11;
    const m = new Uint8Array(l * h);
    for (let y = 3; y < 8; y++) for (let x = 5; x < 35; x++) m[y * l + x] = 1;
    const sq = amincir(m, l, h);
    for (let x = 8; x < 32; x++) {
      let n = 0;
      for (let y = 0; y < h; y++) n += sq[y * l + x];
      expect(n, `colonne ${x}`).toBe(1);
    }
  });

  it("les bouts trop courts tombent ; la distance aux extremites monte vers le milieu", () => {
    const l = 50;
    const h = 10;
    const sq = new Uint8Array(l * h);
    for (let x = 5; x < 35; x++) sq[5 * l + x] = 1; // un trait de 30 px
    for (let x = 40; x < 43; x++) sq[2 * l + x] = 1; // un point de 3 px
    const t = traits(sq, l, h, 18);
    expect(t.points.length).toBe(30);
    const d = (x: number) => t.distances[Array.from(t.points).indexOf(5 * l + x)];
    expect(d(5)).toBe(0);
    expect(d(34)).toBe(0);
    expect(d(19)).toBeGreaterThan(10);
  });

  it("le pinceau : plus epais pres que loin, et effile aux bouts", () => {
    const l = 40;
    const h = 4;
    const p: Passes = {
      largeur: l,
      hauteur: h,
      ids: image(l, h, () => [0, 0, 0]),
      profondeur: image(l, h, (x) => (x < 20 ? [240, 240, 240] : [40, 40, 40])),
      normales: image(l, h, () => [128, 128, 255]),
    };
    const points = Int32Array.from([1 * l + 10, 1 * l + 30, 1 * l + 2]);
    const distances = Int32Array.from([20, 20, 0]);
    const r = rayonsPinceau(points, distances, p, [0, 0, 1]);
    expect(r[0]).toBeGreaterThan(r[1]);
    expect(r[2]).toBeLessThan(r[0]);
  });

  it("le trace : un disque couvre son centre, et a peu pres sa surface", () => {
    const l = 21;
    const a = tracer(Int32Array.from([10 * l + 10]), Float32Array.from([3]), l, 21);
    expect(a[10 * l + 10]).toBe(255);
    expect(a[0]).toBe(0);
    const surface = Array.from(a).reduce((s, v) => s + v / 255, 0);
    expect(surface).toBeGreaterThan(Math.PI * 9 * 0.8);
    expect(surface).toBeLessThan(Math.PI * 9 * 1.3);
  });

  it("l'herbe en touffes : jamais sans herbe, et la meme graine donne les memes touffes", () => {
    const l = 200;
    const h = 100;
    const herbe = image(l, h, (x) => (x < 100 ? [230, 230, 230] : [0, 0, 0]));
    const a = touffes(herbe, l, h, 7);
    const b = touffes(herbe, l, h, 7);
    expect(a.length).toBeGreaterThan(0);
    expect(a).toEqual(b);
    expect(a.every(([x]) => x < 100)).toBe(true);
  });

  it("les passes rendues hors ecran sont lineaires : on les ramene en sRGB, comme l'essai", () => {
    const p = scene(4, 4);
    p.profondeur = image(4, 4, () => [0, 128, 255]);
    const s = passesEnSrgb(p);
    expect(Array.from(s.profondeur.slice(0, 4))).toEqual([0, 188, 255, 255]);
    expect(s.largeur).toBe(4);
  });

  it("une scene entiere : le carre est cerne, son interieur et le vide restent blancs", () => {
    const p = scene();
    const a = traitPinceau(p, { lumiere: [0, 0, 1], graine: 1 });
    const l = p.largeur;
    expect(a[30 * l + 20] + a[30 * l + 19] + a[30 * l + 21], "le bord gauche").toBeGreaterThan(200);
    expect(a[30 * l + 30], "le milieu du carre").toBe(0);
    expect(a[5 * l + 5], "le vide").toBe(0);
    expect(compter(a)).toBeGreaterThan(60);
  });
});
