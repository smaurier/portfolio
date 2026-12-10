/**
 * LES PALIERS DE QUALITE (10/12, R3, choix de Sylvain : A).
 *
 * Avant : une machine jugee lente aux premieres secondes passait en mode eco
 * POUR TOUJOURS (lib/detection-perf-faible, memorise). Une baisse passagere
 * (un onglet lourd a cote, une suite de tests) suffisait : le 09/12, un
 * bureau sous charge s'est mis en eco tout seul.
 *
 * Desormais, trois crans qui vont et viennent, et rien de memorise :
 *  - 0 pleine : le profil de l'ecran ;
 *  - 1 sobre : le meme rendu, resolution plafonnee a 1 (le levier le plus
 *    fort et le moins visible : rien ne disparait, rien n'est refait) ;
 *  - 2 eco : le mode eco d'aujourd'hui.
 * On descend d'un cran apres 2 s au-dessus de 25 ms par image (40 im/s), on
 * remonte d'un cran apres 10 s a la cadence de l'ecran, un cran par 10 s au
 * plus. Entre les deux seuils, on ne bouge pas (hysteresis).
 *
 * « A la cadence » : le ticket disait « sous 14 ms », impossible a mesurer
 * par l'ecart entre deux images (16,7 ms au mieux a 60 Hz). Le seuil est
 * 1,15 fois l'intervalle d'un ecran a 60 Hz, une reference FIXE : un minimum
 * mesure vaudrait 70 ms sur une machine toujours lente, et la ferait
 * remonter a tort.
 *
 * Pur : l'ecart entre deux images et l'instant en entree, l'etat en sortie.
 */
export type Palier = 0 | 1 | 2;

export const PALIERS = {
  /** Au-dessus, une image est lente : 40 im/s. */
  lentMs: 25,
  /** En dessous, on tient la cadence : 1,15 x 16,67 ms. */
  cadenceMs: 1.15 * (1000 / 60),
  dureeDescenteMs: 2000,
  dureeMonteeMs: 10_000,
  /** Un cran par 10 s au plus. */
  entreDeuxMs: 10_000,
  /** Les premieres images (compilation des shaders, chargements) ne comptent pas. */
  ignorerMs: 1500,
  /** Au-dela, ce n'est pas une image lente : un onglet en fond, une pause. */
  trouMs: 500,
  /** Lissage exponentiel de l'ecart entre images. */
  lissage: 0.1,
} as const;

export type EtatPaliers = {
  palier: Palier;
  /** L'ecart lisse entre deux images (ms). */
  lisse: number;
  /** Depuis quand on est lent, ou a la cadence (null : pas en cours). */
  depuisLent: number | null;
  depuisCadence: number | null;
  dernierChangement: number;
  debut: number;
  maintenant: number;
};

export function etatInitial(maintenant: number): EtatPaliers {
  return { palier: 0, lisse: 1000 / 60, depuisLent: null, depuisCadence: null, dernierChangement: -Infinity, debut: maintenant, maintenant };
}

export function avancer(e: EtatPaliers, ecartMs: number, maintenant: number, r = PALIERS): EtatPaliers {
  if (maintenant - e.debut < r.ignorerMs) return { ...e, maintenant };
  // Un trou (onglet en fond, pause) : on oublie ce qui etait en cours.
  if (!(ecartMs > 0) || ecartMs > r.trouMs) return { ...e, depuisLent: null, depuisCadence: null, maintenant };
  const lisse = e.lisse + (ecartMs - e.lisse) * r.lissage;
  const lent = lisse > r.lentMs;
  const aCadence = lisse <= r.cadenceMs;
  let depuisLent = lent ? (e.depuisLent ?? maintenant) : null;
  let depuisCadence = aCadence ? (e.depuisCadence ?? maintenant) : null;
  let { palier, dernierChangement } = e;
  const libre = maintenant - dernierChangement >= r.entreDeuxMs;
  if (libre && depuisLent !== null && maintenant - depuisLent >= r.dureeDescenteMs && palier < 2) {
    palier = (palier + 1) as Palier;
    dernierChangement = maintenant;
    depuisLent = null;
  } else if (libre && depuisCadence !== null && maintenant - depuisCadence >= r.dureeMonteeMs && palier > 0) {
    palier = (palier - 1) as Palier;
    dernierChangement = maintenant;
    depuisCadence = null;
  }
  return { palier, lisse, depuisLent, depuisCadence, dernierChangement, debut: e.debut, maintenant };
}
