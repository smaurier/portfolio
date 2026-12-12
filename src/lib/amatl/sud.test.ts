import { describe, expect, it } from "vitest";
import { etatSud, prochainFeu, teinteSud, traitEnChute } from "./sud";

/**
 * LE RECIT DU SUD, PORTE DE LA PLANCHE D'ESSAI (12/12). Les valeurs de
 * reference sont celles que rend le script d'origine (sud1.cjs).
 */
describe("le feu du Sud", () => {
  it("il tombe passe 0,52, et sa trace s'efface si l'on remonte sous 0,45", () => {
    expect(prochainFeu("attend", 0.51, false)).toBe("attend");
    expect(prochainFeu("attend", 0.52, false)).toBe("tombe");
    expect(prochainFeu("trace", 0.46, false)).toBe("trace");
    expect(prochainFeu("trace", 0.44, false)).toBe("attend");
    expect(prochainFeu("tombe", 0.44, false)).toBe("attend");
  });
  it("en mouvement reduit, pas de chute : la trace ou l'attente", () => {
    expect(prochainFeu("attend", 0.9, true)).toBe("trace");
  });
  it("le trait accelere sur sa courbe, la tete devant, et grandit", () => {
    const m = traitEnChute(0.5);
    expect([+m.x.toFixed(1), +m.y.toFixed(1), +m.rotation.toFixed(1), +m.echelle.toFixed(3)]).toEqual([408.9, 331.6, 371.5, 0.725]);
  });
});

describe("la planche du Sud", () => {
  it("le ciel passe du bleu de la nuit au turquoise, puis a la lumiere de midi", () => {
    expect(teinteSud(0.36).couleur).toBe("rgb(31,100,118)");
    expect(teinteSud(0.36).opacite).toBeCloseTo(0.66);
    expect(teinteSud(0.6)).toEqual({ couleur: "rgb(246,227,161)", opacite: 0.45 });
  });
  it("le soleil monte de l'horizon au zenith ; les etoiles fuient", () => {
    const debut = etatSud(0, 1.6, 0);
    expect(debut.soleil).toEqual([260, 436]);
    expect(debut.fuite).toBeCloseTo(0);
    expect(etatSud(0.4, 1.6, 0).soleil.map((v) => +v.toFixed(1))).toEqual([355, 239]);
    const midi = etatSud(0.6, 1.6, 0);
    expect(midi.soleil).toEqual([560, 200]);
    expect(midi.fuite).toBe(1);
  });
  it("les colibris viennent aux fleurs du nopal au IV", () => {
    expect(etatSud(0.7, 1.6, 0).vol).toBeCloseTo(0);
    const la = etatSud(0.9, 1.6, 0);
    expect(la.vol).toBe(1);
    expect(la.colibris).toEqual([[246.6, 457.4], [192, 500.8]]);
  });
  it("le cerf veille, leve la tete au feu, nous regarde quand les colibris viennent ; la couleur vient avec la lumiere", () => {
    expect(etatSud(0.3, 1.6, 0)).toMatchObject({ cerf: "debout", peints: { soleil: true, pierre: false, cerf: false } });
    expect(etatSud(0.6, 1.6, 0)).toMatchObject({ cerf: "regard", peints: { pierre: true, nopal: true, cerf: true } });
    expect(etatSud(0.8, 1.6, 0).cerf).toBe("face");
    expect(etatSud(0.95, 1.6, 0)).toMatchObject({ cerf: "debout", peints: { "a-ouest": true } });
  });
});
