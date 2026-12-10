import { describe, expect, it } from "vitest";
import { PALIERS, avancer, etatInitial, type EtatPaliers } from "./paliers";

/** Fait tourner la machine : `n` images de `dt` ms a partir de `e`. */
function rouler(e: EtatPaliers, dt: number, n: number): EtatPaliers {
  let t = e.maintenant;
  for (let i = 0; i < n; i++) {
    t += dt;
    e = avancer(e, dt, t);
  }
  return e;
}

describe("les paliers de qualite (10/12, R3, choix de Sylvain : A)", () => {
  it("chaque visite part en pleine qualite", () => {
    expect(etatInitial(0).palier).toBe(0);
  });
  it("une machine qui tient 60 im/s reste en pleine qualite", () => {
    expect(rouler(etatInitial(0), 16.7, 60 * 30).palier).toBe(0);
  });
  it("au-dessus de 25 ms pendant 2 s : un cran (sobre), pas deux", () => {
    const e = rouler(etatInitial(0), 40, Math.ceil((PALIERS.ignorerMs + 3000) / 40));
    expect(e.palier).toBe(1);
  });
  it("un cran par 10 s au plus : toujours lente, elle passe en eco 10 s apres", () => {
    let e = rouler(etatInitial(0), 40, Math.ceil((PALIERS.ignorerMs + 3000) / 40));
    expect(e.palier).toBe(1);
    e = rouler(e, 40, Math.ceil(6000 / 40));
    expect(e.palier, "pas avant 10 s").toBe(1);
    e = rouler(e, 40, Math.ceil(6000 / 40));
    expect(e.palier).toBe(2);
    e = rouler(e, 40, Math.ceil(30000 / 40));
    expect(e.palier, "jamais plus bas que eco").toBe(2);
  });
  it("une baisse passagere (moins de 2 s) ne fait rien", () => {
    let e = rouler(etatInitial(0), 16.7, Math.ceil((PALIERS.ignorerMs + 1000) / 16.7));
    e = rouler(e, 40, Math.ceil(1200 / 40));
    e = rouler(e, 16.7, 300);
    expect(e.palier).toBe(0);
  });
  it("revenue a la cadence de l'ecran pendant 10 s, elle remonte d'un cran", () => {
    let e = rouler(etatInitial(0), 40, Math.ceil((PALIERS.ignorerMs + 3000) / 40));
    expect(e.palier).toBe(1);
    e = rouler(e, 16.7, Math.ceil(8000 / 16.7));
    expect(e.palier, "pas avant 10 s a la cadence").toBe(1);
    e = rouler(e, 16.7, Math.ceil(4000 / 16.7));
    expect(e.palier).toBe(0);
  });
  it("entre les deux seuils (20 ms), elle ne bouge pas : c'est l'hysteresis", () => {
    let e = rouler(etatInitial(0), 40, Math.ceil((PALIERS.ignorerMs + 3000) / 40));
    e = rouler(e, 21, Math.ceil(30000 / 21));
    expect(e.palier).toBe(1);
  });
  it("les premieres images (compilation, chargement) ne comptent pas", () => {
    const e = rouler(etatInitial(0), 80, Math.floor(PALIERS.ignorerMs / 80));
    expect(e.palier).toBe(0);
  });
  it("un onglet en fond (une image de plusieurs secondes) n'est pas une lenteur", () => {
    let e = rouler(etatInitial(0), 16.7, Math.ceil((PALIERS.ignorerMs + 1000) / 16.7));
    e = avancer(e, 5000, e.maintenant + 5000);
    e = rouler(e, 16.7, 200);
    expect(e.palier).toBe(0);
  });
});
