"use client";

import { useEffect, useState, type MutableRefObject } from "react";
import { ATTENTE_SCENE, DUREE_DEGAGEMENT, passage } from "@/lib/bascule-couche";
import type { Couche } from "@/lib/couche";
import { getCouche } from "../couche-store";
import { lireLaScene } from "./lire-scene";

/**
 * LA BASCULE ENTRE LES COUCHES (K5, 12/12/2026), cote composant. La regle
 * (lib/bascule-couche, pure et testee) dit ce qu'on voit pendant le
 * passage ; ce hook le tient : la couche RENDUE (`vue`), qui ne suit la
 * couche choisie qu'apres avoir fige ce qui s'en va (`sortante`).
 *
 * De la scene a la planche, l'image est prise sur le canvas AVANT son
 * demontage (le rendu suit `vue`, pas la couche), juste apres le rendu de
 * l'image suivante (lire-scene : le tampon n'est plus conserve, B3). Si la
 * capture echoue, la bascule est directe, sans morph.
 *
 * Interruptible : une autre couche choisie en plein passage recommence le
 * calcul depuis la couche rendue, et le passage en cours s'efface.
 */
export type Sortante = { passage: "image"; src: string } | { passage: "planche" };

export function useBasculeCouche(couche: Couche, reducedMotionRef: MutableRefObject<boolean> | undefined) {
  // B2 (12/12) : la couche rendue part de celle du DOCUMENT, jamais de la valeur
  // prudente du serveur (l'amatl) : sinon le rattrapage de l'hydratation
  // passait pour un choix, et la planche se degageait a chaque chargement.
  const [etat, setEtat] = useState<{ vue: Couche; sortante: Sortante | null }>(() => ({
    vue: typeof document === "undefined" ? couche : getCouche(),
    sortante: null,
  }));

  useEffect(() => {
    if (couche === etat.vue) return;
    const p = passage(etat.vue, couche, reducedMotionRef?.current ?? true);
    if (p === "image") {
      // Le canvas reste monte le temps d'une image : on le lit juste apres son rendu.
      let annule = false;
      void lireLaScene((c) => c.toDataURL("image/jpeg", 0.85)).then((src) => {
        if (!annule) setEtat({ vue: couche, sortante: src && src.length > 64 ? { passage: "image", src } : null });
      });
      return () => {
        annule = true;
      };
    }
    setEtat({ vue: couche, sortante: p === "planche" ? { passage: "planche" } : null });
  }, [couche, etat.vue, reducedMotionRef]);

  // Ce qui s'en va se retire de lui-meme une fois degage.
  useEffect(() => {
    if (!etat.sortante) return;
    const ms = etat.sortante.passage === "image" ? DUREE_DEGAGEMENT : ATTENTE_SCENE + DUREE_DEGAGEMENT;
    const minuteur = window.setTimeout(() => setEtat((e) => ({ ...e, sortante: null })), ms + 100);
    return () => clearTimeout(minuteur);
  }, [etat.sortante]);

  return etat;
}
