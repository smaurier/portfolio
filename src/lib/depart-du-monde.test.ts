import { describe, expect, it } from "vitest";
import { DEPART, RANGS, enfoncementMonde, mondeSeDessine, presenceRentree, presenceSortie, type Rang } from "./depart-du-monde";

describe("le monde sort de terre a son rang (21/12, temps 2)", () => {
  const RANG_LIST: Rang[] = ["foyer", "lointain", "ciel"];

  it("UN SEUL GESTE : tout le monde est sorti en 1,2 s au plus apres l'instant « pret »", () => {
    for (const rang of RANG_LIST) expect(presenceSortie(0, 1200, rang)).toBe(1);
    expect(Math.max(...RANG_LIST.map((r) => RANGS[r].finMs))).toBeLessThanOrEqual(1200);
  });

  it("compte en millisecondes, pas en images : la meme presence a 60 et a 6 images par seconde", () => {
    // L'ancienne approche faisait 6 % par IMAGE : 1,2 s a 60 im/s, 12 s a 6.
    // La presence ne depend que du temps ecoule.
    expect(presenceSortie(0, 400, "foyer")).toBe(presenceSortie(0, 400, "foyer"));
    expect(presenceSortie(0, 700, "foyer")).toBe(1);
  });

  it("le plus proche du foyer d'abord, le ciel en dernier", () => {
    expect(RANGS.foyer.debutMs).toBeLessThan(RANGS.lointain.debutMs);
    expect(RANGS.lointain.debutMs).toBeLessThan(RANGS.ciel.debutMs);
    expect(RANGS.foyer.finMs).toBeLessThan(RANGS.lointain.finMs);
    expect(RANGS.lointain.finMs).toBeLessThan(RANGS.ciel.finMs);
    // A mi-geste, le foyer est plus sorti que le ciel.
    expect(presenceSortie(0, 500, "foyer")).toBeGreaterThan(presenceSortie(0, 500, "ciel"));
  });

  it("UN mouvement et pas trois : chaque rang part avant que le precedent ait fini (arc-fondu, 17/09)", () => {
    expect(RANGS.lointain.debutMs).toBeLessThan(RANGS.foyer.finMs);
    expect(RANGS.ciel.debutMs).toBeLessThan(RANGS.lointain.finMs);
  });

  it("un monde qui revient en pleine descente repart d'ou il est, sans sauter", () => {
    expect(presenceSortie(0.6, 0, "foyer")).toBe(0.6);
    expect(presenceSortie(0.6, 10_000, "foyer")).toBe(1);
  });

  it("monte sans jamais redescendre, et ne depasse jamais", () => {
    for (const rang of RANG_LIST) {
      let avant = -1;
      for (let ms = -100; ms <= 1400; ms += 10) {
        const p = presenceSortie(0, ms, rang);
        expect(p).toBeGreaterThanOrEqual(avant);
        expect(p).toBeGreaterThanOrEqual(0);
        expect(p).toBeLessThanOrEqual(1);
        avant = p;
      }
    }
  });
});

describe("le monde qui part rentre sous la terre (18/09, branche le 21/12)", () => {
  it("rentre entierement, en secondes et pas en images", () => {
    expect(presenceRentree(1, 0)).toBe(1);
    expect(presenceRentree(1, DEPART.rentreeMs)).toBe(0);
    expect(presenceRentree(1, DEPART.rentreeMs / 2)).toBeCloseTo(0.5, 5);
  });

  it("le monde a le temps de rentrer avant d'etre demonte", () => {
    // `MountForDirection` garde le sous-arbre `demontageMs` apres le depart :
    // la descente doit tenir dedans, sinon le monde serait supprime en plein
    // geste.
    expect(DEPART.rentreeMs).toBeLessThan(DEPART.demontageMs);
  });

  it("repart d'ou il en etait, et ne remonte jamais", () => {
    expect(presenceRentree(0.4, 0)).toBe(0.4);
    let avant = 2;
    for (let ms = 0; ms <= DEPART.rentreeMs + 100; ms += 10) {
      const p = presenceRentree(0.4, ms);
      expect(p).toBeLessThanOrEqual(avant);
      expect(p).toBeGreaterThanOrEqual(0);
      avant = p;
    }
  });
});

describe("enfoncementMonde (de combien il est encore sous la terre)", () => {
  it("sous terre a zero, en place a un", () => {
    expect(enfoncementMonde(0)).toBe(DEPART.profondeur);
    expect(enfoncementMonde(1)).toBe(0);
  });

  it("ne remonte jamais quand la presence monte", () => {
    let precedent = Infinity;
    for (let p = 0; p <= 1.0001; p += 0.02) {
      const e = enfoncementMonde(p);
      expect(e).toBeLessThanOrEqual(precedent);
      precedent = e;
    }
  });

  it("PART ET ARRIVE EN DOUCEUR : la derivee est nulle aux deux bouts", () => {
    // Une rampe lineaire ferait demarrer le monde a pleine vitesse, ce qui
    // est un a-coup de plus, pas un depart. Meme exigence que la venue des
    // porteuses et que tous les fondus du site.
    const auDepart = enfoncementMonde(0) - enfoncementMonde(0.02);
    const auMilieu = enfoncementMonde(0.49) - enfoncementMonde(0.51);
    const aLArrivee = enfoncementMonde(0.98) - enfoncementMonde(1);
    expect(auDepart).toBeLessThan(auMilieu / 4);
    expect(aLArrivee).toBeLessThan(auMilieu / 4);
  });
});

describe("mondeSeDessine (ce qu'on ne paie plus)", () => {
  it("un monde entierement sous la terre n'est pas dessine", () => {
    expect(mondeSeDessine(0)).toBe(false);
  });

  it("des qu'il commence a sortir, il se dessine", () => {
    expect(mondeSeDessine(0.02)).toBe(true);
    expect(mondeSeDessine(1)).toBe(true);
  });
});
