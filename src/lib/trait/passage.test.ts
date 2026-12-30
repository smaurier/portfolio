import { describe, expect, it } from "vitest";
import { phasesDuRetour, phasesDuTrait } from "./passage";

/**
 * LE PASSAGE DE LA SCENE A LA PLANCHE PAR LE TRAIT (30/12/2026) : la couleur
 * se retire le long des fibres, le trait de la 3D monte, puis l'encre le boit
 * et la planche apparait par le meme masque.
 */
describe("les phases du passage au trait", () => {
  it("au depart, rien n'a bouge : c'est la scene", () => {
    expect(phasesDuTrait(0)).toEqual({ retrait: 0, monte: 0, bu: 0 });
  });

  it("a la fin, l'encre a tout bu : c'est la planche", () => {
    expect(phasesDuTrait(1).bu).toBe(1);
  });

  it("dans l'ordre : la couleur se retire avant que le trait ne monte, l'encre boit en dernier", () => {
    const debut = (cle: "retrait" | "monte" | "bu") => {
      for (let t = 0; t <= 1; t += 0.01) if (phasesDuTrait(t)[cle] > 0) return t;
      return 2;
    };
    expect(debut("retrait")).toBeLessThan(debut("monte"));
    expect(debut("monte")).toBeLessThan(debut("bu"));
  });

  it("le trait est seul sur le papier un moment : la couleur partie, l'encre pas encore la", () => {
    const seul = [0.4, 0.45, 0.5, 0.55].some((t) => {
      const p = phasesDuTrait(t);
      return p.retrait === 1 && p.monte === 1 && p.bu === 0;
    });
    expect(seul).toBe(true);
  });

  it("chaque phase ne revient jamais en arriere, et reste bornee", () => {
    let avant = phasesDuTrait(-0.2);
    for (let t = 0; t <= 1.2; t += 0.02) {
      const p = phasesDuTrait(t);
      for (const cle of ["retrait", "monte", "bu"] as const) {
        expect(p[cle]).toBeGreaterThanOrEqual(avant[cle]);
        expect(p[cle]).toBeGreaterThanOrEqual(0);
        expect(p[cle]).toBeLessThanOrEqual(1);
      }
      avant = p;
    }
  });
});

/**
 * LE RETOUR DE LA PLANCHE VERS LA SCENE PAR LE TRAIT (30/12/2026) : le meme
 * passage a l'envers. L'encre se retire et decouvre le papier, le trait de la
 * 3D s'y dessine, puis la couleur revient le long des fibres.
 */
describe("les phases du retour par le trait", () => {
  it("au depart, c'est la planche : l'encre couvre tout", () => {
    expect(phasesDuRetour(0)).toEqual({ retrait: 1, monte: 1, bu: 1 });
  });

  it("a la fin, c'est la scene : la couleur est revenue, le trait est parti", () => {
    expect(phasesDuRetour(1)).toEqual({ retrait: 0, monte: 0, bu: 0 });
  });

  it("dans l'ordre : l'encre se retire d'abord, la couleur revient en dernier", () => {
    const fin = (cle: "retrait" | "monte" | "bu") => {
      for (let u = 0; u <= 1.0001; u += 0.01) if (phasesDuRetour(u)[cle] === 0) return u;
      return 2;
    };
    expect(fin("bu")).toBeLessThan(fin("monte"));
    expect(fin("monte")).toBeLessThan(fin("retrait"));
  });

  it("chaque phase ne fait que decroitre, et reste bornee", () => {
    let avant = phasesDuRetour(-0.2);
    for (let u = 0; u <= 1.2; u += 0.02) {
      const p = phasesDuRetour(u);
      for (const cle of ["retrait", "monte", "bu"] as const) {
        expect(p[cle]).toBeLessThanOrEqual(avant[cle]);
        expect(p[cle]).toBeGreaterThanOrEqual(0);
      }
      avant = p;
    }
  });
});
