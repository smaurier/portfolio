/**
 * UNE SEULE VERITE « PRET » (21/12).
 *
 * Sylvain : « tous les elements sur chaque scene n'arrivent pas au meme
 * moment ». Mesure du 21/12 (planche `Downloads/nahual-arrivee-2112`,
 * oracle `premiere-image-complete.spec`) : au telephone, processeur bride,
 * le voile s'ouvrait sur 68 objets encore retenus par la chauffe, quatre
 * secondes de noir, puis le monde revenait objet par objet, dans l'ordre ou
 * leurs programmes liaient.
 *
 * Deux causes, et ce module tient les deux decisions pures qui les ferment :
 *
 *  - LE VOILE CROYAIT UN VERROU. Il attendait un drapeau « chaud » pose par
 *    la fin de N'IMPORTE QUELLE chauffe, ou par un secours de 4 s compte
 *    depuis la fin du chargement. Or la chauffe compte en IMAGES (douze
 *    images d'attente, un programme par image) : a trois images par seconde,
 *    le secours gagnait toujours. Le voile lit maintenant l'etat VIVANT de
 *    la chauffe (aucun attendu froid), et son secours ne part plus d'une
 *    horloge : il part d'une chauffe qui ne bat plus, ou d'un plafond large.
 *  - LA RESTITUTION SE FAISAIT OBJET PAR OBJET. Un objet pret attend
 *    maintenant que plus aucun attendu ne compile : le groupe revient a sa
 *    couche dans la meme image.
 *
 * « Attendu » : ce qui sera vu. La direction SUIVANTE, montee invisible pour
 * etre chauffee pendant qu'on lit (direction-intent), ne retient ni le voile
 * ni le monde : son sous-arbre porte le drapeau `PLUS_TARD`.
 *
 * Pur, avec l'horloge en entree (harnais, ligne 2).
 */

/** Le drapeau que MountForDirection pose sur un monde qui n'est pas la
 *  destination (monte pour plus tard, ou qui s'en va). */
export const PLUS_TARD = "nahualPlusTard";

/** Un noeud de la scene vu par la chauffe : son parent et ses donnees. */
export type Noeud = { parent: Noeud | null; userData?: Record<string, unknown> };

/** Dans la scene, et sous aucun sous-arbre monte pour plus tard. */
export function estAttendu(objet: Noeud, racine: Noeud): boolean {
  for (let n: Noeud | null = objet; n; n = n.parent) {
    if (n.userData?.[PLUS_TARD] === true) return false;
    if (n === racine) return true;
  }
  return false;
}

export function compterAttendus(objets: Iterable<Noeud>, racine: Noeud): number {
  let n = 0;
  for (const o of objets) if (estAttendu(o, racine)) n += 1;
  return n;
}

/** Les prets reviennent ensemble, quand plus aucun attendu ne compile. */
export function restituerLeGroupe(etat: { prets: number; attendusEnCours: number }): boolean {
  return etat.prets > 0 && etat.attendusEnCours === 0;
}

export type VeilleChauffe = {
  /** La premiere fois que les ressources ont ete vues pretes (null : jamais). */
  readonly depuis: number | null;
  /** Le dernier battement vu, et quand il a change (null : jamais lu). */
  readonly battements: number;
  readonly battuA: number | null;
  /** Le secours est ouvert : le voile n'attend plus la chauffe. */
  readonly ouverte: boolean;
};

export function veilleChauffeInitiale(): VeilleChauffe {
  return { depuis: null, battements: -1, battuA: null, ouverte: false };
}

/**
 * Le secours de la chauffe. Il ne s'ouvre que sur une PANNE, et jamais
 * avant que les ressources soient la (leur blocage a sa propre veille,
 * lib/blocage-chargement) : une chauffe qui ne bat plus (la boucle d'image
 * ne tourne plus, contexte perdu) depuis `immobileMs`, ou qui bat sans
 * jamais conclure (un materiau qui se recompile sans fin) au-dela de
 * `plafondMs` apres les premieres ressources. Une chauffe lente qui avance
 * n'est pas une panne : mesure du 21/12, processeur divise par six, la page
 * tournait a une image par seconde pendant le decodage, puis douze.
 *
 * Le plafond ne repart pas a zero quand un chargement reprend : la veille
 * est lue toutes les demi-secondes, et un creux plus court lui echappait
 * (mesure du 21/12, le plafond compte depuis un creux qu'elle n'avait pas vu).
 */
export function avancerVeilleChauffe(
  etat: VeilleChauffe,
  lu: { ressourcesPretes: boolean; battements: number },
  maintenant: number,
  seuils: { immobileMs: number; plafondMs: number },
): VeilleChauffe {
  if (etat.ouverte) return etat;
  const battuA = etat.battuA === null || lu.battements !== etat.battements ? maintenant : etat.battuA;
  const depuis = etat.depuis ?? (lu.ressourcesPretes ? maintenant : null);
  const ouverte =
    lu.ressourcesPretes && depuis !== null && (maintenant - battuA >= seuils.immobileMs || maintenant - depuis >= seuils.plafondMs);
  return { depuis, battements: lu.battements, battuA, ouverte };
}
