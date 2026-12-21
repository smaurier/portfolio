import { describe, expect, it } from "vitest";
import {
  PLUS_TARD,
  avancerVeilleChauffe,
  compterAttendus,
  estAttendu,
  restituerLeGroupe,
  veilleChauffeInitiale,
  type Noeud,
} from "./verite-pret";

const noeud = (parent: Noeud | null, userData: Record<string, unknown> = {}): Noeud => ({ parent, userData });

describe("ce que la scene attend", () => {
  const scene = noeud(null);
  const monde = noeud(scene);
  const intention = noeud(scene, { [PLUS_TARD]: true });

  it("un objet de la scene est attendu", () => {
    expect(estAttendu(noeud(monde), scene)).toBe(true);
  });

  // La direction suivante, montee invisible pour etre chauffee pendant qu'on
  // lit (direction-intent) : elle ne doit retenir ni le voile ni le monde.
  it("un objet monte pour plus tard ne l'est pas, a n'importe quelle profondeur", () => {
    expect(estAttendu(noeud(noeud(intention)), scene)).toBe(false);
  });

  it("un objet detache de la scene ne l'est pas", () => {
    expect(estAttendu(noeud(noeud(null)), scene)).toBe(false);
  });

  it("le drapeau ne compte que s'il est vrai", () => {
    expect(estAttendu(noeud(noeud(scene, { [PLUS_TARD]: false })), scene)).toBe(true);
  });

  it("compte les attendus parmi des objets melanges", () => {
    expect(compterAttendus([noeud(monde), noeud(intention), noeud(monde), noeud(null)], scene)).toBe(2);
  });
});

describe("la restitution groupee", () => {
  it("rend le groupe quand plus aucun attendu n'est en file ni en liaison", () => {
    expect(restituerLeGroupe({ prets: 12, attendusEnCours: 0 })).toBe(true);
  });

  it("retient les prets tant qu'un seul attendu compile encore", () => {
    expect(restituerLeGroupe({ prets: 12, attendusEnCours: 1 })).toBe(false);
  });

  it("n'a rien a rendre sans pret", () => {
    expect(restituerLeGroupe({ prets: 0, attendusEnCours: 0 })).toBe(false);
  });
});

describe("le secours de la chauffe, pour le voile", () => {
  const SEUILS = { immobileMs: 4_000, plafondMs: 20_000 };

  it("ne compte rien tant que les ressources ne sont pas la", () => {
    let v = veilleChauffeInitiale();
    v = avancerVeilleChauffe(v, { ressourcesPretes: false, battements: 0 }, 60_000, SEUILS);
    expect(v.ouverte).toBe(false);
  });

  // LA COURSE DU 21/12 : le secours comptait 4 s depuis la fin du
  // chargement, la chauffe comptait en images. A trois images par seconde,
  // une chauffe qui avance n'a pas fini en 4 s : ce n'est pas une panne.
  it("une chauffe qui bat encore n'est pas abandonnee a 4 s", () => {
    let v = veilleChauffeInitiale();
    for (let t = 0, b = 0; t <= 9_000; t += 300, b += 1) {
      v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: b }, t, SEUILS);
    }
    expect(v.ouverte).toBe(false);
  });

  it("une chauffe qui ne bat plus depuis le seuil ouvre le secours", () => {
    let v = veilleChauffeInitiale();
    v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: 7 }, 0, SEUILS);
    v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: 7 }, 3_999, SEUILS);
    expect(v.ouverte, "pas encore").toBe(false);
    v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: 7 }, 4_000, SEUILS);
    expect(v.ouverte).toBe(true);
  });

  it("une chauffe qui bat mais n'en finit pas ouvre le secours au plafond", () => {
    let v = veilleChauffeInitiale();
    for (let t = 0, b = 0; t < 20_000; t += 100, b += 1) {
      v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: b }, t, SEUILS);
    }
    expect(v.ouverte, "pas encore").toBe(false);
    v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: 999 }, 20_000, SEUILS);
    expect(v.ouverte).toBe(true);
  });

  // Les ressources en cours : leur propre veille (blocage-chargement) s'en
  // charge, celle-ci ne s'ouvre pas, meme sur une chauffe immobile.
  it("ne s'ouvre jamais pendant un chargement", () => {
    let v = veilleChauffeInitiale();
    v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: 1 }, 0, SEUILS);
    v = avancerVeilleChauffe(v, { ressourcesPretes: false, battements: 1 }, 25_000, SEUILS);
    expect(v.ouverte).toBe(false);
  });

  // Un creux de chargement plus court que la cadence de lecture echappait a
  // la veille : le plafond compte depuis les PREMIERES ressources.
  it("le plafond compte depuis les premieres ressources, creux compris", () => {
    let v = veilleChauffeInitiale();
    v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: 1 }, 0, SEUILS);
    v = avancerVeilleChauffe(v, { ressourcesPretes: false, battements: 50 }, 8_000, SEUILS);
    v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: 90 }, 19_000, SEUILS);
    expect(v.ouverte, "pas encore").toBe(false);
    v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: 95 }, 20_000, SEUILS);
    expect(v.ouverte).toBe(true);
  });

  it("une fois ouvert, le secours ne se referme pas", () => {
    let v = veilleChauffeInitiale();
    v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: 0 }, 0, SEUILS);
    v = avancerVeilleChauffe(v, { ressourcesPretes: true, battements: 0 }, 5_000, SEUILS);
    v = avancerVeilleChauffe(v, { ressourcesPretes: false, battements: 9 }, 6_000, SEUILS);
    expect(v.ouverte).toBe(true);
  });
});
