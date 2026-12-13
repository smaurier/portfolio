"use client";

import { useEffect, useState } from "react";
import { whenArrived } from "@/lib/apres-le-voile";
import { avancer, etatInitial, type EtatPaliers, type Palier } from "@/lib/paliers";
import { STORAGE_KEYS } from "@/lib/scene-controls";
import { getSceneControls, subscribeSceneControls } from "../scene-controls-store";

/**
 * LES PALIERS, EN VISITE (10/12, R3, lib/paliers). Un composant mince : il
 * chronometre les images apres l'arrivee (13/12, N1 : apres le voile, il
 * comptait l'arrivee elle-meme) et rend le palier courant. Rien
 * n'est ecrit dans le stockage : chaque visite repart en pleine qualite.
 * `data-palier` sur <html> le dit (pour les tests et le debogage).
 *
 * Le choix du visiteur reste souverain : s'il a deja choisi le mode eco
 * (le bouton, une visite precedente), ou s'il y touche pendant la visite,
 * les paliers se retirent et le laissent faire.
 */
export function usePaliers(): Palier {
  const [palier, setPalier] = useState<Palier>(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let choixDuVisiteur: boolean;
    try {
      choixDuVisiteur = window.localStorage.getItem(STORAGE_KEYS.eco) !== null;
    } catch {
      choixDuVisiteur = false;
    }
    if (choixDuVisiteur) return;

    const html = document.documentElement;
    let annule = false;
    let id = 0;
    let courant: Palier = 0;
    const arreter = () => {
      annule = true;
      cancelAnimationFrame(id);
      html.removeAttribute("data-palier");
      setPalier(0);
    };
    let ecoAvant = getSceneControls().eco;
    const desabonnerControles = subscribeSceneControls((s) => {
      if (s.eco !== ecoAvant) arreter();
      ecoAvant = s.eco;
    });

    const desabonnerArrivee = whenArrived(() => {
      if (annule) return;
      let dernier = performance.now();
      let etat: EtatPaliers = etatInitial(dernier);
      html.setAttribute("data-palier", "0");
      const image = (t: number) => {
        if (annule) return;
        etat = avancer(etat, t - dernier, t);
        dernier = t;
        if (etat.palier !== courant) {
          courant = etat.palier;
          html.setAttribute("data-palier", String(courant));
          setPalier(courant);
        }
        id = requestAnimationFrame(image);
      };
      id = requestAnimationFrame(image);
    });

    return () => {
      annule = true;
      cancelAnimationFrame(id);
      desabonnerArrivee();
      desabonnerControles();
    };
  }, []);

  return palier;
}
