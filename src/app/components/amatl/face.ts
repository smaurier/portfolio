import { borne, douce } from "@/lib/amatl/moteur";
import type { Peinture } from "./peinture";

/**
 * LA FACE D'UNE PLANCHE, celle du site (12/12/2026, K4), commune aux cinq
 * planches. Vers la nuit : la peinture se defait (chaque element a son
 * rythme), le papier passe par le crepuscule, puis le ciel se deplie. Vers
 * le jour : le ciel se replie, le papier passe par l'aube, la peinture se
 * refait. Le cadrage glisse en meme temps (`nuitK`, de 0 a 1). En mouvement
 * reduit, la bascule est immediate.
 *
 * Les attributs poses sur le cadre (data-face, data-ciel, data-transition)
 * sont lus par planche-amatl.module.css.
 */
export function creerFace(cadre: HTMLElement, peinture: Peinture, nuit: () => boolean, reduit: () => boolean) {
  const minuteurs: number[] = [];
  const plusTard = (ms: number, f: () => void) => minuteurs.push(window.setTimeout(f, ms));
  let nuitK = nuit() ? 1 : 0;
  let vue = nuit();
  let glisse = 0;

  function allerNuitK(cible: number) {
    const de = nuitK;
    const t0 = performance.now();
    cancelAnimationFrame(glisse);
    const pas = (now: number) => {
      const u = borne((now - t0) / 1800);
      nuitK = de + (cible - de) * douce(u);
      if (u < 1) glisse = requestAnimationFrame(pas);
    };
    glisse = requestAnimationFrame(pas);
  }

  function basculer(versNuit: boolean) {
    minuteurs.splice(0).forEach(clearTimeout);
    if (reduit()) {
      nuitK = versNuit ? 1 : 0;
      cadre.dataset.face = versNuit ? "nuit" : "jour";
      cadre.dataset.ciel = versNuit ? "deplie" : "plie";
      delete cadre.dataset.transition;
      peinture.basculer(versNuit);
      return;
    }
    allerNuitK(versNuit ? 1 : 0);
    cadre.dataset.transition = versNuit ? "crepuscule" : "1";
    if (versNuit) {
      peinture.basculer(true);
      cadre.dataset.face = "nuit";
      cadre.dataset.ciel = "plie";
      plusTard(700, () => (cadre.dataset.ciel = "deplie"));
      plusTard(3600, () => delete cadre.dataset.transition);
    } else {
      cadre.dataset.ciel = "plie";
      plusTard(900, () => {
        cadre.dataset.transition = "aube";
        cadre.dataset.face = "jour";
        peinture.basculer(false);
      });
      plusTard(4200, () => delete cadre.dataset.transition);
    }
  }

  // A l'ouverture, la face du site ; ouverte de nuit, le ciel se deplie a l'arrivee.
  cadre.dataset.face = vue ? "nuit" : "jour";
  cadre.dataset.ciel = "plie";
  if (vue) plusTard(reduit() ? 0 : 500, () => (cadre.dataset.ciel = "deplie"));

  return {
    nuitK: () => nuitK,
    /** A chaque image : si le site a change de face, la planche bascule ; la pause du site la fige. */
    suivre(calme: boolean) {
      cadre.toggleAttribute("data-calme", calme);
      const n = nuit();
      if (n !== vue) {
        vue = n;
        basculer(n);
      }
    },
    arreter() {
      cancelAnimationFrame(glisse);
      minuteurs.splice(0).forEach(clearTimeout);
    },
  };
}

/**
 * Le cerf releve la tete de temps en temps (5 a 10 s), tant que la planche
 * est vivante. `releve` : de quelle pose vers quelle autre.
 */
export function creerSouffle(releve: Record<string, string>, calme: () => boolean, change: () => void) {
  let base = "";
  let souffle: { de: string; pose: string; fin: number } | null = null;
  let minuteur = 0;
  const respirer = () => {
    minuteur = window.setTimeout(() => {
      if (!calme() && releve[base]) {
        souffle = { de: base, pose: releve[base], fin: performance.now() + 1500 + Math.random() * 600 };
        change();
      }
      respirer();
    }, 5000 + Math.random() * 5000);
  };
  respirer();
  return {
    /** La pose a montrer, pour une pose de base donnee. */
    pose(de: string): string {
      base = de;
      if (souffle && performance.now() >= souffle.fin) {
        souffle = null;
        change();
      }
      return souffle && souffle.de === de ? souffle.pose : de;
    },
    /** Ce qui change l'image (pour ne reposer que si besoin). */
    cle: () => (souffle && performance.now() < souffle.fin ? souffle.pose : ""),
    arreter: () => clearTimeout(minuteur),
  };
}
