"use client";

import { useState, type ReactNode } from "react";
import { CRANS, cranAffiche, type Couche } from "@/lib/couche";
import { useReadingMode } from "@/lib/reading-mode-context";
import { applyCouche, useCouche } from "./couche-store";
import styles from "./truelle.module.css";

/**
 * LA TRUELLE (K2, 12/12/2026) : le controle des trois couches du site, la
 * scene, l'amatl (la planche dessinee), la parole (le texte seul, le mode
 * recit). Design : docs/superpowers/specs/2026-11-02-trois-couches-design.md.
 * Elle a pris la place du bouton du mode recit : la parole EST le mode recit
 * (decision du 02/11).
 *
 * SA FORME DU 28/12, choisie par Sylvain sur trois maquettes (« Je prefere
 * horizontal mais la presentation ne me plait pas du tout. Tout est colle »)
 * : trois glyphes ronds et le nom du cran choisi, sur la ligne des commandes
 * du bas (au bureau a gauche de la boussole, au telephone a droite du son).
 * Le curseur natif du 07/12 devient trois boutons radio natifs : les fleches
 * passent d'un cran a l'autre et appliquent la couche, le lecteur d'ecran dit
 * « 1 sur 3 », et le nom accessible de chaque cran contient le mot visible
 * (WCAG 2.5.3). Survoler un glyphe montre son nom a la place de celui du cran
 * choisi : c'est ce qui dit ce que les deux autres ronds veulent dire.
 *
 * Elle vit dans le layout, hors de tout ce que le mode recit cache : le focus
 * reste sur elle quand la couche change (K3).
 */

/** Trois glyphes dessines pour le site, aucun n'est copie d'un codex : le
 *  monde (une colline et son soleil), la planche (un codex plie en
 *  paravent), la parole (la volute). */
const GLYPHES: Record<Couche, ReactNode> = {
  scene: (
    <>
      <path d="M2.5 16.5h15" />
      <path d="M4.2 16.5c1.5-4.4 3.5-7.6 5.8-7.6s4.3 3.2 5.8 7.6" />
      <circle cx="14.6" cy="5.2" r="1.7" />
    </>
  ),
  amatl: (
    <>
      <path d="M2.5 5.6l5-2.1 5 2.1 5-2.1v10.9l-5 2.1-5-2.1-5 2.1z" />
      <path d="M7.5 3.5v10.9M12.5 5.6v10.9" />
    </>
  ),
  parole: <path d="M6.2 16.6c-2.7-2.1-3.4-6-1.3-8.8 2-2.7 6.1-3.2 8.6-1.1 2.3 1.9 2.4 5.3.3 7-1.6 1.3-4 .9-4.7-.8-.5-1.3.4-2.7 1.7-2.6" />,
};

export default function Truelle({ labels }: { labels: { nom: string; crans: string[]; valeurs: string[] } }) {
  const couche = useCouche();
  const lecture = useReadingMode();
  const affiche = cranAffiche(couche, lecture.active);
  const [survol, setSurvol] = useState<number | null>(null);
  const { suivreCouche } = lecture;

  return (
    // Une region nommee, comme ses voisines (le son, les commandes de scene) :
    // seule, la truelle vivait hors de tout repere (23/12, #267).
    <div className={styles.truelle} data-scene-controls="" role="region" aria-label={labels.nom}>
      <div className={styles.glyphes} role="radiogroup" aria-label={labels.nom} onPointerLeave={() => setSurvol(null)}>
        {CRANS.map((c, i) => (
          <label key={c} className={styles.cran} data-actif={i === affiche ? "" : undefined} onPointerEnter={() => setSurvol(i)}>
            <input
              className={styles.radio}
              type="radio"
              name="nahual-couche"
              checked={i === affiche}
              aria-label={labels.valeurs[i]}
              onChange={() => {
                applyCouche(c);
                suivreCouche(c);
              }}
            />
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {GLYPHES[c]}
            </svg>
          </label>
        ))}
      </div>
      {/* Les trois noms empiles au meme endroit, un seul visible : la
          pilule prend la largeur du plus long et ne bouge plus, ni au survol
          ni au choix (29/12, Sylvain : « c'est genant de le voir changer de
          grandeur »). */}
      <span className={styles.nom} aria-hidden="true">
        {labels.crans.map((mot, i) => {
          const vu = i === (survol ?? affiche);
          return (
            <span key={mot} className={styles.mot} data-truelle-nom={vu ? "" : undefined} data-vu={vu ? "" : undefined}>
              {mot}
            </span>
          );
        })}
      </span>
    </div>
  );
}
