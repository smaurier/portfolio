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

/** Une machine toujours a 40 ms : la scene ne se pose jamais, elle est jugee
 *  au bout de `poseeMaxMs`, et cede 2 s plus tard. Une seconde de marge. */
const PREMIER_CRAN_A_40MS = Math.ceil((PALIERS.poseeMaxMs + PALIERS.dureeDescenteMs + 1000) / 40);

describe("les paliers de qualite (10/12, R3, choix de Sylvain : A)", () => {
  it("chaque visite part en pleine qualite", () => {
    expect(etatInitial(0).palier).toBe(0);
  });
  it("une machine qui tient 60 im/s reste en pleine qualite", () => {
    expect(rouler(etatInitial(0), 16.7, 60 * 30).palier).toBe(0);
  });
  it("au-dessus de 25 ms pendant 2 s : un cran (sobre), pas deux", () => {
    const e = rouler(etatInitial(0), 40, PREMIER_CRAN_A_40MS);
    expect(e.palier).toBe(1);
  });
  it("un cran par 10 s au plus : toujours lente, elle passe en eco 10 s apres", () => {
    let e = rouler(etatInitial(0), 40, PREMIER_CRAN_A_40MS);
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
    let e = rouler(etatInitial(0), 40, PREMIER_CRAN_A_40MS);
    expect(e.palier).toBe(1);
    e = rouler(e, 16.7, Math.ceil(8000 / 16.7));
    expect(e.palier, "pas avant 10 s a la cadence").toBe(1);
    e = rouler(e, 16.7, Math.ceil(4000 / 16.7));
    expect(e.palier).toBe(0);
  });
  it("entre les deux seuils (20 ms), elle ne bouge pas : c'est l'hysteresis", () => {
    let e = rouler(etatInitial(0), 40, PREMIER_CRAN_A_40MS);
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

/** Le palier le plus degrade atteint pendant `n` images de `dt` ms. */
function pireAtteint(e: EtatPaliers, dt: number, n: number): { e: EtatPaliers; pire: number } {
  let pire: number = e.palier;
  let t = e.maintenant;
  for (let i = 0; i < n; i++) {
    t += dt;
    e = avancer(e, dt, t);
    pire = Math.max(pire, e.palier);
  }
  return { e, pire };
}

describe("la scene se pose avant d'etre jugee (13/12, N1)", () => {
  it("le travail qui suit l'arrivee ne compte pas : 4 s lentes, puis la cadence, et rien ne bouge", () => {
    const lente = pireAtteint(etatInitial(0), 33, Math.ceil(4000 / 33));
    const posee = pireAtteint(lente.e, 16.7, Math.ceil(12_000 / 16.7));
    expect(Math.max(lente.pire, posee.pire), "le telephone de Sylvain tombait en sobre ici, 2,4 s apres l'arrivee").toBe(0);
  });
  it("une scene qui ne tient jamais la cadence a 10 s pour se poser, puis elle cede", () => {
    const avant = pireAtteint(etatInitial(0), 40, Math.floor(11_500 / 40));
    expect(avant.pire, "pas avant 10 s + 2 s de lenteur").toBe(0);
    expect(rouler(avant.e, 40, Math.ceil(1000 / 40)).palier).toBe(1);
  });
  it("posee, elle est jugee comme avant : 2 s de lenteur, un cran", () => {
    const posee = rouler(etatInitial(0), 16.7, Math.ceil(4000 / 16.7));
    expect(rouler(posee, 40, Math.ceil(2500 / 40)).palier).toBe(1);
  });
});
