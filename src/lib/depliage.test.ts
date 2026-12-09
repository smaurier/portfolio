import { describe, expect, it } from "vitest";
import {
  DEPLIAGE_TEMPO,
  DUREE_DEPLIAGE,
  ORDRE_DU_SOLEIL,
  avancer,
  cibleDepliage,
  nomLeve,
  pointEnVol,
  volDuPoint,
} from "./depliage";

/**
 * LE DEPLIAGE DE LA BOUSSOLE (09/12, E1 tranche 3). Le geste inverse du
 * voile : les quatre points sortent de la boussole, passent pres du cerf et
 * se posent a leur place de la rose, dans la course du soleil ; puis s'y
 * replient quand on remonte. Une seule variable d'etat, d (0 replie, 1
 * deplie), qui avance avec le temps vers sa cible : un repli au milieu d'un
 * depliage repart d'ou en sont les points, sans saut.
 */
const COMPAS = { x: 360, y: 820 };
const CERF = { x: 200, y: 450 };
const SERVICES = { x: 200, y: 140 };

describe("l'ordre du depliage", () => {
  it("suit la course du soleil : l'Est se leve, le Sud a midi, l'Ouest au couchant, le Nord la nuit", () => {
    expect(ORDRE_DU_SOLEIL).toEqual(["dore", "turquoise", "cendre", "obsidienne"]);
  });

  it("pose les points l'un apres l'autre, dans cet ordre", () => {
    const poses = (d: number) => ORDRE_DU_SOLEIL.map((dir) => volDuPoint(d, dir) >= 1);
    const instants = ORDRE_DU_SOLEIL.map((dir) => {
      for (let i = 0; i <= 1000; i++) if (volDuPoint(i / 1000, dir) >= 1) return i;
      return Infinity;
    });
    expect(instants[0]).toBeLessThan(instants[1]);
    expect(instants[1]).toBeLessThan(instants[2]);
    expect(instants[2]).toBeLessThan(instants[3]);
    expect(poses(1)).toEqual([true, true, true, true]);
    expect(ORDRE_DU_SOLEIL.map((dir) => volDuPoint(0, dir))).toEqual([0, 0, 0, 0]);
  });

  it("leve chaque nom une fois son point pose, jamais avant", () => {
    for (let i = 0; i <= 200; i++) {
      const d = i / 200;
      for (const dir of ORDRE_DU_SOLEIL) {
        if (nomLeve(d, dir) > 0) expect(volDuPoint(d, dir), `${dir} a d=${d}`).toBe(1);
      }
    }
    expect(ORDRE_DU_SOLEIL.map((dir) => nomLeve(1, dir))).toEqual([1, 1, 1, 1]);
  });
});

describe("le chemin d'un point", () => {
  it("part de la boussole et arrive a sa place", () => {
    expect(pointEnVol(COMPAS, CERF, SERVICES, 0)).toEqual(COMPAS);
    const fin = pointEnVol(COMPAS, CERF, SERVICES, 1);
    expect(fin.x).toBeCloseTo(SERVICES.x, 6);
    expect(fin.y).toBeCloseTo(SERVICES.y, 6);
  });

  it("se courbe vers le cerf : a mi-vol, il est plus pres du cerf que la ligne droite", () => {
    const milieuDroit = { x: (COMPAS.x + SERVICES.x) / 2, y: (COMPAS.y + SERVICES.y) / 2 };
    const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
    // Le mi-vol en espace : le temps est lisse, on cherche le point du
    // chemin le plus proche du cerf.
    let auPlusPres = Infinity;
    for (let i = 0; i <= 100; i++) auPlusPres = Math.min(auPlusPres, distance(pointEnVol(COMPAS, CERF, SERVICES, i / 100), CERF));
    expect(auPlusPres).toBeLessThan(distance(milieuDroit, CERF));
    // et sans courbure, c'est la ligne droite
    const droit = pointEnVol(COMPAS, CERF, SERVICES, 0.5, 0);
    expect(distance(droit, milieuDroit)).toBeLessThan(1e-6);
  });

  it("ne fait pas d'a-coup : deux instants voisins donnent deux points voisins", () => {
    let precedent = pointEnVol(COMPAS, CERF, SERVICES, 0);
    for (let i = 1; i <= 100; i++) {
      const p = pointEnVol(COMPAS, CERF, SERVICES, i / 100);
      expect(Math.hypot(p.x - precedent.x, p.y - precedent.y)).toBeLessThan(40);
      precedent = p;
    }
  });
});

describe("l'horloge du depliage", () => {
  it("se deplie en DUREE_DEPLIAGE secondes, et se replie plus vite", () => {
    let d = 0;
    let t = 0;
    while (d < 1 && t < 10) {
      d = avancer(d, 1, 1 / 60);
      t += 1 / 60;
    }
    expect(t).toBeCloseTo(DUREE_DEPLIAGE, 1);
    let r = 1;
    let u = 0;
    while (r > 0 && u < 10) {
      r = avancer(r, 0, 1 / 60);
      u += 1 / 60;
    }
    expect(u).toBeCloseTo(DEPLIAGE_TEMPO.repli, 1);
    expect(u).toBeLessThan(t);
  });

  it("reste entre 0 et 1, et ne bouge pas quand il est arrive", () => {
    expect(avancer(1, 1, 0.5)).toBe(1);
    expect(avancer(0, 0, 0.5)).toBe(0);
    expect(avancer(0.98, 1, 10)).toBe(1);
    expect(avancer(0.1, 0, 10)).toBe(0);
  });

  it("repart d'ou il en est quand la cible change en plein vol", () => {
    const d = avancer(0.4, 0, 1 / 60);
    expect(d).toBeLessThan(0.4);
    expect(d).toBeGreaterThan(0.3);
  });

  it("ignore un saut d'horloge (onglet en arriere-plan) : un pas vaut au plus un dixieme de seconde", () => {
    expect(avancer(0, 1, 30)).toBeCloseTo(0.1 / DUREE_DEPLIAGE, 6);
  });
});

describe("quand se deplier", () => {
  it("une fois la rose pleinement la, et se replie des qu'on la quitte", () => {
    expect(cibleDepliage("tenue")).toBe(1);
    expect(cibleDepliage("entree")).toBe(0);
    expect(cibleDepliage("avant")).toBe(0);
  });
});
