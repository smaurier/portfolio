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
 *
 * LA BANDE POUSSE LES CONTROLES (09/12). Les controles de scene, fixes en bas
 * de l'ecran, se posaient sur elle (la boussole cachait « Plan du site »).
 * `--bande-poussee` dit combien de pixels de la bande sont a l'ecran ; les
 * controles montent d'autant (globals.css), comme pousses par elle. Lue par
 * IntersectionObserver, au pixel pres, sans ecouteur de defilement.
 */
const PAS = Array.from({ length: 101 }, (_, i) => i / 100);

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
    let poussee = -1;
    const vigie = new IntersectionObserver(([entree]) => {
      const visible = Math.round(entree.isIntersecting ? entree.intersectionRect.height : 0);
      if (visible === poussee) return;
      poussee = visible;
      racine.style.setProperty("--bande-poussee", `${visible}px`);
    }, { threshold: PAS });
    vigie.observe(bande);
    return () => {
      observateur.disconnect();
      vigie.disconnect();
      racine.style.removeProperty("--bande-h");
      racine.style.removeProperty("--bande-poussee");
    };
  }, []);
  return null;
}
