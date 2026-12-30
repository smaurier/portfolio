import { describe, expect, it } from "vitest";
import { LECTURE_INITIALE, aMemoriser, basculer, estUnEchecDeChargement, lectureActive, lectureSelonCouche, replier } from "./repli-scene";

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
/**
 * LE DOUBLON DE FIBER (30/12/2026, #255, ROB-06) : un modele qui ne vient pas
 * est rattrape (le filet passe la main au recit), mais fiber le re-signale au
 * navigateur comme une erreur non rattrapee. Le filet reconnait ce doublon.
 */
describe("l'echec de chargement deja rattrape", () => {
  it("reconnait l'erreur du chargeur de fiber", () => {
    expect(estUnEchecDeChargement(new Error("Could not load /models/agave.glb: Failed to fetch"))).toBe(true);
    expect(estUnEchecDeChargement(new Error("Could not load /textures/smoke.png: undefined"))).toBe(true);
  });

  it("laisse passer toute autre erreur", () => {
    expect(estUnEchecDeChargement(new Error("boom"))).toBe(false);
    expect(estUnEchecDeChargement(new TypeError("Failed to fetch"))).toBe(false);
    expect(estUnEchecDeChargement(new Error("Erreur : Could not load /models/agave.glb: x"))).toBe(false);
    expect(estUnEchecDeChargement("Could not load /models/agave.glb: Failed to fetch")).toBe(false);
    expect(estUnEchecDeChargement(undefined)).toBe(false);
  });
});
