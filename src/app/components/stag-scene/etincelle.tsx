"use client";

import { useId } from "react";
import { VACILLE, peutVaciller } from "@/lib/etincelle";
import { hydrateSceneControls } from "../scene-controls-store";
import styles from "./rose-chemins.module.css";

const BLANC_DU_FEU = "#fff4d6";
const LONG = "M0,-17 C1.4,-7 1.4,-7 0,0 C-1.4,-7 -1.4,-7 0,-17Z";
const COURT = "M0,-9 C1,-4 1,-4 0,0 C-1,-4 -1,-4 0,-9Z";

/**
 * L'ETINCELLE DU FOYER (09/12, E1, lib/etincelle) : quatre grands rayons, les
 * quatre directions, quatre petits entre eux, un coeur blanc du feu et un
 * halo de la couleur du chemin. Elle se dessine centree sur sa boite, qui
 * garde la taille du point qu'elle remplace : la mise en page ne bouge pas.
 */
export function Etincelle({ couleur }: { couleur: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const rayons = [0, 1, 2, 3].flatMap((i) => [
    <path key={`l${i}`} d={LONG} transform={`rotate(${i * 90})`} fill={`url(#r${id})`} />,
    <path key={`c${i}`} d={COURT} transform={`rotate(${45 + i * 90})`} fill={`url(#r${id})`} opacity={0.85} />,
  ]);
  return (
    <svg className={styles.etincelle} viewBox="-20 -20 40 40" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`h${id}`}>
          <stop offset="0" stopColor={couleur} stopOpacity={0.9} />
          <stop offset="1" stopColor={couleur} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`r${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={BLANC_DU_FEU} />
          <stop offset="0.45" stopColor={couleur} />
          <stop offset="1" stopColor={couleur} stopOpacity={0.2} />
        </linearGradient>
      </defs>
      <circle className={styles.halo} data-halo="" r={13} fill={`url(#h${id})`} />
      <g className={styles.rayons} data-rayons="" style={{ filter: `drop-shadow(0 0 3px ${couleur})` }}>
        {rayons}
      </g>
      <circle r={4.2} fill={couleur} />
      <circle r={2.2} fill={BLANC_DU_FEU} />
    </svg>
  );
}

/**
 * Fait vaciller l'etincelle d'un point de la rose : a l'atterrissage, et
 * quand on la ranime (survol, focus clavier). Une etincelle qui vacille deja
 * n'est pas relancee. Rien en mouvement reduit ni en pause (lib/etincelle).
 */
export function vaciller(point: Element | null, reduit: boolean): void {
  if (!point || !peutVaciller({ reduit, enPause: hydrateSceneControls().paused })) return;
  const rayons = point.querySelector("[data-rayons]");
  if (!rayons || rayons.getAnimations().some((a) => a.playState === "running")) return;
  const options = { duration: VACILLE.duree, iterations: VACILLE.iterations };
  rayons.animate([...VACILLE.rayons], options);
  point.querySelector("[data-halo]")?.animate([...VACILLE.halo], options);
}
