import LireEnTexte from "./lire-en-texte";
import styles from "./skip-nav.module.css";

/**
 * Skip nav a11y (28/08 task #49). Premier élément focusable du
 * document, saute vers #main (le container principal des pages).
 * Sr-only par défaut, révélé au focus. Depuis le 13/12 (N5), suivi de
 * « Lire le site en texte ».
 *
 * Localisé fr/en/es via props.
 */
export default function SkipNav({ label, lireEnTexte }: { label: string; lireEnTexte: string }) {
  return (
    <>
      <a href="#main" className={styles.skipNav} data-evitement="">
        {label}
      </a>
      <LireEnTexte label={lireEnTexte} />
    </>
  );
}
