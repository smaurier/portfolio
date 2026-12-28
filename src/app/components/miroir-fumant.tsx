"use client";

import { MIROIR_EVENT, type Theme } from "@/lib/theme";
import { refletStore } from "./stag-scene/reflet-store";
import { applyTheme } from "./theme-store";

/**
 * LE PASSAGE DU MIROIR (13/09, refait le 28/12 au soir). Le tezcatl ihpoca,
 * le miroir qui fume, retourne le monde : l'autre face nait du disque
 * d'obsidienne, la ou l'on a clique, et gagne tout l'ecran.
 *
 * Jusqu'au 28/12, une fumee dessinee sur un canvas a 1/2,5 de la resolution,
 * agrandie et floutee, couvrait l'ecran pendant que tout basculait. Sylvain
 * sur la prod : « l'ecran de neige (comme a la tv hertzienne) grossier, c'est
 * flou et moche, on doit trouver autre chose [...] une transition lechee, et
 * ne pas utiliser d'images grossieres ». L'ordre etait confus aussi :
 * l'interface basculait d'abord, le monde devenait un dessin gris, puis un
 * aplat, puis se decouvrait par paquets de pixels, et la lumiere de la scene
 * mettait encore des secondes a suivre (#276).
 *
 * Desormais, la transition de vue du navigateur : il photographie la face
 * actuelle, la nouvelle se pose derriere d'un coup (l'interface ET le monde,
 * dont la part de reflet saute a sa valeur au lieu de s'en approcher), et la
 * photographie s'ouvre en cercle depuis le disque, au bord fondu, en pleine
 * resolution (globals.css, « LE PASSAGE DU MIROIR »).
 *
 * Mouvement reduit (RGAA 13.6), ou navigateur sans transition de vue : la
 * face change tout de suite ; les surfaces suivent par leur transition CSS
 * courte.
 */
export type DemandeMiroir = { x: number; y: number; to: Theme };

type TransitionDeVue = { finished: Promise<void> };
type DocumentAvecTransition = Document & { startViewTransition?: (maj: () => void) => TransitionDeVue };

let occupe = false;

/** Retourne le monde depuis un point de l'ecran (px CSS). Ignore si un
 *  passage est en cours. */
export function jouerMiroir(d: DemandeMiroir): void {
  if (occupe) return;
  window.dispatchEvent(new CustomEvent(MIROIR_EVENT, { detail: { to: d.to } }));
  const doc = document as DocumentAvecTransition;
  if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    applyTheme(d.to);
    return;
  }
  occupe = true;
  const racine = document.documentElement;
  const w = window.innerWidth;
  const h = window.innerHeight;
  racine.style.setProperty("--miroir-x", `${d.x}px`);
  racine.style.setProperty("--miroir-y", `${d.y}px`);
  racine.style.setProperty("--miroir-r-max", `${Math.ceil(Math.hypot(Math.max(d.x, w - d.x), Math.max(d.y, h - d.y)))}px`);
  racine.setAttribute("data-miroir", "en-cours");
  // Le monde saute a sa face sous la photographie, au lieu d'y glisser.
  refletStore.sauter = d.to;
  const fin = () => {
    racine.removeAttribute("data-miroir");
    occupe = false;
  };
  try {
    doc.startViewTransition(() => applyTheme(d.to)).finished.then(fin, fin);
  } catch {
    applyTheme(d.to);
    fin();
  }
}
