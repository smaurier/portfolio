import { describe, expect, it } from "vitest";
import { ALLUMAGE, REPOS_MAX_MS, VACILLE, allumee, peutVaciller } from "./etincelle";
import { pointEnVol } from "./depliage";

/**
 * LES ETINCELLES DU FOYER (09/12, E1, choix de Sylvain sur la planche : B).
 * Les quatre points de la boussole s'allument en passant sur le cerf, sur le
 * feu du Centre, et se posent en etincelles dans la rose ; elles vacillent,
 * puis se reposent. Le survol ou le focus clavier les ranime.
 */
const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** Des trajets releves sur le site (telephone et bureau), boussole -> rose. */
const TRAJETS = [
  { depart: { x: 360, y: 820 }, centre: { x: 200, y: 450 }, arrivee: { x: 200, y: 140 } },
  { depart: { x: 372, y: 806 }, centre: { x: 206, y: 452 }, arrivee: { x: 386, y: 452 } },
  { depart: { x: 1350, y: 820 }, centre: { x: 720, y: 450 }, arrivee: { x: 375, y: 450 } },
  { depart: { x: 1338, y: 832 }, centre: { x: 720, y: 450 }, arrivee: { x: 720, y: 790 } },
];

describe("l'allumage", () => {
  it("se fait la ou le vol passe au plus pres du cerf", () => {
    for (const { depart, centre, arrivee } of TRAJETS) {
      let auPlusPres = 0;
      for (let i = 0; i <= 200; i++) {
        const t = i / 200;
        if (distance(pointEnVol(depart, centre, arrivee, t), centre) < distance(pointEnVol(depart, centre, arrivee, auPlusPres), centre)) auPlusPres = t;
      }
      expect(Math.abs(ALLUMAGE - auPlusPres), `${JSON.stringify(depart)} -> ${JSON.stringify(arrivee)}`).toBeLessThan(0.15);
    }
  });

  it("une braise avant le feu, une etincelle apres ; repliee, elle s'y eteint de meme", () => {
    expect(allumee(0)).toBe(false);
    expect(allumee(ALLUMAGE - 0.01)).toBe(false);
    expect(allumee(ALLUMAGE)).toBe(true);
    expect(allumee(1)).toBe(true);
  });
});

describe("le vacillement", () => {
  it("se repose en moins de cinq secondes (RGAA 13.8)", () => {
    expect(VACILLE.duree * VACILLE.iterations).toBeLessThanOrEqual(REPOS_MAX_MS);
    expect(REPOS_MAX_MS).toBeLessThanOrEqual(5000);
  });

  it("part du repos et y revient : rien ne saute au debut ni a la fin", () => {
    for (const pistes of [VACILLE.rayons, VACILLE.halo]) {
      const premiere = pistes[0];
      const derniere = pistes[pistes.length - 1];
      expect(premiere.offset).toBe(0);
      expect(derniere.offset).toBe(1);
      const { offset: _a, easing: _b, ...debut } = premiere;
      const { offset: _c, easing: _d, ...fin } = derniere;
      void _a;
      void _b;
      void _c;
      void _d;
      expect(fin).toEqual(debut);
    }
    expect(VACILLE.rayons[0].transform).toBe("scale(1, 1) rotate(0deg)");
    expect(VACILLE.halo[0].opacity).toBe(VACILLE.haloAuRepos);
  });

  it("ne vacille ni en mouvement reduit, ni en pause", () => {
    expect(peutVaciller({ reduit: false, enPause: false })).toBe(true);
    expect(peutVaciller({ reduit: true, enPause: false })).toBe(false);
    expect(peutVaciller({ reduit: false, enPause: true })).toBe(false);
  });
});
