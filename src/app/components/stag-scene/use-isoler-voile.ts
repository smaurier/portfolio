"use client";

import { useEffect } from "react";

/** Au-dela, la page se rend quoi qu'il arrive : jamais figee par le voile. */
const SECOURS_MS = 30_000;

/**
 * LE VOILE ISOLE LA PAGE (23/12, issue #267, A11Y-11). Au premier
 * affichage, le voile montrait ses deux portes, mais le reste de la page
 * restait atteignable : au troisieme Tab, le focus tombait sur le lien
 * d'evitement, derriere lui. Tant que le foyer n'est pas allume
 * (`data-foyer` different de « done »), tout ce qui n'est pas le voile est
 * `inert` ; l'inertie se leve a l'arrivee, ou au plus tard apres SECOURS_MS.
 */
export function useIsolerVoile(): void {
  useEffect(() => {
    const racine = document.documentElement;
    const voile = document.querySelector("[data-veil]");
    if (!voile || racine.getAttribute("data-foyer") === "done") return;
    const isoles = [...document.body.children].filter(
      (e): e is HTMLElement => e instanceof HTMLElement && e !== voile && !e.contains(voile) && !e.inert && e.tagName !== "SCRIPT",
    );
    for (const e of isoles) e.inert = true;
    let leve = false;
    const lever = () => {
      if (leve) return;
      leve = true;
      for (const e of isoles) e.inert = false;
      observateur.disconnect();
      window.clearTimeout(secours);
    };
    const observateur = new MutationObserver(() => {
      if (racine.getAttribute("data-foyer") === "done") lever();
    });
    observateur.observe(racine, { attributes: true, attributeFilter: ["data-foyer"] });
    const secours = window.setTimeout(lever, SECOURS_MS);
    return lever;
  }, []);
}
