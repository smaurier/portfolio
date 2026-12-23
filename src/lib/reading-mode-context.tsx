"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { LECTURE_INITIALE, aMemoriser, basculer, lectureActive, lectureSelonCouche, replier as replierLecture } from "./repli-scene";
import type { Couche } from "./couche";

/**
 * Mode "recit accessible", opt-in (29/08 chantier a11y). Signature
 * "l'accessibilite comme UX a part entiere" : un mode calme, lisible,
 * sans surcharge visuelle ni animation, active depuis un bouton
 * header. Utile pour :
 *  - utilisateurs troubles vestibulaires qui n'ont pas active
 *    prefers-reduced-motion systeme (setting global trop large)
 *  - utilisateurs cognitivement fatigues (fin de journee, migraine)
 *  - utilisateurs SR qui veulent une lecture propre sans layer 3D
 *  - lecture longue (memoire, codex) sans distraction ambiante
 *
 * Le mode :
 *  - Cache le canvas WebGL (PersistentScene return null)
 *  - Force reduced-motion pour tous les FadingBlock / RevealText
 *  - Retire curseurs custom, trails, tilt, mask reveal, ripples
 *  - Fond noir opaque (plus de blur transparent)
 *  - Contenu centre max-width lisible
 *
 * Persist localStorage (nahual-reading-mode). Default = off.
 */

const STORAGE_KEY = "nahual-reading-mode";
const BODY_CLASS = "reading-mode";

type ReadingModeApi = {
  active: boolean;
  toggle: () => void;
  /** La scene est tombee (R4, lib/repli-scene) : le recit prend le relais, sans memoire. */
  replier: () => void;
  /** La truelle (K2) : la parole choisit le mode recit, l'amatl et la scene le quittent. */
  suivreCouche: (couche: Couche) => void;
};

const ReadingModeContext = createContext<ReadingModeApi | null>(null);

export function ReadingModeProvider({ children, annonceRepli }: { children: ReactNode; annonceRepli?: string }) {
  const [etat, setEtat] = useState(LECTURE_INITIALE);
  const active = lectureActive(etat);
  // Le statut du repli (R4) : dit une fois, sans deplacer le focus.
  const [annonce, setAnnonce] = useState("");

  // Hydrate depuis localStorage au mount (SSR-safe : default false, sync
  // apres l'hydratation, un flash tres bref possible mais accepte :
  // mieux qu'une mismatch React).
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      // La couche Texte vaut choix du recit (23/12, #257) : les deux
      // memoires pouvaient diverger, et la page restait en Texte sans recit.
      const parole = document.documentElement.getAttribute("data-couche") === "parole";
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved === "1" || parole) setEtat({ choisi: true, repli: false });
    } catch {}
  }, []);

  // Sync body class + localStorage a chaque changement. Le stockage ne
  // garde que le choix du visiteur, jamais le repli (lib/repli-scene).
  const memoire = aMemoriser(etat);
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.classList.toggle(BODY_CLASS, active);
  }, [active]);
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, memoire);
    } catch {}
  }, [memoire]);

  const toggle = useCallback(() => setEtat(basculer), []);
  const suivreCouche = useCallback((couche: Couche) => setEtat((e) => lectureSelonCouche(e, couche)), []);
  const replier = useCallback(() => {
    setEtat(replierLecture);
    if (annonceRepli) setAnnonce(annonceRepli);
  }, [annonceRepli]);

  return (
    <ReadingModeContext.Provider value={{ active, toggle, replier, suivreCouche }}>
      {children}
      <p role="status" className="sr-only">
        {annonce}
      </p>
    </ReadingModeContext.Provider>
  );
}

export function useReadingMode(): ReadingModeApi {
  const ctx = useContext(ReadingModeContext);
  if (!ctx) {
    // Fallback safe si consomme hors provider (ex : test unit sans
    // wrapper). Retourne un no-op plutot que throw pour ne pas casser
    // le rendu.
    return { active: false, toggle: () => {}, replier: () => {}, suivreCouche: () => {} };
  }
  return ctx;
}
