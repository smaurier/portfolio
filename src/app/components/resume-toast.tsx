"use client";

import { useState } from "react";
import { phraseDuRetour, type Langue } from "@/lib/depuis-quand";
import type { LastVisit } from "@/lib/instant-link";
import styles from "./scene-controls.module.css";

/**
 * LA BULLE DE REPRISE (05/09), qui dit depuis quand et ou (13/12, O3,
 * lib/depuis-quand) : « Hier, tu marchais au Nord. » puis le bouton pour y
 * retourner. Sortie de scene-controls (au plafond de son cliquet). La phrase
 * est un brouillon dans la voix de Sylvain.
 */
export default function ResumeToast({
  visite,
  langue,
  libelle,
  libelleFermer,
  onReprendre,
  onFermer,
}: {
  visite: LastVisit;
  langue: Langue;
  libelle: string;
  libelleFermer: string;
  onReprendre: () => void;
  onFermer: () => void;
}) {
  // L'heure de l'ouverture de la bulle, figee : la phrase ne bouge pas sous les yeux.
  const [maintenant] = useState(() => Date.now());
  return (
    <div className={styles.toast} role="status">
      <span className={styles.toastMessage}>{phraseDuRetour(visite, maintenant, langue)}</span>
      <button type="button" className={styles.toastAction} onClick={onReprendre}>
        {libelle}
      </button>
      <button type="button" className={styles.toastDismiss} onClick={onFermer} aria-label={libelleFermer}>
        ×
      </button>
    </div>
  );
}
