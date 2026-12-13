"use client";

import { addAfterEffect, invalidate } from "@react-three/fiber";

/**
 * LIRE L'IMAGE DE LA SCENE SANS CONSERVER LE TAMPON (13/12/2026, B3).
 * Mesure : docs/da/mesures-perf-2026-12-12.md (la trace du processus
 * graphique).
 *
 * Le canvas tournait avec `preserveDrawingBuffer: true` pour que la photo
 * puisse le lire a tout moment : le navigateur copiait alors toute l'image
 * a chaque frame au lieu de l'echanger. Sans cette option, le tampon n'est
 * lisible que dans le tour qui vient de le dessiner. On lit donc la scene
 * JUSTE APRES le rendu de la prochaine image (`addAfterEffect`, appele par
 * la boucle de react-three-fiber apres le rendu de toutes les racines), en
 * demandant cette image s'il le faut (`invalidate` : en rendu a la demande,
 * mouvement reduit ou pause, rien ne serait dessine sinon).
 *
 * Servent : la photo (scene-controls) et l'image de la bascule
 * (use-bascule-couche). Rend null si la scene n'est pas montee ou si la
 * lecture echoue.
 */
export function lireLaScene<T>(lire: (canvas: HTMLCanvasElement) => T | Promise<T>): Promise<T | null> {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-direction] canvas");
  if (!canvas) return Promise.resolve(null);
  return new Promise((rendre) => {
    const arreter = addAfterEffect(() => {
      arreter();
      try {
        rendre(lire(canvas));
      } catch {
        rendre(null);
      }
    });
    invalidate();
  });
}
