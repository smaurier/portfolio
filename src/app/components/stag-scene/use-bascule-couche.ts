"use client";

import { useCallback, useEffect, useState, type MutableRefObject } from "react";
import { GARDE_SCENE, PLAFOND_POSE, garderLaScene, passage } from "@/lib/bascule-couche";
import { ATTENTE_PLANCHE, DUREE_PARAVENT, type Sens } from "@/lib/paravent";
import { DUREE_TRAIT } from "@/lib/trait/passage";
import type { Couche } from "@/lib/couche";
import { getCouche } from "../couche-store";

/**
 * LA BASCULE ENTRE LES COUCHES (K5, 12/12/2026), cote composant. La regle
 * (lib/bascule-couche, pure et testee) dit ce qu'on voit pendant le
 * passage ; ce hook le tient : la couche RENDUE (`vue`), qui ne suit la
 * couche choisie qu'apres avoir fige ce qui s'en va (`sortante`).
 *
 * De la scene a la planche, le passage au trait (30/12, passage-au-trait) :
 * il lit la derniere image de la scene en pause et ses passes, puis se
 * retire (`finirPassage`). La scene reste montee en pause (`garde`) le temps
 * d'un aller-retour.
 *
 * De la planche a la scene, la planche reste au-dessus jusqu'a ce que la
 * scene annonce ses premieres images (`annoncerScenePosee`), puis part
 * (`part`) par le trait, a l'envers ; au plus tard apres PLAFOND_POSE.
 *
 * Entre la planche et le texte, le paravent (30/12, lib/paravent) : vers le
 * texte, la planche est copiee au moment du choix, et ses copies se replient ;
 * vers la planche, le paravent attend qu'elle soit la, se deplie, puis se
 * retire (`finirPassage`).
 *
 * Interruptible : une autre couche choisie en plein passage recommence le
 * calcul depuis la couche rendue, et le passage en cours s'efface.
 */
export type Sortante =
  | { passage: "traits" }
  | { passage: "planche" | "papier"; part: boolean }
  | { passage: "paravent"; sens: Sens; source: HTMLElement | null };

/** Le paravent se retire de lui-meme ; au plus tard apres ce delai. */
const PLAFOND_PARAVENT = ATTENTE_PLANCHE + DUREE_PARAVENT + 500;
/** Le passage au trait aussi : le trait, la planche, puis sa duree. */
const PLAFOND_TRAIT = 1500 + 2000 + DUREE_TRAIT + 500;

type Etat = {
  vue: Couche;
  sortante: Sortante | null;
  /** La scene quittee pour la planche reste montee, en pause. */
  garde: boolean;
  /** L'instant du dernier changement de couche rendue. */
  depuis: number;
};

/** L'evenement de la scene qui a rendu apres sa reprise ou son montage. */
export const SCENE_POSEE_EVENT = "nahual:scene-posee";

let instantDePose = Number.NEGATIVE_INFINITY;

/** La scene a rendu ses premieres images depuis sa reprise ou son montage (SignalDePose). */
export function annoncerScenePosee(): void {
  instantDePose = performance.now();
  window.dispatchEvent(new Event(SCENE_POSEE_EVENT));
}

export function useBasculeCouche(couche: Couche, reducedMotionRef: MutableRefObject<boolean> | undefined) {
  // B2 (12/12) : la couche rendue part de celle du DOCUMENT, jamais de la valeur
  // prudente du serveur (l'amatl) : sinon le rattrapage de l'hydratation
  // passait pour un choix, et la planche se degageait a chaque chargement.
  const [etat, setEtat] = useState<Etat>(() => ({
    vue: typeof document === "undefined" ? couche : getCouche(),
    sortante: null,
    garde: false,
    depuis: 0,
  }));

  useEffect(() => {
    if (couche === etat.vue) return;
    const p = passage(etat.vue, couche, reducedMotionRef?.current ?? true);
    let sortante: Sortante | null = null;
    if (p === "traits" && document.querySelector("[data-direction] canvas")) sortante = { passage: "traits" };
    if (p === "planche" || p === "papier") sortante = { passage: p, part: false };
    if (p === "paravent" && etat.vue === "amatl") {
      // La planche est encore rendue (persistent-scene la garde pour ce
      // moment) : on la copie telle qu'elle est. Sans planche, bascule directe.
      const planche = document.querySelector<HTMLElement>("[data-amatl]");
      if (planche?.querySelector("svg.amatl-planche")) sortante = { passage: "paravent", sens: "replie", source: planche.cloneNode(true) as HTMLElement };
    }
    if (p === "paravent" && etat.vue === "parole") sortante = { passage: "paravent", sens: "deplie", source: null };
    setEtat({ vue: couche, sortante, garde: garderLaScene(etat.vue, couche), depuis: performance.now() });
  }, [couche, etat.vue, reducedMotionRef]);

  // La planche (ou la feuille, depuis le texte) part quand la scene a rendu, ou au plafond.
  useEffect(() => {
    const s = etat.sortante;
    if ((s?.passage !== "planche" && s?.passage !== "papier") || s.part) return;
    const partir = () =>
      setEtat((e) =>
        (e.sortante?.passage === "planche" || e.sortante?.passage === "papier") && !e.sortante.part ? { ...e, sortante: { passage: e.sortante.passage, part: true } } : e,
      );
    // La scene a pu rendre avant que cet effet ne s'abonne.
    const deja = instantDePose >= etat.depuis;
    const minuteur = window.setTimeout(partir, deja ? 0 : PLAFOND_POSE);
    window.addEventListener(SCENE_POSEE_EVENT, partir);
    return () => {
      clearTimeout(minuteur);
      window.removeEventListener(SCENE_POSEE_EVENT, partir);
    };
  }, [etat.sortante, etat.depuis]);

  // Ce qui s'en va se retire de lui-meme une fois degage.
  useEffect(() => {
    const s = etat.sortante;
    if (!s || ((s.passage === "planche" || s.passage === "papier") && !s.part)) return;
    const duree = s.passage === "paravent" ? PLAFOND_PARAVENT : PLAFOND_TRAIT;
    const minuteur = window.setTimeout(() => setEtat((e) => ({ ...e, sortante: null })), duree);
    return () => clearTimeout(minuteur);
  }, [etat.sortante]);

  // La scene gardee en pause rend son contexte passe le delai.
  useEffect(() => {
    if (etat.vue !== "amatl" || !etat.garde) return;
    const minuteur = window.setTimeout(() => setEtat((e) => ({ ...e, garde: false })), GARDE_SCENE);
    return () => clearTimeout(minuteur);
  }, [etat.vue, etat.garde]);

  /** Le navigateur a repris le contexte de la scene en pause : on la demonte, le retour la recreera. */
  const relacher = useCallback(() => setEtat((e) => (e.garde ? { ...e, garde: false } : e)), []);

  /** Le paravent ou le trait, a l'aller ou au retour, a fini de se jouer. */
  const finirPassage = useCallback(() => setEtat((e) => (e.sortante ? { ...e, sortante: null } : e)), []);

  return { vue: etat.vue, sortante: etat.sortante, garde: etat.garde, relacher, finirPassage };
}
