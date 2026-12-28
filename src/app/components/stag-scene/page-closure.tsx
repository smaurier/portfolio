"use client";

import { useEffect, useRef, type CSSProperties, type MutableRefObject } from "react";
import CardinalLink from "./cardinal-link";
import { getNavEmphasis } from "@/lib/reveal-arc";
import { renderWithNahuatl } from "@/lib/nahuatl";
import { etatBloc, type Fenetre } from "@/lib/partition-texte";
import { getPath, type PageKey } from "@/lib/routes";
import type { Dictionary, Locale } from "../../../dictionaries";
import {
  DIRECTION_ACCENT_COMPLEMENTARY,
  DIRECTION_COLOR_VIVID,
  type DirectionKey,
} from "./direction-colors";
import styles from "./page-closure.module.css";

/**
 * Bloc de closure narratif au climax des pages écho : signature
 * "Codex nahua" (27/08, retour Sylvain "overlay fait grossier").
 *
 * Card glass avec gradient direction, border 1px cardinale qui se
 * trace, H2 split par mot avec stagger, underline dorée qui se
 * dessine, micro-glyphe cardinal en marge, CTA pill avec chevron
 * animé. Sans ligne poetique depuis le 11/10 (partition du texte) :
 * titre cardinal + lien vers la suite, rien d'autre. Timings
 * enchaînés (~800ms total).
 *
 * Contenu par direction (Codex Nahual s3) :
 *  - jade / Centre / Tlalxicco
 *  - dore / Est / Tlahuizcalpan
 *  - turquoise / Sud / Huitztlampa
 *  - cendre / Ouest / Cihuatlampa
 *  - obsidienne / Nord / Mictlampa (retour Centre pour fermer le cycle)
 *
 * La classe `.revealed` est posée en fonction de getNavEmphasis > 0.05
 * (ou de la fenetre de la partition quand la page en passe une : le
 * Centre, 11/10)
 * (rAF interne, pas de useState pour éviter les re-renders inutiles) :
 * mêmes fenêtres que FadingBlock ancienne version, mais transitions CSS
 * enchaînées au lieu d'un simple opacity fade.
 */

/**
 * LES TEXTES SONT PARTIS DANS LES DICTIONNAIRES (09/09). Cette table etait
 * en francais SEULEMENT, alors que le composant recoit deja la locale pour
 * construire son lien : les dix pages etrangeres finissaient donc sur « Le
 * nombril du monde. D'ou partent les chemins. » ou « Retour au Centre ».
 * Mesure sur les dix URL : `lang` correct, titres traduits, mais une a deux
 * fuites de francais par page, toutes venant d'ici. Et c'est la DERNIERE
 * chose qu'un visiteur lit sur chaque page.
 *
 * Ne reste ici que la ROUTE suivante, qui n'est pas du texte. Le garde-fou
 * contre la rechute est `lib/i18n-parity.test.ts`.
 */
const NEXT_KEY: Record<DirectionKey, PageKey | null> = {
  jade: "services",
  dore: "projets",
  turquoise: "contact",
  cendre: "memoire",
  obsidienne: null,
};

export default function PageClosure({
  directionKey,
  locale,
  closure,
  progressRef,
  reducedMotionRef,
  fenetre,
}: {
  directionKey: DirectionKey;
  locale: Locale;
  /** Le texte de cloture de cette direction, passe depuis la page serveur. */
  closure: Dictionary["closure"][DirectionKey];
  progressRef: MutableRefObject<number>;
  reducedMotionRef: MutableRefObject<boolean>;
  /** LA FENETRE DU CENTRE (11/10, partition du texte) : la cloture du calque
   *  fixe se revele sur [0,96, 1] et reste posee jusqu'au bas de la page
   *  (une fenetre qui finit a 1 ne sort jamais, lib/partition-texte). Sans
   *  fenetre (les pages echo, en flux) : getNavEmphasis, comme avant. */
  fenetre?: Fenetre;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const nextKey = NEXT_KEY[directionKey];
  const nextHref = nextKey ? getPath(locale, nextKey) : `/${locale}`;

  // Toggle `.revealed` en fonction de getNavEmphasis via rAF : pas de
  // useState pour éviter re-renders. Sous prefers-reduced-motion, le CSS
  // court-circuite les animations, mais on veut quand même que la card
  // soit VISIBLE (pas cachée par le clip-path initial) : on force
  // .revealed en dur au montage dans ce cas.
  useEffect(() => {
    let raf: number;
    function tick() {
      const el = rootRef.current;
      if (el) {
        const reduced = reducedMotionRef.current;
        let emphasis: number;
        if (reduced) {
          emphasis = 1;
        } else if (fenetre) {
          const etat = etatBloc(progressRef.current, fenetre);
          emphasis = etat.opacite;
          if (el.dataset.phase !== etat.phase) el.dataset.phase = etat.phase;
        } else {
          emphasis = getNavEmphasis(progressRef.current);
        }
        const shouldReveal = emphasis > 0.05;
        el.classList.toggle(styles.revealed, shouldReveal);
        // pointer-events uniquement quand la card est visible : évite
        // qu'un CTA invisible reste cliquable en début de scroll.
        el.style.pointerEvents = emphasis > 0.15 ? "auto" : "none";
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progressRef, reducedMotionRef, fenetre]);

  const cardinalWords = closure.cardinal.split(" ");
  const style: CSSProperties = {
    "--closure-color": DIRECTION_COLOR_VIVID[directionKey],
    "--closure-accent": DIRECTION_ACCENT_COMPLEMENTARY[directionKey],
  } as CSSProperties;

  // UNE NAVIGATION NOMMEE, ATTEIGNABLE (09/12, E3). Du 29/08 au 09/12, ce
  // bloc etait aria-hidden et son lien hors de la tabulation : il se
  // montait alors AVANT le <main>, et un lecteur d'ecran l'annoncait
  // avant le vrai titre de la page. Depuis le 13/09 il vient APRES (la
  // cloture dans le flux) : le masquage ne protegeait plus rien et
  // cachait un lien visible au clavier et au lecteur d'ecran. Il est
  // nomme par sa direction, comme la rose de l'accueil ; l'espace
  // garde dans chaque mot fait lire « Est · Tlahuizcalpan », pas
  // « Est·Tlahuizcalpan » (la marge entre les mots est un gap). Le nom
  // nahuatl porte sa langue (S10, RGAA 8.7), comme partout ailleurs.
  return (
    <nav ref={rootRef} className={styles.closure} style={style} aria-label={closure.cardinal} data-cloture="" data-bloc={fenetre ? "cloture" : undefined}>
      <h2 className={styles.title}>
        {cardinalWords.map((word, i) => (
          <span key={i} className={styles.word}>
            {renderWithNahuatl(i < cardinalWords.length - 1 ? `${word} ` : word, locale)}
          </span>
        ))}
      </h2>
      <div className={styles.underline} />
      <CardinalLink href={nextHref} className={styles.cta}>
        {closure.nextLabel}
        <span className={styles.arrow} aria-hidden>
          {nextKey ? "→" : "↺"}
        </span>
      </CardinalLink>
    </nav>
  );
}
