"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPITRES_JAUGE, cibleChapitre, invitationApres, jaugeRecit } from "@/lib/jauge-recit";
import { arcScrollHeight } from "@/lib/reveal-arc";
import { moteurDefilement } from "../smooth-scroll";
import { useSceneRefs } from "./scene-refs-context";
import styles from "./jauge-recit.module.css";

const ROMAINS = ["I", "II", "III", "IV"] as const;

/**
 * LES QUATRE CHIFFRES (10/12, E5, lib/jauge-recit). En bas de l'accueil,
 * I II III IV : ou l'on en est, ce qui reste, et un geste pour y aller.
 * Chaque chiffre est un bouton nomme par son chapitre (« I · L'approche » :
 * le chiffre visible est dans le nom, 2.5.3) ; le chapitre courant porte
 * aria-current="step". La boucle ecrit dans le DOM (remplissages) et ne
 * re-rend React que quand le chapitre courant change.
 *
 * Absente en mode recit et en mouvement reduit : il n'y a plus d'arc, la
 * page se lit comme un document.
 */
export default function JaugeRecit({ label, chapitres, invitation }: { label: string; chapitres: readonly string[]; invitation: string }) {
  const refs = useSceneRefs();
  const [ici, setIci] = useState(0);
  const [visible, setVisible] = useState(true);
  const [invite, setInvite] = useState(true);
  const barres = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!refs) return;
    let raf = 0;
    let dernierIci = -1;
    let dernierVisible: boolean | null = null;
    let montree = true;
    const tick = () => {
      const p = refs.progressRef.current;
      const j = jaugeRecit(p);
      j.remplissages.forEach((k, i) => {
        const b = barres.current[i];
        if (b) b.style.transform = `scaleX(${k})`;
      });
      if (j.ici !== dernierIci) setIci((dernierIci = j.ici));
      if (j.visible !== dernierVisible) setVisible((dernierVisible = j.visible));
      if (montree && !invitationApres(true, p)) {
        montree = false;
        setInvite(false);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [refs]);

  const aller = (i: number) => {
    const vh = window.innerHeight;
    const haut = cibleChapitre(i) * arcScrollHeight(vh, document.documentElement.scrollHeight - vh);
    if (moteurDefilement.lenis) moteurDefilement.lenis.scrollTo(haut, { duration: 1.6 });
    else window.scrollTo({ top: haut, behavior: "auto" });
  };

  return (
    <div className={styles.racine} data-jauge-recit="" data-visible={visible ? "true" : "false"}>
      {invite ? (
        <p className={styles.invitation}>
          {invitation} <span aria-hidden="true">⌄</span>
        </p>
      ) : null}
      <nav aria-label={label} className={styles.jauge}>
        <ol>
          {CHAPITRES_JAUGE.map((nom, i) => (
            <li key={nom}>
              <button type="button" className={styles.chiffre} aria-label={chapitres[i]} aria-current={i === ici ? "step" : undefined} onClick={() => aller(i)}>
                <span aria-hidden="true">{ROMAINS[i]}</span>
                <span
                  className={styles.barre}
                  aria-hidden="true"
                  ref={(el) => {
                    barres.current[i] = el;
                  }}
                />
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
