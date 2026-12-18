"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { horsDeLaFeuille } from "@/lib/parole-appelee";

/**
 * LA PAROLE QU'ON APPELLE (17/12, apres N11). Au telephone, en scene et en
 * planche, le detail d'une etude attend qu'on touche sa volute ; partout
 * ailleurs (bureau, mode texte, sans JavaScript) il est en ligne, et le
 * bouton cache. C'est le CSS qui decide (`.paroleEnLigne`, `.paroleAppel`) :
 * le serveur rend toujours le detail en ligne, une seule fois.
 *
 * Appele, le detail monte dans un <dialog> modal et non en place : la course
 * de la scene est la longueur de la page (`arcProgress`), une etude depliee
 * en place la ferait reculer. Le dialog vit dans la couche superieure, donc
 * hors du `backdrop-filter` de la carte, qui piegerait un `position: fixed`.
 * Son contenu n'est rendu qu'ouvert : pas de texte en double dans la page.
 *
 * La volute est la volute de parole des codex, la spirale qui sort de la
 * bouche de celui qui parle : la couche Texte s'appelle deja la parole.
 */
export default function ParoleAppelee({
  titre,
  appel,
  fermer,
  children,
}: {
  /** Rendu tel quel (Memoire passe ses mots nahuatl avec leur langue). */
  titre: ReactNode;
  appel: string;
  fermer: string;
  children: ReactNode;
}) {
  const feuille = useRef<HTMLDialogElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const [ouverte, setOuverte] = useState(false);
  const titreId = useId();

  // Ouvrir apres le rendu du contenu : showModal pose alors le focus sur
  // le premier bouton de la feuille, Fermer, et non sur une feuille vide.
  useEffect(() => {
    const d = feuille.current;
    if (ouverte && d && !d.open) d.showModal();
  }, [ouverte]);

  useEffect(() => {
    const d = feuille.current;
    if (!d) return;
    const fond = (event: MouseEvent) => {
      if (event.target === d && horsDeLaFeuille(d.getBoundingClientRect(), event.clientX, event.clientY)) d.close();
    };
    const refermee = () => {
      setOuverte(false);
      bouton.current?.focus();
    };
    d.addEventListener("click", fond);
    d.addEventListener("close", refermee);
    return () => {
      d.removeEventListener("click", fond);
      d.removeEventListener("close", refermee);
    };
  }, []);

  return (
    <>
      <button
        ref={bouton}
        type="button"
        className="paroleAppel"
        aria-haspopup="dialog"
        aria-expanded={ouverte}
        onClick={() => setOuverte(true)}
      >
        <Volute />
        {appel}
        <span className="sr-only"> : {titre}</span>
      </button>
      <div className="paroleEnLigne">{children}</div>
      <dialog ref={feuille} className="paroleFeuille" aria-labelledby={titreId}>
        {ouverte && (
          <>
            <div className="paroleFeuilleTete">
              <p id={titreId}>{titre}</p>
              <button type="button" onClick={() => feuille.current?.close()}>
                {fermer}
              </button>
            </div>
            {children}
          </>
        )}
      </dialog>
    </>
  );
}

/** Esquisse de la volute, a redessiner a la main avec la planche de l'amatl. */
function Volute() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden focusable="false">
      <path
        d="M4 20c.5-6.5 4.6-11 10-11 3.3 0 5.6 2.1 5.6 4.8 0 2.6-2 4.5-4.5 4.5-2.1 0-3.6-1.4-3.6-3.2 0-1.5 1.1-2.6 2.6-2.6 1.1 0 1.9.7 1.9 1.7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
