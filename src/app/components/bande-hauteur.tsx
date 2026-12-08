"use client";

import { useEffect } from "react";

/**
 * LA HAUTEUR DE LA BANDE, EN VARIABLE CSS (08/12, E2).
 *
 * La bande finit chaque page, et sa hauteur change avec la largeur et la
 * langue (deux a trois lignes de liens sur telephone). Le panneau fixe de la
 * cloture de l'accueil se pose au-dessus (`--bande-h`) : une constante devinee
 * le cachait a moitie (mesure du 08/12 : 49 px sous la bande sur Pixel 7).
 * Lue par ResizeObserver, sans lecture de mise en page dans une image.
 */
export default function BandeHauteur() {
  useEffect(() => {
    const bande = document.querySelector("footer.siteFooter");
    if (!bande) return;
    const racine = document.documentElement;
    const observateur = new ResizeObserver(([entree]) => {
      const hauteur = entree.borderBoxSize?.[0]?.blockSize ?? entree.contentRect.height;
      racine.style.setProperty("--bande-h", `${Math.ceil(hauteur)}px`);
    });
    observateur.observe(bande);
    return () => {
      observateur.disconnect();
      racine.style.removeProperty("--bande-h");
    };
  }, []);
  return null;
}
