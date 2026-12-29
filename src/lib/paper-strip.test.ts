import { describe, expect, it } from "vitest";
import { createStrip, stepStrip } from "./paper-strip";

const NO_WIND = { x: 0, y: 0, z: 0 };
const PIN = { x: 0, y: 2, z: 0 };

function segmentLengths(points: { x: number; y: number; z: number }[]) {
  const out: number[] = [];
  for (let i = 1; i < points.length; i++) {
    out.push(Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y, points[i].z - points[i - 1].z));
  }
  return out;
}

describe("createStrip (une bandelette de papier amate : chaine de points Verlet)", () => {
  it("cree N points, le premier epingle a l'ancre, de longueur totale demandee", () => {
    const strip = createStrip(8, 0.7, PIN);
    expect(strip.points).toHaveLength(8);
    expect(strip.points[0]).toMatchObject(PIN);
    expect(strip.segment).toBeCloseTo(0.1, 6);
  });
});

describe("stepStrip (gravite, vent, contraintes de distance)", () => {
  it("le point epingle suit l'ancre, meme si elle bouge", () => {
    const strip = createStrip(6, 0.5, PIN);
    const moved = { x: 0.3, y: 2.1, z: -0.2 };
    stepStrip(strip, 1 / 60, moved, NO_WIND);
    expect(strip.points[0]).toMatchObject(moved);
  });

  it("sans vent, la bandelette pend sous l'ancre apres une seconde", () => {
    const strip = createStrip(6, 0.5, PIN);
    for (let i = 0; i < 60; i++) stepStrip(strip, 1 / 60, PIN, NO_WIND);
    const last = strip.points[strip.points.length - 1];
    expect(last.y).toBeLessThan(PIN.y - 0.3);
    expect(Math.abs(last.x)).toBeLessThan(0.05);
  });

  it("les segments gardent leur longueur (contrainte satisfaite a 5 % pres)", () => {
    const strip = createStrip(8, 0.7, PIN);
    for (let i = 0; i < 120; i++) stepStrip(strip, 1 / 60, PIN, { x: -3, y: 0, z: 1 });
    for (const len of segmentLengths(strip.points)) {
      expect(len).toBeGreaterThan(strip.segment * 0.95);
      expect(len).toBeLessThan(strip.segment * 1.05);
    }
  });

  it("dans le vent d'Est en Ouest (-x), la bandelette s'oriente vers -x", () => {
    const strip = createStrip(8, 0.7, PIN);
    for (let i = 0; i < 180; i++) stepStrip(strip, 1 / 60, PIN, { x: -6, y: 0, z: 0 });
    const last = strip.points[strip.points.length - 1];
    expect(last.x).toBeLessThan(-0.3);
  });

  it("reste stable : pas de NaN ni d'explosion sur un gros pas de temps", () => {
    const strip = createStrip(8, 0.7, PIN);
    for (let i = 0; i < 30; i++) stepStrip(strip, 0.1, PIN, { x: -8, y: 2, z: -3 });
    for (const p of strip.points) {
      expect(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z)).toBe(true);
      expect(Math.hypot(p.x - PIN.x, p.y - PIN.y, p.z - PIN.z)).toBeLessThan(0.7 + 0.05);
    }
  });
});

/** Plus grand ecart d'un point a la corde ancre-bout, rapporte a la corde. */
function bend(points: { x: number; y: number; z: number }[]): number {
  const a = points[0];
  const b = points[points.length - 1];
  const ab = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
  const l2 = ab.x * ab.x + ab.y * ab.y + ab.z * ab.z;
  let worst = 0;
  for (const p of points) {
    const ap = { x: p.x - a.x, y: p.y - a.y, z: p.z - a.z };
    const k = (ap.x * ab.x + ap.y * ab.y + ap.z * ab.z) / l2;
    worst = Math.max(worst, Math.hypot(ap.x - ab.x * k, ap.y - ab.y * k, ap.z - ab.z * k));
  }
  return worst / Math.sqrt(l2);
}

describe("le battement (29/12, #284 : une bande droite se lit comme un piquet)", () => {
  const WIND = { x: -2, y: 0, z: 0.4 };

  it("sans battement, une chaine dans un vent constant se fige en ligne droite (le defaut)", () => {
    const strip = createStrip(9, 0.45, PIN);
    for (let i = 0; i < 240; i++) stepStrip(strip, 1 / 60, PIN, WIND, { gravity: 5 });
    expect(bend(strip.points)).toBeLessThan(0.02);
  });

  it("avec battement, une onde court le long de la bande : elle ondule, sans se rompre", () => {
    const strip = createStrip(9, 0.45, PIN);
    let most = 0;
    for (let i = 0; i < 240; i++) {
      stepStrip(strip, 1 / 60, PIN, WIND, { gravity: 5, flutter: { amplitude: 6, frequency: 1.3, waves: 1.2, time: i / 60, phase: 0 } });
      if (i >= 120) most = Math.max(most, bend(strip.points));
    }
    expect(most).toBeGreaterThan(0.06);
    expect(most).toBeLessThan(0.4);
    for (const len of segmentLengths(strip.points)) expect(Math.abs(len - strip.segment) / strip.segment).toBeLessThan(0.05);
  });

  it("le battement est une onde : le bout ne bat pas en phase avec le milieu", () => {
    const strip = createStrip(9, 0.45, PIN);
    const mid: number[] = [];
    const tip: number[] = [];
    for (let i = 0; i < 240; i++) {
      stepStrip(strip, 1 / 60, PIN, NO_WIND, { gravity: 5, flutter: { amplitude: 6, frequency: 1.3, waves: 1.2, time: i / 60, phase: 0 } });
      if (i >= 120) {
        mid.push(strip.points[4].x);
        tip.push(strip.points[8].x);
      }
    }
    const peak = (s: number[]) => s.indexOf(Math.max(...s));
    expect(peak(mid)).not.toBe(peak(tip));
  });
});

describe("le collider (29/12, #284 : les bandes du dos se posent sur le corps au lieu de le traverser)", () => {
  // Un tronc couche le long de z, rayon 0,3, la bande epinglee sur son flanc haut.
  const A = { x: 0, y: 0, z: -1 };
  const B = { x: 0, y: 0, z: 1 };
  const ON_FLANK = { x: 0.2, y: 0.24, z: 0 };

  it("sans collider, la bande pend a travers le tronc", () => {
    const strip = createStrip(9, 0.5, ON_FLANK);
    for (let i = 0; i < 120; i++) stepStrip(strip, 1 / 60, ON_FLANK, NO_WIND);
    expect(Math.min(...strip.points.map((p) => Math.hypot(p.x, p.y)))).toBeLessThan(0.25);
  });

  it("avec collider, aucun point n'entre dans le tronc : elle s'y pose, meme poussee contre lui", () => {
    const strip = createStrip(9, 0.5, ON_FLANK);
    for (let i = 0; i < 120; i++) stepStrip(strip, 1 / 60, ON_FLANK, { x: -1.8, y: 0, z: 0 }, { gravity: 5, collider: { a: A, b: B, radius: 0.3 } });
    for (const p of strip.points.slice(1)) expect(Math.hypot(p.x, p.y)).toBeGreaterThan(0.3 * 0.97);
    // Et elle descend le long du flanc, sous l'epingle.
    expect(strip.points[8].y).toBeLessThan(ON_FLANK.y - 0.2);
  });

  it("le collider suit ses extremites : au-dela du segment, c'est une calotte", () => {
    const strip = createStrip(5, 0.3, { x: 0, y: 0.35, z: 1.2 });
    for (let i = 0; i < 120; i++) stepStrip(strip, 1 / 60, { x: 0, y: 0.35, z: 1.2 }, NO_WIND, { collider: { a: A, b: B, radius: 0.3 } });
    for (const p of strip.points.slice(1)) expect(Math.hypot(p.x, p.y, Math.max(0, p.z - 1))).toBeGreaterThan(0.3 * 0.97);
  });
});

describe("la longueur d'un segment, sqrt plutot que Math.hypot", () => {
  it("donne le meme nombre a l'echelle du decor", () => {
    // Math.hypot protege du depassement de capacite : il met les
    // composantes a l'echelle avant d'elever au carre. A l'echelle du
    // decor (quelques dizaines d'unites), cette protection ne sert a rien
    // et coute quatre fois le temps de calcul. Ce test fixe l'hypothese :
    // si un jour on simule des distances astronomiques, il tombera.
    for (const [x, y, z] of [
      [0.4, -1.2, 3],
      [1e-6, 0, 0],
      [37, -12, 4],
      [0.05, 0.05, 0.05],
    ]) {
      expect(Math.sqrt(x * x + y * y + z * z)).toBeCloseTo(Math.hypot(x, y, z), 12);
    }
  });
});
