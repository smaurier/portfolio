"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { creerSuivi } from "@/lib/amatl/suivi";
import { getSceneControls } from "../scene-controls-store";
import { animerCentre, type EntreesPlanche } from "./animer-centre";
import { animerEst } from "./animer-est";
import { animerNord } from "./animer-nord";
import { animerOuest } from "./animer-ouest";
import { animerSud } from "./animer-sud";
import styles from "./planche-amatl.module.css";

/**
 * LA COUCHE AMATL : UNE PLANCHE A LA PLACE DE LA SCENE 3D (12/12/2026, K4).
 * Design des couches : docs/superpowers/specs/2026-11-02-trois-couches-design.md ;
 * le dessin : docs/da/amatl-cahier-dessin.md.
 *
 * En deux temps : le premier fichier (`/amatl/<planche>.svg` : l'encre de la
 * premiere image, les masques, la scene, 30 a 55 Ko compresses) arrive a
 * l'hydratation ; ses autres dessins sont des references vers
 * `/amatl/<planche>-reste.svg`, que le navigateur charge ensuite de lui-meme.
 * Les fichiers viennent des generateurs des planches (sortie SITE) : des
 * dessins du depot, jamais un contenu tiers.
 *
 * Le site pilote la planche : le progres (le defilement, le meme que suit la
 * scene 3D), la face (data-theme), la pause de la barre et le mouvement
 * reduit (la planche reste vivante sinon : le feu, le vent, les etoiles).
 */
/** Les planches deja posees sur le site, par direction de page : leur fichier et leur recit. */
const PLANCHES: Record<string, { fichier: string; animer: (cadre: HTMLElement, svg: SVGSVGElement, e: EntreesPlanche) => () => void }> = {
  jade: { fichier: "centre", animer: animerCentre },
  dore: { fichier: "est", animer: animerEst },
  turquoise: { fichier: "sud", animer: animerSud },
  cendre: { fichier: "ouest", animer: animerOuest },
  obsidienne: { fichier: "nord", animer: animerNord },
};
export const aUnePlanche = (direction: string): boolean => direction in PLANCHES;

export default function PlancheAmatl({
  direction,
  progressRef,
  reducedMotionRef,
}: {
  direction: string;
  progressRef: MutableRefObject<number>;
  /** Le mouvement reduit du site : faux quand la contemplation est demandee. */
  reducedMotionRef: MutableRefObject<boolean>;
}) {
  const cadre = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hote = cadre.current;
    const planche = PLANCHES[direction];
    if (!hote || !planche) return;
    const racine = document.documentElement;
    const reduit = () => reducedMotionRef.current;
    const calme = () => reduit() || getSceneControls().paused;
    const suivre = creerSuivi();
    let arreter = () => {};
    let fini = false;
    fetch(`/amatl/${planche.fichier}.svg`)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`planche : ${r.status}`))))
      .then((texte) => {
        if (fini) return;
        const doc = new DOMParser().parseFromString(texte, "image/svg+xml");
        const svg = document.importNode(doc.documentElement, true) as unknown as SVGSVGElement;
        hote.prepend(svg);
        arreter = planche.animer(hote, svg, {
          // En mouvement reduit, l'arc du site ne progresse pas (scene-refs-context) :
          // la planche est alors posee a sa fin, une image complete (la regle des
          // planches d'essai), et non figee sur son arrivee.
          // Le progres suivi avec de l'inertie (lib/amatl/suivi, 28/12) : un
          // cran de molette ne fait plus sauter la vue.
          progres: () => (reduit() ? 1 : suivre(progressRef.current, performance.now())),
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
      arreter();
    };
  }, [direction, progressRef, reducedMotionRef]);

  return (
    <div ref={cadre} className={styles.amatl} data-planche={PLANCHES[direction]?.fichier}>
      <div className={styles.fibre} />
    </div>
  );
}
