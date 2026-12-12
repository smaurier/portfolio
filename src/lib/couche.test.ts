import { describe, expect, it } from "vitest";
import { COUCHE_STORAGE_KEY, CRANS, SCRIPT_COUCHE_AVANT_PAINT, coucheInitiale, coucheParDefaut, cranAffiche, parseStoredCouche, type CoucheContexte } from "./couche";

/**
 * LA COUCHE D'OUVERTURE (02/11) : la scene si la machine suit, l'amatl
 * sinon (mouvement reduit, WebGL absent, connexion degradee). Jamais la
 * parole par defaut : elle est toujours a un geste (design, section 1).
 */
const SUIT: CoucheContexte = { prefersReducedMotion: false, webglDisponible: true, connexionDegradee: false };

describe("la couche d'ouverture", () => {
  it("la scene si la machine suit tout", () => {
    expect(coucheParDefaut(SUIT)).toBe("scene");
  });
  it("l'amatl si WebGL est absent, meme si tout le reste suit", () => {
    expect(coucheParDefaut({ ...SUIT, webglDisponible: false })).toBe("amatl");
  });
  it("l'amatl sous mouvement reduit", () => {
    expect(coucheParDefaut({ ...SUIT, prefersReducedMotion: true })).toBe("amatl");
  });
  it("l'amatl en connexion degradee", () => {
    expect(coucheParDefaut({ ...SUIT, connexionDegradee: true })).toBe("amatl");
  });
  it("jamais la parole : ce n'est pas son role, elle est toujours a un geste", () => {
    for (const c of [SUIT, { ...SUIT, webglDisponible: false }, { ...SUIT, prefersReducedMotion: true }, { ...SUIT, connexionDegradee: true }]) {
      expect(coucheParDefaut(c)).not.toBe("parole");
    }
  });
  it("le WebGL absent l'emporte sur tout, meme si le reste suit", () => {
    expect(coucheParDefaut({ prefersReducedMotion: false, webglDisponible: false, connexionDegradee: false })).toBe("amatl");
  });
});

describe("la memoire du choix (02/11 : le choix manuel persiste)", () => {
  it("ne lit que les trois mots, et rien d'autre", () => {
    expect(parseStoredCouche("scene")).toBe("scene");
    expect(parseStoredCouche("amatl")).toBe("amatl");
    expect(parseStoredCouche("parole")).toBe("parole");
    expect(parseStoredCouche("3d")).toBeNull();
    expect(parseStoredCouche("Scene")).toBeNull();
    expect(parseStoredCouche("")).toBeNull();
    expect(parseStoredCouche(null)).toBeNull();
    expect(parseStoredCouche(undefined)).toBeNull();
  });

  it("la cle de stockage suit le nommage du depot", () => {
    expect(COUCHE_STORAGE_KEY).toBe("nahual-couche");
  });
});

describe("la couche a l'ouverture : le choix memorise face a la machine", () => {
  it("sans rien en memoire, c'est la regle par defaut qui decide", () => {
    expect(coucheInitiale(null, SUIT)).toBe("scene");
    expect(coucheInitiale(null, { ...SUIT, prefersReducedMotion: true })).toBe("amatl");
  });

  it("un choix memorise l'emporte sur la machine, y compris contre le mouvement reduit", () => {
    // Regle du depot (lib/reduced-motion.ts, 09/09) : une demande explicite
    // gagne sur une preference generale.
    expect(coucheInitiale("scene", { ...SUIT, prefersReducedMotion: true })).toBe("scene");
    expect(coucheInitiale("scene", { ...SUIT, connexionDegradee: true })).toBe("scene");
    expect(coucheInitiale("parole", SUIT)).toBe("parole");
    expect(coucheInitiale("amatl", SUIT)).toBe("amatl");
  });

  it("MAIS un choix impossible ne s'honore pas : la scene memorisee sans WebGL retombe sur l'amatl", () => {
    // Une preference se respecte, une impossibilite ne se discute pas :
    // ouvrir sur une couche que la machine ne peut pas rendre donnerait une
    // page vide.
    expect(coucheInitiale("scene", { ...SUIT, webglDisponible: false })).toBe("amatl");
  });

  it("la parole memorisee reste honoree meme sans WebGL : elle ne demande rien a la machine", () => {
    expect(coucheInitiale("parole", { ...SUIT, webglDisponible: false })).toBe("parole");
    expect(coucheInitiale("amatl", { ...SUIT, webglDisponible: false })).toBe("amatl");
  });

  it("une valeur de stockage abimee se traite comme une absence, jamais comme une erreur", () => {
    expect(coucheInitiale("3d", SUIT)).toBe("scene");
    expect(coucheInitiale("", { ...SUIT, prefersReducedMotion: true })).toBe("amatl");
  });
});

/**
 * R5 (09/12) : LE CONTEXTE DE DETECTION SE LIBERE. Le script d'avant le
 * premier paint cree un contexte WebGL pour savoir si la machine en a un, et
 * le laissait vivre : un contexte de plus, alors que le navigateur en limite
 * le nombre et que la scene en ouvre un a son tour. On execute ici le VRAI
 * script, dans un faux navigateur qui note ce qu'on lui demande.
 */
describe("le script d'avant le premier paint", () => {
  function executer(webgl: boolean) {
    const appels: string[] = [];
    const contexte = webgl
      ? {
          getExtension: (nom: string) => (nom === "WEBGL_lose_context" ? { loseContext: () => appels.push("loseContext") } : null),
        }
      : null;
    const attributs: Record<string, string> = {};
    const faux = {
      localStorage: { getItem: () => null },
      document: {
        createElement: () => ({ getContext: (type: string) => (appels.push(`getContext:${type}`), contexte) }),
        documentElement: { setAttribute: (k: string, v: string) => (attributs[k] = v) },
      },
      navigator: {},
      matchMedia: () => ({ matches: false }),
    };
    new Function("localStorage", "document", "navigator", "matchMedia", SCRIPT_COUCHE_AVANT_PAINT)(
      faux.localStorage,
      faux.document,
      faux.navigator,
      faux.matchMedia,
    );
    return { appels, couche: attributs["data-couche"] };
  }

  it("libere le contexte WebGL qu'il a cree pour detecter, et choisit toujours la scene", () => {
    const { appels, couche } = executer(true);
    expect(appels).toContain("loseContext");
    expect(couche).toBe("scene");
  });

  it("sans WebGL, ne libere rien et choisit l'amatl", () => {
    const { appels, couche } = executer(false);
    expect(appels).not.toContain("loseContext");
    expect(couche).toBe("amatl");
  });
});

/**
 * LA TRUELLE (K2, decidee le 07/12 : un curseur natif a trois crans). Le
 * cran du milieu, l'amatl, existe depuis le 12/12. La parole est le mode
 * recit : quand il est actif, la truelle est sur son cran, quelle que soit
 * la couche memorisee.
 */
describe("les crans de la truelle", () => {
  it("trois crans, dans l'ordre : la scene, l'amatl, la parole", () => {
    expect(CRANS).toEqual(["scene", "amatl", "parole"]);
  });
  it("le cran affiche suit la couche ; le mode recit actif, c'est la parole", () => {
    expect(cranAffiche("scene", false)).toBe(0);
    expect(cranAffiche("amatl", false)).toBe(1);
    expect(cranAffiche("amatl", true)).toBe(2);
    expect(cranAffiche("scene", true)).toBe(2);
  });
  it("une parole memorisee sans mode recit actif s'affiche sur l'amatl, le repli qui ne demande rien", () => {
    expect(cranAffiche("parole", false)).toBe(1);
  });
});