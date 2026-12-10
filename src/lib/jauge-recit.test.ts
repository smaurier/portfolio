import { describe, expect, it } from "vitest";
import { CHAPITRES_JAUGE, cibleChapitre, invitationApres, jaugeRecit } from "./jauge-recit";
import { PARTITION_CENTRE } from "./partition-texte";

describe("la jauge du recit (10/12, E5, choix de Sylvain : B, les quatre chiffres)", () => {
  it("quatre chapitres, I a IV, dans l'ordre de la partition", () => {
    expect(CHAPITRES_JAUGE).toEqual(["chapitre-0", "chapitre-1", "chapitre-2", "chapitre-3"]);
  });
  it("au hero, le I est l'etape qui vient, rien n'est rempli", () => {
    const j = jaugeRecit(0);
    expect(j.ici).toBe(0);
    expect(j.remplissages).toEqual([0, 0, 0, 0]);
    expect(j.visible).toBe(true);
  });
  it("au milieu du II, le II est ici, le I est plein, le II a moitie", () => {
    const f = PARTITION_CENTRE["chapitre-1"];
    const j = jaugeRecit((f.debut + f.fin) / 2);
    expect(j.ici).toBe(1);
    expect(j.remplissages[0]).toBe(1);
    expect(j.remplissages[1]).toBeCloseTo(0.5, 5);
    expect(j.remplissages[2]).toBe(0);
  });
  it("entre deux chapitres (le chant), le chapitre lu reste ici", () => {
    expect(jaugeRecit(PARTITION_CENTRE.chant.debut + 0.01).ici).toBe(0);
  });
  it("la rose prend le relais a la cloture : la jauge se retire", () => {
    expect(jaugeRecit(PARTITION_CENTRE.cloture.debut).visible).toBe(false);
    expect(jaugeRecit(PARTITION_CENTRE["chapitre-3"].fin).visible).toBe(true);
  });
  it("chaque chiffre mene dans la tenue de son chapitre, ou son texte se lit", () => {
    for (let i = 0; i < 4; i++) {
      const f = PARTITION_CENTRE[CHAPITRES_JAUGE[i]];
      const c = cibleChapitre(i);
      expect(c).toBeGreaterThan(f.debut);
      expect(c).toBeLessThan(f.fin);
      expect(jaugeRecit(c).ici).toBe(i);
    }
  });
  it("l'invitation a descendre part au premier defilement et ne revient pas", () => {
    expect(invitationApres(true, 0)).toBe(true);
    expect(invitationApres(true, 0.05)).toBe(false);
    expect(invitationApres(false, 0)).toBe(false);
  });
});
