"use client";

import { useEffect } from "react";
import { VEILLE_ATTR, VEILLE_DELAI_MS, VEILLE_DON_S, VEILLE_EVENT, VEILLE_PARAM, veilleDue, veillePermise } from "@/lib/veille";
import { markTrace } from "./traces-store";
import { veilleStore } from "./stag-scene/veille-store";

/**
 * LE COMPTE DE LA VEILLE (13/09, lib/veille). Vingt secondes sans souris,
 * molette, clavier ni toucher : le monde entre en veille. `data-veille`
 * sur <html> fait s'effacer les textes, le bandeau et les controles
 * (globals.css) ; le store fait deriver la camera et adoucir le flou ; le
 * son ecoute l'evenement pour entrer sa musique. Tout geste rend le monde.
 *
 * Elle ne s'ouvre pas : avant la fin de l'arrivee, en mode recit, pendant
 * la fumee du miroir, avec une boite de dialogue ouverte, ni quand l'onglet
 * est cache (rien a contempler), ni avant le premier defilement (#270, voir
 * lib/veille). Sous mouvement reduit, les textes
 * s'effacent quand meme (un fondu), la camera ne derive pas (orbit-camera).
 */
export default function Veille() {
  useEffect(() => {
    const root = document.documentElement;
    let delai = VEILLE_DELAI_MS;
    try {
      // `?veille=<ms>` raccourcit le delai (suite e2e, demonstration) ;
      // `?veille=off` l'eteint, pour les mesures qui restent longtemps
      // immobiles sur une page (vitals, captures) et n'ont rien demande
      // a la contemplation.
      const brut = new URLSearchParams(window.location.search).get(VEILLE_PARAM);
      if (brut === "off") return;
      const v = Number(brut);
      if (Number.isFinite(v) && v >= 500) delai = v;
    } catch {
      // pas d'URL lisible : le delai par defaut
    }
    let dernierGeste = performance.now();
    let minuterie = 0;
    let donneur = 0;
    let aDefile = false;

    const peutVeiller = () =>
      veillePermise({
        foyerPose: root.getAttribute("data-foyer") === "done",
        lecture: document.body.classList.contains("reading-mode"),
        miroir: !!document.querySelector('[data-miroir="en-cours"]'),
        dialogue: !!document.querySelector('[role="dialog"]'),
        visible: document.visibilityState === "visible",
        aDefile,
      });

    const armer = () => {
      window.clearTimeout(minuterie);
      const reste = Math.max(0, delai - (performance.now() - dernierGeste));
      minuterie = window.setTimeout(() => {
        if (veilleDue(performance.now(), dernierGeste, delai)) entrer();
        else armer();
      }, reste + 10);
    };
    const entrer = () => {
      if (veilleStore.active) return;
      if (!peutVeiller()) {
        // Pas maintenant : on regarde de nouveau dans un instant.
        dernierGeste = performance.now() - delai + 1500;
        armer();
        return;
      }
      veilleStore.active = true;
      veilleStore.depuis = performance.now();
      root.setAttribute(VEILLE_ATTR, "en-cours");
      window.dispatchEvent(new CustomEvent(VEILLE_EVENT, { detail: { etat: "en-cours" } }));
      // LE DON (13/09) : au bout de 52 secondes de contemplation, la
      // ligature des annees. Le cadre s'ouvre, la lumiere monte, une voix
      // grave passe, et le carnet garde la trace. Voir lib/veille.
      window.clearTimeout(donneur);
      donneur = window.setTimeout(() => {
        if (!veilleStore.active) return;
        veilleStore.donActif = true;
        root.setAttribute(VEILLE_ATTR, "don");
        window.dispatchEvent(new CustomEvent(VEILLE_EVENT, { detail: { etat: "don" } }));
        markTrace("veille");
      }, VEILLE_DON_S * 1000);
    };
    const sortir = () => {
      window.clearTimeout(donneur);
      veilleStore.donActif = false;
      if (!veilleStore.active) return;
      veilleStore.active = false;
      root.removeAttribute(VEILLE_ATTR);
      window.dispatchEvent(new CustomEvent(VEILLE_EVENT, { detail: { etat: "reveil" } }));
    };
    const geste = () => {
      dernierGeste = performance.now();
      sortir();
      armer();
    };
    const onVisibilite = () => {
      if (document.visibilityState !== "visible") sortir();
      geste();
    };
    const evenements = ["pointermove", "pointerdown", "wheel", "keydown", "touchstart", "scroll"] as const;
    for (const e of evenements) window.addEventListener(e, geste, { passive: true });
    const defile = () => {
      aDefile = true;
    };
    window.addEventListener("scroll", defile, { passive: true, once: true });
    document.addEventListener("visibilitychange", onVisibilite);
    armer();
    return () => {
      window.clearTimeout(minuterie);
      window.clearTimeout(donneur);
      for (const e of evenements) window.removeEventListener(e, geste);
      window.removeEventListener("scroll", defile);
      document.removeEventListener("visibilitychange", onVisibilite);
      sortir();
    };
  }, []);
  return null;
}
