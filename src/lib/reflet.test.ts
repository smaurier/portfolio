import { describe, expect, it } from "vitest";
import { NEUTRAL_GRADE } from "./direction-grade";
import {
  REFLET,
  REFLET_PAPER,
  REFLET_SOL,
  approachReflet,
  refletFogColor,
  refletFogRange,
  refletGrade,
  refletK,
  refletLight,
  refletSol,
  refletStarOpacity,
} from "./reflet";

describe("le reflet : la scene dans le miroir", () => {
  it("la nuit est k = 0, la face claire k = 1", () => {
    expect(refletK("dark")).toBe(0);
    expect(refletK("light")).toBe(1);
  });

  it("approche exponentielle qui converge vraiment (snap sous epsilon)", () => {
    let k = 0;
    for (let i = 0; i < 200; i++) k = approachReflet(k, 1, 0.06);
    expect(k).toBe(1);
    k = 1;
    for (let i = 0; i < 200; i++) k = approachReflet(k, 0, 0.06);
    expect(k).toBe(0);
    // Sous mouvement reduit on passe alpha 1 : la cible tout de suite.
    expect(approachReflet(0, 1, 1)).toBe(1);
  });

  it("a k = 0, rien ne change (identite : la nuit ne bouge pas d'un poil)", () => {
    const fog = { r: 0, g: 25, b: 16 };
    expect(refletFogColor(fog, 0)).toEqual(fog);
    expect(refletFogRange({ near: 10, far: 34 }, 0)).toEqual({ near: 10, far: 34 });
    expect(refletLight(0)).toEqual({ ambientScale: 1, directionalScale: 1, paperMix: 0, hearthScale: 1 });
    expect(refletGrade(NEUTRAL_GRADE, 0)).toEqual(NEUTRAL_GRADE);
    expect(refletStarOpacity(0)).toBe(1);
  });

  it("a plein reflet, le brouillard est du papier qui garde un souvenir de la direction", () => {
    const c = refletFogColor({ r: 0, g: 25, b: 16 }, 1);
    // Presque le papier, mais pas tout a fait : la teinte de la direction
    // reste dans l'horizon.
    expect(c.r).toBeGreaterThan(200);
    expect(c.r).toBeLessThan(REFLET_PAPER.r);
    expect(c.g).toBeGreaterThan(c.b);
  });

  it("a plein reflet, l'horizon se dissout plus pres (un dessin sur amate) et la lumiere monte", () => {
    const r = refletFogRange({ near: 10, far: 34 }, 1);
    // Le near ne bouge pas : le brouillard ne touche jamais la scene proche.
    expect(r.near).toBe(10);
    expect(r.far).toBeLessThan(34);
    expect(r.near).toBeLessThan(r.far);
    const l = refletLight(1);
    expect(l.ambientScale).toBe(REFLET.ambient);
    expect(l.directionalScale).toBe(REFLET.directional);
    expect(l.paperMix).toBe(REFLET.ambientPaper);
  });

  it("a plein reflet, le foyer ne brule pas le papier (F4a, 07/12/2026)", () => {
    // Le foyer du Centre est une lumiere ponctuelle a 0,9 du sol. A pleine
    // intensite sur le sol clair du reflet, elle saturait en une tache rouge
    // (3,5 % de rouge sature au centre de l'image). Mesure sur le site en
    // ligne : plus aucun rouge sature des un facteur 0,3. En plein jour, un
    // feu n'eclaire presque rien autour de lui.
    const l = refletLight(1);
    expect(l.hearthScale).toBeCloseTo(REFLET.hearth, 10);
    expect(REFLET.hearth).toBeGreaterThanOrEqual(0);
    expect(REFLET.hearth).toBeLessThan(0.3);
    // LE SOL PROCHE DU TELEPHONE (08/12) : a 0,15, plus de rouge sature au
    // bureau, mais sur mobile la camera voit plus de sol proche et il restait
    // un voile brun-rouge (22 % du bas de l'ecran, 8,5 % a 0,05, 2,8 % sans
    // foyer). Dosage choisi par Sylvain : 0,05 au plus.
    expect(REFLET.hearth).toBeLessThanOrEqual(0.05);
    // LE SOL S'ECLAIRCIT LE JOUR (08/12, F4h) : sur un sol de terre moyenne,
    // meme 0,05 mettait un halo orange-rouge autour du cerf sur mobile.
    // Decision de Sylvain : le foyer n'eclaire plus du tout en face claire ;
    // les braises restent visibles par leurs propres sprites.
    expect(REFLET.hearth).toBe(0);
    // La nuit, le foyer reste entier : c'est la source du theatre.
    expect(refletLight(0).hearthScale).toBe(1);
  });

  it("le sol suit la face : brun-noir la nuit, terre moyenne le jour (F4h, 08/12/2026)", () => {
    // Le sol du Centre etait brun presque noir dans les deux faces : de jour,
    // une bande sombre occupait le bas de l'ecran mobile (58 % de pixels
    // sombres), prise d'abord pour de la fumee. Teinte de jour choisie par
    // Sylvain sur quatre essais appliques en direct.
    expect(refletSol(0)).toEqual(REFLET_SOL.nuit);
    expect(REFLET_SOL.nuit).toEqual({ r: 0x24, g: 0x1d, b: 0x14 });
    expect(refletSol(1)).toEqual(REFLET_SOL.jour);
    expect(REFLET_SOL.jour).toEqual({ r: 0x8b, g: 0x7a, b: 0x60 });
    const lum = (c: { r: number; g: number; b: number }) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    expect(lum(refletSol(0.5))).toBeGreaterThan(lum(REFLET_SOL.nuit));
    expect(lum(refletSol(0.5))).toBeLessThan(lum(REFLET_SOL.jour));
  });

  it("le grade du reflet se compose PAR-DESSUS celui de la direction", () => {
    const nord = { vignetteAdd: 0.1, bloomScale: 0.7, saturation: -0.15 };
    const g = refletGrade(nord, 1);
    expect(g.vignetteAdd).toBeCloseTo(0.1 + REFLET.vignetteAdd);
    expect(g.bloomScale).toBeCloseTo(0.7 * REFLET.bloomScale);
    expect(g.saturation).toBeCloseTo(-0.15 + REFLET.saturation);
    // A mi-chemin, a mi-chemin.
    expect(refletGrade(NEUTRAL_GRADE, 0.5).vignetteAdd).toBeCloseTo(REFLET.vignetteAdd / 2);
  });

  it("les etoiles s'effacent dans le reflet", () => {
    expect(refletStarOpacity(1)).toBe(0);
    expect(refletStarOpacity(0.5)).toBeCloseTo(0.5);
  });
});

import { REFLET_SKY_PAPER, bodiesInInk, fogPaperFor, haloSurPapier, refletFogColorFor, refletSkyMix } from "./reflet";

describe("le reflet, lot 3 : direction par direction", () => {
  it("l'Ouest et l'Est gardent plus de leur teinte dans la brume", () => {
    expect(fogPaperFor("cendre")).toBeLessThan(fogPaperFor("jade"));
    expect(fogPaperFor("dore")).toBeLessThan(fogPaperFor("jade"));
    expect(fogPaperFor(undefined)).toBe(REFLET.fogPaper);
    // Le Nord (12/12, F4e) : tout papier, ses montagnes noyees ne se
    // decoupent plus en aplats gris, elles se dissolvent dans le papier.
    expect(fogPaperFor("obsidienne")).toBe(1);
    expect(refletFogColorFor({ r: 36, g: 18, b: 58 }, 1, "obsidienne")).toEqual(REFLET_PAPER);
    const nuit = { r: 120, g: 60, b: 90 };
    const ouest = refletFogColorFor(nuit, 1, "cendre");
    const centre = refletFogColorFor(nuit, 1, "jade");
    // Plus loin du papier a l'Ouest qu'au Centre.
    expect(REFLET_PAPER.r - ouest.r).toBeGreaterThan(REFLET_PAPER.r - centre.r);
    // A k = 0, la nuit, quelle que soit la direction.
    expect(refletFogColorFor(nuit, 0, "cendre")).toEqual(nuit);
  });

  it("le dome de ciel passe dans le papier en gardant un lavis", () => {
    expect(refletSkyMix(0)).toBe(0);
    expect(refletSkyMix(1)).toBe(REFLET_SKY_PAPER);
    expect(REFLET_SKY_PAPER).toBeLessThan(1);
  });

  it("les astres passent a l'encre a mi-reflet", () => {
    expect(bodiesInInk(0)).toBe(false);
    expect(bodiesInInk(0.49)).toBe(false);
    expect(bodiesInInk(0.5)).toBe(true);
    expect(bodiesInInk(1)).toBe(true);
  });

  it("les halos additifs brillent la nuit et ne restent pas sur le papier (F4c)", () => {
    expect(haloSurPapier(0)).toBe(1);
    expect(haloSurPapier(1)).toBe(0);
    expect(haloSurPapier(0.5)).toBeCloseTo(0.5);
    expect(haloSurPapier(1.2)).toBe(0);
    expect(haloSurPapier(-0.1)).toBe(1);
  });
});

import { approachPapier, refletFogColorPapier } from "./reflet";

/**
 * LA PART DE PAPIER PASSE COMME LA TEINTE (29/12, N20). En face claire, le
 * brouillard est du papier qui garde un souvenir de la direction, dans une
 * part propre a chacune (le Nord tout papier, l'Est 0,78). Cette part
 * suivait la route : au changement de page, elle sautait d'une image
 * (Nord vers Est, 94 % du passage en une image), quand la teinte, elle,
 * traverse depuis le 16/09. Elle traverse a son tour.
 */
describe("approachPapier (la part de papier en fondu)", () => {
  it("premiere image : elle se pose sur sa cible", () => {
    expect(approachPapier(null, 0.78, 0.1)).toBe(0.78);
  });
  it("ensuite elle va vers la cible d'une fraction par image, sans sauter", () => {
    const a = approachPapier(1, 0.78, 0.1);
    expect(a).toBeLessThan(1);
    expect(a).toBeGreaterThan(0.78);
    expect(a).toBeCloseTo(1 - 0.022, 6);
  });
  it("elle finit par s'y poser", () => {
    let p = 1;
    for (let i = 0; i < 200; i++) p = approachPapier(p, 0.78, 0.1);
    expect(p).toBe(0.78);
  });
  it("avec la part de la direction, la couleur est celle d'avant", () => {
    const nuit = { r: 40, g: 30, b: 60 };
    expect(refletFogColorPapier(nuit, 0.7, fogPaperFor("dore"))).toEqual(refletFogColorFor(nuit, 0.7, "dore"));
  });
});
