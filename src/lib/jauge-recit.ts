/**
 * LA JAUGE DU RECIT (10/12, E5, choix de Sylvain : B, « les quatre
 * chiffres »).
 *
 * Le panel l'avait dit a quatre sur quatre : rien n'indique qu'on peut
 * defiler, ni ou l'on en est, ni quand ca finit ; et sur telephone, pendant
 * la descente, il ne reste rien a toucher. Les quatre chapitres du Centre
 * deviennent les etapes : I II III IV en bas, le chapitre courant se
 * remplit, et chaque chiffre mene a son chapitre. La rose des chemins prend
 * le relais a la cloture.
 *
 * Pur : le progres de l'arc en entree, l'etat de la jauge en sortie. Les
 * fenetres sont celles de la partition (lib/partition-texte), la meme source
 * que le texte : la jauge ne peut pas mentir sur le recit.
 */
import { PARTITION_CENTRE, type Fenetre } from "./partition-texte";

export const CHAPITRES_JAUGE = ["chapitre-0", "chapitre-1", "chapitre-2", "chapitre-3"] as const;

/** Sous ce progres, le visiteur n'a pas encore defile : l'invitation se montre. */
export const SEUIL_INVITATION = 0.02;

export type EtatJauge = {
  /** Le chapitre courant (0 a 3) : le dernier dont la fenetre a commence, le I avant. */
  ici: number;
  /** Le remplissage de chaque chapitre, de 0 (pas commence) a 1 (lu). */
  remplissages: number[];
  /** Faux a la cloture, ou la rose prend le relais. */
  visible: boolean;
};

const borner01 = (x: number) => Math.min(1, Math.max(0, x));
const fenetres = (): Fenetre[] => CHAPITRES_JAUGE.map((n) => PARTITION_CENTRE[n]);

export function jaugeRecit(progres: number): EtatJauge {
  const f = fenetres();
  const remplissages = f.map(({ debut, fin }) => borner01((progres - debut) / (fin - debut)));
  let ici = 0;
  f.forEach(({ debut }, i) => {
    if (progres >= debut) ici = i;
  });
  return { ici, remplissages, visible: progres < PARTITION_CENTRE.cloture.debut };
}

/** Ou mene un chiffre : au milieu de la tenue de son chapitre, la ou son texte est tout entier revele. */
export function cibleChapitre(i: number): number {
  const { debut, fin } = fenetres()[i];
  return debut + (fin - debut) * 0.5;
}

/** L'invitation a descendre : tant qu'on n'a pas defile, puis plus jamais. */
export function invitationApres(montree: boolean, progres: number): boolean {
  return montree && progres < SEUIL_INVITATION;
}
