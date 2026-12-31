import { describe, expect, it } from "vitest";
import { boiteDuCerf, couleurDuCerf, DUREE_DU_CALAGE, partDuCalage, piedsDe, transformDuCalage, vuDeFace } from "./calage";

/** Une image de 6 x 4 : du noir, et deux morceaux du cerf de (2, 1) a (3, 2). */
function image(): Uint8Array {
  const px = new Uint8Array(6 * 4 * 4);
  for (const [x, y, i] of [[2, 1, 0], [3, 1, 0], [2, 2, 1], [3, 2, 1]]) px.set([...couleurDuCerf(i), 255], (y * 6 + x) * 4);
  // Un objet voisin, de la teinte la plus proche qu'un autre puisse prendre : ce n'est pas le cerf.
  px.set([252, 6, 249, 255], (3 * 6 + 5) * 4);
  return px;
}

/** Applique `translate(a b) scale(s) translate(c d)` a un point. */
function appliquer(t: string, x: number, y: number): [number, number] {
  const n = t.match(/-?[\d.]+/g)!.map(Number);
  const [a, b, s, c, d] = n;
  return [a + s * (x + c), b + s * (y + d)];
}

describe("le cerf cale sur le cerf 3D", () => {
  it("trouve le cerf dans la passe des identifiants, tous ses morceaux et lui seul", () => {
    expect(boiteDuCerf(image(), 6, 4)).toEqual({ x: 2, y: 1, w: 2, h: 2 });
    expect(boiteDuCerf(new Uint8Array(6 * 4 * 4), 6, 4)).toBeNull();
  });

  it("donne a chaque morceau du cerf sa couleur, pour que le pinceau garde leurs bords", () => {
    expect(couleurDuCerf(0)).not.toEqual(couleurDuCerf(1));
  });

  it("de face quand il est plus haut que large, de profil sinon", () => {
    expect(vuDeFace({ x: 0, y: 0, w: 60, h: 110 })).toBe(true);
    expect(vuDeFace({ x: 0, y: 0, w: 140, h: 110 })).toBe(false);
  });

  it("part de la place du cerf 3D : ses pieds sur les siens, sa hauteur", () => {
    const sien = piedsDe({ x: 372, y: 387, w: 300, h: 240 });
    const cale = { x: 500, y: 520, h: 110 };
    const t = transformDuCalage(sien, cale, 1)!;
    const [px, py] = appliquer(t, sien.x, sien.y);
    expect(px).toBeCloseTo(cale.x, 1);
    expect(py).toBeCloseTo(cale.y, 1);
    // Le haut de sa boite tombe au haut de celle du cerf 3D.
    expect(appliquer(t, sien.x, sien.y - sien.h)[1]).toBeCloseTo(cale.y - cale.h, 1);
  });

  it("arrive a sa place sans transformation, en passant par l'entre-deux", () => {
    const sien = { x: 522, y: 627, h: 240 };
    const cale = { x: 500, y: 520, h: 110 };
    expect(transformDuCalage(sien, cale, 0)).toBeNull();
    const [, mi] = appliquer(transformDuCalage(sien, cale, 0.5)!, sien.x, sien.y);
    expect(mi).toBeCloseTo((sien.y + cale.y) / 2, 1);
  });

  it("reste cale tant que le passage dure, puis glisse sans a-coup jusqu'a sa place", () => {
    expect(partDuCalage(null)).toBe(1);
    expect(partDuCalage(0)).toBe(1);
    expect(partDuCalage(DUREE_DU_CALAGE)).toBe(0);
    let avant = 1;
    for (let t = 0; t <= DUREE_DU_CALAGE; t += 16) {
      const k = partDuCalage(t);
      expect(k).toBeLessThanOrEqual(avant);
      expect(avant - k).toBeLessThan(0.03);
      avant = k;
    }
  });
});
