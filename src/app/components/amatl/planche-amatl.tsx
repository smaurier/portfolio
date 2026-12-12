"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { getSceneControls, subscribeSceneControls } from "../scene-controls-store";
import { animerCentre } from "./animer-centre";
import styles from "./planche-amatl.module.css";

/**
 * LA COUCHE AMATL : UNE PLANCHE A LA PLACE DE LA SCENE 3D (12/12/2026, K4).
 * Design des couches : docs/superpowers/specs/2026-11-02-trois-couches-design.md ;
 * le dessin : docs/da/amatl-cahier-dessin.md.
 *
 * En deux temps : le premier fichier (`/amatl/centre.svg`, le cerf, les
 * masques, la scene, une trentaine de Ko compresses) arrive a l'hydratation ;
 * ses autres dessins sont des references vers `/amatl/centre-reste.svg`, que
 * le navigateur charge ensuite de lui-meme. Le fichier vient du generateur de
 * la planche (centre8.cjs, sortie SITE) : c'est un dessin du depot, jamais un
 * contenu tiers.
 *
 * Le site pilote la planche : le progres (le defilement, le meme que suit la
 * scene 3D), la face (data-theme), la pause de la barre et le mouvement
 * reduit (la planche reste vivante sinon : le feu, le vent, les etoiles).
 */
export default function PlancheAmatl({ progressRef }: { progressRef: MutableRefObject<number> }) {
  const cadre = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hote = cadre.current;
    if (!hote) return;
    const racine = document.documentElement;
    const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduit = () => mouvementReduit.matches;
    const calme = () => reduit() || getSceneControls().paused;
    const poserCalme = () => hote.toggleAttribute("data-calme", calme());
    poserCalme();
    mouvementReduit.addEventListener("change", poserCalme);
    const desabonner = subscribeSceneControls(poserCalme);
    let arreter = () => {};
    let fini = false;
    fetch("/amatl/centre.svg")
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`planche : ${r.status}`))))
      .then((texte) => {
        if (fini) return;
        const doc = new DOMParser().parseFromString(texte, "image/svg+xml");
        const svg = document.importNode(doc.documentElement, true) as unknown as SVGSVGElement;
        hote.prepend(svg);
        arreter = animerCentre(hote, svg, {
          progres: () => progressRef.current,
          nuit: () => racine.getAttribute("data-theme") === "dark",
          reduit,
          calme,
        });
      })
      .catch(() => {
        // Sans sa planche, le calque reste du papier ; le texte de la page dit tout.
      });
    return () => {
      fini = true;
      mouvementReduit.removeEventListener("change", poserCalme);
      desabonner();
      arreter();
    };
  }, [progressRef]);

  return (
    <div ref={cadre} className={styles.amatl}>
      <div className={styles.fibre} />
    </div>
  );
}
