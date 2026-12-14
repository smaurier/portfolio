"use client";

import { useReadingMode } from "@/lib/reading-mode-context";
import { applyCouche } from "./couche-store";
import styles from "./skip-nav.module.css";

/**
 * LIRE LE SITE EN TEXTE (13/12, N5). Le second element d'evitement, juste
 * apres « Aller au contenu principal » : la truelle, seule voie vers le
 * texte, etait a la 31e tabulation de l'accueil. Le meme geste que son cran
 * Texte (la parole EST le mode recit), puis le focus au debut du contenu.
 * Un bouton et non un lien : il change le site, il ne mene nulle part.
 * En texte, il n'a plus rien a offrir et se retire (skip-nav.module.css).
 */
export default function LireEnTexte({ label }: { label: string }) {
  const { suivreCouche } = useReadingMode();
  const lire = () => {
    applyCouche("parole");
    suivreCouche("parole");
    document.getElementById("main")?.focus();
  };
  return (
    <button type="button" className={`${styles.skipNav} ${styles.lireEnTexte}`} data-evitement="" onClick={lire}>
      {label}
    </button>
  );
}
