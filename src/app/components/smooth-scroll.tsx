"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import type { MoteurDefilement } from "@/lib/descente-nepantla";
import { creerVerrou } from "@/lib/verrou-defilement";

/**
 * Le moteur lisse, publie pour la descente du passage (16/09,
 * lib/descente-nepantla). Nul quand il n'est pas monte, ce qui est le cas
 * en mouvement reduit : l'appelant retombe alors sur `window.scrollTo`.
 * Meme motif que `refletStore` et `arcStore` : un depot, pas un contexte,
 * parce que le lecteur est une timeline GSAP et non un composant.
 */
export const moteurDefilement: { lenis: MoteurDefilement | null } = { lenis: null };

/** Le moteur monte, pour l'arreter sous une boite modale. */
let lenisActif: Lenis | null = null;

/**
 * Fige la page derriere une boite modale (lib/verrou-defilement) : <html>
 * et <body> sans defilement, le moteur lisse arrete. Rend la liberation.
 */
export const verrouillerDefilement = creerVerrou(() => {
  const html = document.documentElement;
  const avant = { html: html.style.overflow, body: document.body.style.overflow };
  html.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
  lenisActif?.stop();
  return () => {
    html.style.overflow = avant.html;
    document.body.style.overflow = avant.body;
    lenisActif?.start();
  };
});

/**
 * Lenis smooth scroll (28/08 task #48). Signature léché SOTY :
 * scroll silky au lieu du snap-scroll natif brut de Chrome/Firefox.
 * Mount une seule fois dans le layout (persistent), rAF loop tick
 * jusqu'à unmount.
 *
 * Respect prefers-reduced-motion : si l'utilisateur préfère moins de
 * mouvement, on ne mount pas Lenis du tout : scroll natif conservé,
 * pas de lissage.
 *
 * Compatibilité scène 3D : Lenis met à jour window.scrollY à chaque
 * tick lisse, donc les useFrame qui lisent progressRef (calculé
 * depuis window.scrollY) restent synchro. Aucun patch de reveal-arc
 * nécessaire.
 */

export default function SmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      smoothWheel: true,
    });

    // Lenis rAF loop autonome (28/08 retour Sylvain "molette sur cerf
    // glitche" : coordination gsap ticker + ScrollTrigger creait
    // feedback loop avec FaceAFacePin desactive). Retour raf standalone.
    moteurDefilement.lenis = lenis;
    lenisActif = lenis;
    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      moteurDefilement.lenis = null;
      lenisActif = null;
      lenis.destroy();
    };
  }, []);

  return null;
}
