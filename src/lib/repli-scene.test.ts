import { describe, expect, it } from "vitest";
import { LECTURE_INITIALE, aMemoriser, basculer, lectureActive, lectureSelonCouche, replier } from "./repli-scene";

/**
 * LE REPLI DE LA SCENE (09/12, R4) : quand la scene 3D tombe, le recit prend
 * le relais, et ce repli ne s'ecrit jamais (lib/repli-scene).
 */
describe("le repli de la scene", () => {
  it("allume le recit quand la scene tombe", () => {
    expect(lectureActive(replier(LECTURE_INITIALE))).toBe(true);
  });

  it("ne s'ecrit jamais dans le stockage : la visite suivante retente la scene", () => {
    expect(aMemoriser(replier(LECTURE_INITIALE))).toBe("0");
  });

  it("garde le choix du visiteur, qui lui se memorise", () => {
    const choisi = basculer(LECTURE_INITIALE);
    expect(aMemoriser(choisi)).toBe("1");
    expect(aMemoriser(replier(choisi))).toBe("1");
  });

  it("un geste du visiteur eteint le recit, repli compris", () => {
    const apres = basculer(replier(LECTURE_INITIALE));
    expect(lectureActive(apres)).toBe(false);
    expect(aMemoriser(apres)).toBe("0");
  });
});

describe("le mode recit selon le cran de la truelle (K2)", () => {
  it("la parole, c'est le mode recit choisi", () => {
    expect(lectureSelonCouche(LECTURE_INITIALE, "parole")).toEqual({ choisi: true, repli: false });
  });
  it("l'amatl ne demande rien a la machine : il quitte le mode recit, meme replie", () => {
    expect(lectureSelonCouche({ choisi: true, repli: true }, "amatl")).toEqual({ choisi: false, repli: false });
  });
  it("la scene quitte le choix, mais pas un repli : une scene tombee ne se rallume pas d'un cran", () => {
    expect(lectureSelonCouche({ choisi: true, repli: false }, "scene")).toEqual({ choisi: false, repli: false });
    expect(lectureSelonCouche({ choisi: false, repli: true }, "scene")).toEqual({ choisi: false, repli: true });
  });
});