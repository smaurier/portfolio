"use client";

import { useEffect, useRef, useState } from "react";
import { CRANS, cranAffiche } from "@/lib/couche";
import { useReadingMode } from "@/lib/reading-mode-context";
import { applyCouche, useCouche } from "./couche-store";
import styles from "./truelle.module.css";

/**
 * LA TRUELLE (K2, 12/12/2026) : le controle des trois couches du site, la
 * scene, l'amatl (la planche dessinee), la parole (le texte seul, le mode
 * recit). Design : docs/superpowers/specs/2026-11-02-trois-couches-design.md ;
 * decide le 07/12 : un `<input type="range">` natif (le slider sur mesure est
 * un motif a risque ; le natif porte le role slider, les fleches, Origine et
 * Fin), 0 a 2, horizontal, applique au relachement, un clic sur la piste va
 * au cran. Elle prend la place du bouton du mode recit : la parole EST le
 * mode recit (decision du 02/11).
 *
 * Elle vit dans le layout, hors de tout ce que le mode recit cache : le focus
 * reste sur elle quand la couche change (K3), et le lecteur d'ecran dit la
 * nouvelle valeur du curseur qu'il a sous les doigts.
 */
export default function Truelle({ labels }: { labels: { nom: string; crans: string[]; valeurs: string[] } }) {
  const couche = useCouche();
  const lecture = useReadingMode();
  const affiche = cranAffiche(couche, lecture.active);
  // Pendant un glissement, la poignee suit la main ; la couche ne change qu'au relachement.
  const [glisse, setGlisse] = useState<number | null>(null);
  const curseur = useRef<HTMLInputElement>(null);
  const { suivreCouche } = lecture;

  useEffect(() => {
    const el = curseur.current;
    if (!el) return;
    // `change` (et non `input`) : au relachement de la souris ou du doigt, a chaque pas du clavier.
    const appliquer = () => {
      const choisie = CRANS[Number(el.value)];
      applyCouche(choisie);
      suivreCouche(choisie);
      setGlisse(null);
    };
    el.addEventListener("change", appliquer);
    return () => el.removeEventListener("change", appliquer);
  }, [suivreCouche]);

  const valeur = glisse ?? affiche;
  return (
    // Une region nommee, comme ses voisines (le son, les commandes de scene) :
    // seule, la truelle vivait hors de tout repere (23/12, #267).
    <div className={styles.truelle} data-scene-controls="" role="region" aria-label={labels.nom}>
      <input
        ref={curseur}
        className={styles.curseur}
        type="range"
        min={0}
        max={2}
        step={1}
        value={valeur}
        aria-label={labels.nom}
        aria-valuetext={labels.valeurs[valeur]}
        onChange={(e) => setGlisse(Number(e.target.value))}
      />
      <div className={styles.crans} aria-hidden="true">
        {labels.crans.map((nom, i) => (
          <span
            key={nom}
            data-actif={i === valeur ? "" : undefined}
            onClick={() => {
              applyCouche(CRANS[i]);
              suivreCouche(CRANS[i]);
              setGlisse(null);
            }}
          >
            {nom}
          </span>
        ))}
      </div>
    </div>
  );
}
