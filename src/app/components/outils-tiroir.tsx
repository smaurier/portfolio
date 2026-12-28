"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { rangerOutils, type Outil } from "@/lib/outils";
import { isShortcutsEnabled, setShortcutsEnabled, subscribeShortcuts } from "@/lib/shortcuts";
import styles from "./scene-controls.module.css";

export type BoutonOutil = { action: Outil; pressed: boolean | null; label: string; icon: ReactNode };

const ICONE_OUTILS = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
);

/**
 * LE TIROIR DES OUTILS (09/12, E4, lib/outils). Un bouton « Outils » qui dit
 * s'il est ouvert, et une liste de boutons nommes en toutes lettres au-dessus
 * de lui (motif « disclosure » : pas de piege de focus). « Figer » reste
 * dehors, a cote. Une bascule laisse le tiroir ouvert, pour voir son effet ;
 * Echap le referme et rend le focus au bouton, sans laisser filer la touche
 * jusqu'au raccourci « Echap ramene a l'accueil » (keyboard-nav, sur window) ;
 * un geste hors des commandes le referme.
 *
 * Sa derniere ligne (28/12, #269) coupe les raccourcis a une lettre
 * (WCAG 2.1.4, RGAA 12.10) : le meme reglage que la case de la page de
 * declaration, qui etait le seul endroit ou le trouver.
 */
const RACCOURCIS: Record<string, string> = { fr: "Raccourcis à une lettre", en: "Single-key shortcuts", es: "Atajos de una tecla" };
const ICONE_RACCOURCIS = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="6" width="18" height="12" rx="2" />
    <path d="M7 10h2M11 10h2M15 10h2M8 14h8" />
  </svg>
);
export function OutilsTiroir({ libelle, outils, onActiver }: { libelle: string; outils: BoutonOutil[]; onActiver: (action: Outil) => void }) {
  const [ouvert, setOuvert] = useState(false);
  const idTiroir = useId();
  const racine = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const { dehors, tiroir } = rangerOutils(outils);
  const { locale } = useParams<{ locale: string }>();
  const [raccourcis, setRaccourcis] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du stockage, cote client seulement
    setRaccourcis(isShortcutsEnabled());
    return subscribeShortcuts(setRaccourcis);
  }, []);

  useEffect(() => {
    if (!ouvert) return;
    const dehorsDuTiroir = (e: PointerEvent) => {
      if (racine.current && !racine.current.contains(e.target as Node)) setOuvert(false);
    };
    document.addEventListener("pointerdown", dehorsDuTiroir);
    return () => document.removeEventListener("pointerdown", dehorsDuTiroir);
  }, [ouvert]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!ouvert || e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    setOuvert(false);
    bouton.current?.focus();
  }

  return (
    <div ref={racine} className={styles.tiroirRacine} onKeyDown={onKeyDown}>
      <button
        ref={bouton}
        type="button"
        className={styles.outils}
        aria-expanded={ouvert}
        aria-controls={idTiroir}
        onClick={() => setOuvert((o) => !o)}
      >
        {ICONE_OUTILS}
        <span>{libelle}</span>
      </button>
      <ul id={idTiroir} className={styles.tiroir} hidden={!ouvert}>
        {tiroir.map((o) => (
          <li key={o.action}>
            <button type="button" className={styles.ligne} aria-pressed={o.pressed ?? undefined} onClick={() => onActiver(o.action)}>
              {o.icon}
              <span>{o.label}</span>
            </button>
          </li>
        ))}
        <li>
          <button type="button" className={styles.ligne} aria-pressed={raccourcis} onClick={() => setShortcutsEnabled(!raccourcis)}>
            {ICONE_RACCOURCIS}
            <span>{RACCOURCIS[locale] ?? RACCOURCIS.fr}</span>
          </button>
        </li>
      </ul>
      {dehors.map((o) => (
        <button
          key={o.action}
          type="button"
          className={styles.button}
          onClick={() => onActiver(o.action)}
          aria-label={o.label}
          title={o.label}
          aria-pressed={o.pressed ?? undefined}
        >
          {o.icon}
        </button>
      ))}
    </div>
  );
}
