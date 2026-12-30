import type { Couche } from "./couche";

/**
 * LA BASCULE ENTRE LES COUCHES (K5, 12/12/2026). Design :
 * docs/superpowers/specs/2026-11-02-trois-couches-design.md, section 5.
 * Pure : elle dit ce que l'on voit pendant le passage, le composant le pose.
 *
 *  - De la scene a l'amatl : le trait (30/12, lib/trait/passage). La scene
 *    rend une fois ses passes, le trait du pinceau en est tire ; la couleur
 *    se retire le long des fibres, le trait monte, l'encre le boit et la
 *    planche apparait. La scene reste montee en pause le temps d'un
 *    aller-retour, puis libere son contexte (30/12, ci-dessous).
 *  - De l'amatl a la scene : la planche reste au-dessus jusqu'a ce que la
 *    scene ait rendu (30/12, ci-dessous), puis s'en va par le trait, a
 *    l'envers (lib/trait/passage, phasesDuRetour).
 *  - Entre la planche et la parole : le paravent, qui se replie sur le texte
 *    ou se deplie sur la planche (30/12, lib/paravent).
 *  - De la parole a la scene : la page devient papier ; quand la scene a
 *    rendu, son trait s'y dessine et sa couleur revient (30/12).
 *  - De la scene a la parole : le mode recit a deja son passage.
 *  - Sous mouvement reduit : aucune morph, bascule directe.
 */
export type Passage = "traits" | "planche" | "paravent" | "papier" | null;

export function passage(de: Couche, vers: Couche, reduit: boolean): Passage {
  if (reduit || de === vers) return null;
  if (de === "scene" && vers === "amatl") return "traits";
  if (de === "amatl" && vers === "scene") return "planche";
  if ((de === "amatl" && vers === "parole") || (de === "parole" && vers === "amatl")) return "paravent";
  if (de === "parole" && vers === "scene") return "papier";
  return null;
}

/*
 * LE RETOUR VERS LA SCENE (30/12/2026). Mesure :
 * docs/da/transitions-couches-etat-de-l-art.md, section 1. La planche se
 * degageait sur une horloge fixe (1,2 s), que la scene soit prete ou non :
 * 900 ms d'ecran fige au bureau, ou la scene remontee rendait en 300 ms ; un
 * ecran noir au telephone, ou elle rendait apres. Et chaque retour recreait
 * le contexte, les geometries, les textures et les programmes.
 */

/**
 * La scene quittee pour la planche reste montee, en pause (`frameloop`
 * a `never` : elle ne dessine plus rien), le temps d'un aller-retour. Passe
 * ce delai, elle rend son contexte, comme le voulait la spec du 02/11.
 */
export const GARDE_SCENE = 120_000;

/** La planche part quand la scene a rendu ses premieres images depuis sa reprise ou son montage. */
export const IMAGES_DE_POSE = 2;

/** Et au plus tard apres ce delai, meme si la scene ne dit rien. */
export const PLAFOND_POSE = 6000;

/** Garde-t-on la scene montee, en pause, en passant de `de` a `vers` ? */
export function garderLaScene(de: Couche, vers: Couche): boolean {
  return de === "scene" && vers === "amatl";
}

/** La scene est-elle posee apres `images` images rendues ? La premiere porte la compilation. */
export function scenePosee(images: number): boolean {
  return images >= IMAGES_DE_POSE;
}
