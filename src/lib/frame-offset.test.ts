import { describe, expect, it } from "vitest";
import { PerspectiveCamera, Vector3 } from "three";
import { estPortraitTablette, FRAME_RISE, FRAME_SHIFT, filmOffsetFor, frameRiseFor, frameShiftFor, poserMontee } from "./frame-offset";

/**
 * LE CADRE DECALE (10/09, arbitrage de Sylvain : colonne a gauche, sujet a
 * droite). L'oracle n'est pas un nombre de millimetres de pellicule, c'est
 * une position a l'ecran : le sujet, a l'origine du monde, doit tomber aux
 * DEUX TIERS du cadre, sans qu'on touche ni a la trajectoire ni a la visee.
 */
function cameraQuiViseLOrigine(fov: number, aspect: number): PerspectiveCamera {
  const c = new PerspectiveCamera(fov, aspect, 0.1, 100);
  c.position.set(0, 2, 5.5);
  c.lookAt(0, 1, 0);
  c.updateMatrixWorld(true);
  return c;
}

describe("filmOffsetFor (le sujet aux deux tiers du cadre)", () => {
  it("sans decalage, le sujet est au milieu", () => {
    const c = cameraQuiViseLOrigine(45, 16 / 9);
    c.filmOffset = filmOffsetFor(0, c);
    c.updateProjectionMatrix();
    const p = new Vector3(0, 1, 0).project(c);
    expect(p.x).toBeCloseTo(0, 6);
  });

  it("avec le decalage plein, le sujet tombe aux deux tiers, a droite", () => {
    for (const [fov, aspect] of [[45, 16 / 9], [58, 9 / 16], [40, 4 / 3]] as const) {
      const c = cameraQuiViseLOrigine(fov, aspect);
      c.filmOffset = filmOffsetFor(FRAME_SHIFT, c);
      c.updateProjectionMatrix();
      const p = new Vector3(0, 1, 0).project(c);
      // Le cadre va de -1 a 1 : les deux tiers, c'est x = 1/3.
      expect(p.x, "fov " + fov + " aspect " + aspect).toBeCloseTo(2 * FRAME_SHIFT, 4);
      expect(p.y).toBeCloseTo(0, 6);
    }
  });

  it("est lineaire dans la fraction : la moitie du decalage, la moitie du chemin", () => {
    const c = cameraQuiViseLOrigine(45, 16 / 9);
    c.filmOffset = filmOffsetFor(FRAME_SHIFT / 2, c);
    c.updateProjectionMatrix();
    expect(new Vector3(0, 1, 0).project(c).x).toBeCloseTo(FRAME_SHIFT, 4);
  });

  it("ne change pas la visee : le sujet ne monte ni ne descend", () => {
    const c = cameraQuiViseLOrigine(45, 16 / 9);
    const avant = new Vector3(0, 1, 0).project(c.clone()).y;
    c.filmOffset = filmOffsetFor(FRAME_SHIFT, c);
    c.updateProjectionMatrix();
    expect(new Vector3(0, 1, 0).project(c).y).toBeCloseTo(avant, 6);
  });
});

describe("frameShiftFor (qui a droit au decalage)", () => {
  it("nul au Centre, qui n'a pas de colonne, et sur mobile, ou elle est pleine largeur", () => {
    expect(frameShiftFor("jade", false)).toBe(0);
    for (const d of ["dore", "turquoise", "cendre", "obsidienne"] as const) {
      expect(frameShiftFor(d, true), d + " mobile").toBe(0);
    }
  });

  it("plein sur les quatre directions, au bureau", () => {
    for (const d of ["dore", "turquoise", "cendre", "obsidienne"] as const) {
      expect(frameShiftFor(d, false), d).toBe(FRAME_SHIFT);
    }
  });

  it("le sixieme : du milieu aux deux tiers", () => {
    expect(FRAME_SHIFT).toBeCloseTo(1 / 6, 12);
  });
});

/**
 * LE SUJET MONTE QUAND LE TEXTE VIENT D'EN BAS (17/12, Sylvain : « sur
 * mobile, le texte vient par-dessus l'image et la mange »). Le pendant
 * telephone du cadre decale : au bureau la colonne tient le tiers gauche et
 * le sujet glisse a droite ; au telephone les cartes entrent par le bas et
 * le sujet monte. Meme oracle : une position a l'ecran, sans toucher ni a
 * la trajectoire ni a la visee.
 */
describe("poserMontee (le sujet plus haut dans le cadre)", () => {
  it("sans montee, le sujet reste au milieu, et la projection est celle d'avant", () => {
    const c = cameraQuiViseLOrigine(58, 412 / 839);
    const avant = new Vector3(0, 1, 0).project(c.clone());
    poserMontee(c, 0);
    c.updateProjectionMatrix();
    const p = new Vector3(0, 1, 0).project(c);
    expect(p.x).toBeCloseTo(avant.x, 6);
    expect(p.y).toBeCloseTo(avant.y, 6);
  });

  it("avec la montee pleine, le sujet monte de FRAME_RISE de la hauteur, sans glisser de cote", () => {
    for (const [fov, aspect] of [[58, 412 / 839], [58, 393 / 851], [53, 360 / 780]] as const) {
      const c = cameraQuiViseLOrigine(fov, aspect);
      poserMontee(c, FRAME_RISE);
      c.updateProjectionMatrix();
      const p = new Vector3(0, 1, 0).project(c);
      // Le cadre va de -1 (bas) a 1 (haut) : monter d'une fraction f de la
      // hauteur, c'est y = 2f.
      expect(p.y, "fov " + fov + " aspect " + aspect).toBeCloseTo(2 * FRAME_RISE, 4);
      expect(p.x).toBeCloseTo(0, 6);
    }
  });

  it("ne touche pas au format : le redimensionnement de r3f garde la montee", () => {
    const c = cameraQuiViseLOrigine(58, 412 / 839);
    poserMontee(c, FRAME_RISE);
    expect(c.aspect).toBeCloseTo(412 / 839, 12);
    // r3f, au redimensionnement : il pose le format et recalcule.
    c.aspect = 393 / 851;
    c.updateProjectionMatrix();
    const p = new Vector3(0, 1, 0).project(c);
    expect(p.y).toBeCloseTo(2 * FRAME_RISE, 4);
  });

  it("dit s'il a change quelque chose, pour ne recalculer la projection qu'alors", () => {
    const c = cameraQuiViseLOrigine(58, 412 / 839);
    expect(poserMontee(c, 0), "rien a poser").toBe(false);
    expect(poserMontee(c, FRAME_RISE)).toBe(true);
    expect(poserMontee(c, FRAME_RISE), "deja posee").toBe(false);
    expect(poserMontee(c, 0), "retiree").toBe(true);
  });
});

describe("frameRiseFor (qui a droit a la montee)", () => {
  it("nulle au bureau, ou la colonne tient le tiers gauche", () => {
    expect(frameRiseFor(false)).toBe(0);
  });

  // Le Centre en etait exclu depuis le 10/10 (« le cerf au centre ») ; le
  // 29/12 (#278), la carte du hero le recouvrait au telephone, et Sylvain :
  // « Le point focal doit aussi toujours rester le cerf ». Le texte de
  // l'accueil vient d'en bas comme ailleurs : le cerf monte comme ailleurs.
  it("pleine au telephone, sur les cinq pages, le Centre compris", () => {
    expect(frameRiseFor(true)).toBe(FRAME_RISE);
  });

  // 31/12 (#281) : en portrait, de 768 a 1024 px, le chant des pages se pose
  // en bas comme au telephone ; le texte vient d'en bas, le sujet monte.
  it("pleine sur tablette en portrait, nulle en paysage", () => {
    expect(frameRiseFor(false, estPortraitTablette(768, 1024))).toBe(FRAME_RISE);
    expect(frameRiseFor(false, estPortraitTablette(1024, 1366))).toBe(FRAME_RISE);
    expect(frameRiseFor(false, estPortraitTablette(1024, 768))).toBe(0);
    expect(frameRiseFor(false, estPortraitTablette(1440, 900))).toBe(0);
    expect(estPortraitTablette(1200, 1600)).toBe(false);
  });
});
