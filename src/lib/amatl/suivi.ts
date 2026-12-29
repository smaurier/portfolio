/**
 * LA PLANCHE SUIT LE DEFILEMENT COMME UN REGARD (28/12 au soir, Sylvain sur
 * la prod : « je trouve que les enchainements sont trop rapides sur la
 * surface vectorielle »).
 *
 * La planche obeissait au defilement sans delai. Au bureau, toute l'histoire
 * de l'accueil tient en 19 crans de molette, et au IV la vue fait le tour de
 * la croisee par des cles espacees d'un cran chacune : un cran, un saut d'un
 * tiers a une moitie du cadre. La scene 3D, sur le meme defilement, ne
 * claque pas : sa camera glisse sur une orbite douce.
 *
 * Desormais la planche suit le progres de la page avec de l'inertie : un
 * lissage exponentiel de constante de temps `SUIVI_TAU`, regle sur le temps
 * reel entre deux images. Un cran se fait en une seconde et demie, sans
 * jamais depasser sa cible. Le contre, accepte : le dessin trotte une
 * demi-seconde derriere le texte.
 */
export const SUIVI_TAU = 0.5;

/** Une image ne compte jamais plus que ceci : au retour d'un onglet en
 *  arriere-plan, la planche reprend sa course au lieu de sauter au but. */
const DT_MAX = 0.1;

/** Sous cet ecart, la planche est arrivee : elle se pose sur la cible. */
const ARRIVEE = 1e-4;

/** Un pas de suivi : de `courant` vers `cible`, apres `dt` secondes. */
export function suivreProgres(courant: number, cible: number, dt: number, tau: number = SUIVI_TAU): number {
  if (!(dt > 0)) return courant;
  if (tau <= 0) return cible;
  const suivant = courant + (cible - courant) * (1 - Math.exp(-dt / tau));
  return Math.abs(cible - suivant) < ARRIVEE ? cible : suivant;
}

/**
 * L'etat d'une planche posee : la premiere lecture la met ou en est la page
 * (elle arrive deja a sa place), les suivantes la font suivre. `maintenant`
 * en millisecondes (performance.now()).
 */
export function creerSuivi(tau: number = SUIVI_TAU): (cible: number, maintenant: number) => number {
  let valeur: number | null = null;
  let avant = 0;
  return (cible, maintenant) => {
    if (valeur === null) {
      valeur = cible;
      avant = maintenant;
      return valeur;
    }
    const dt = Math.min(DT_MAX, Math.max(0, (maintenant - avant) / 1000));
    avant = maintenant;
    valeur = suivreProgres(valeur, cible, dt, tau);
    return valeur;
  };
}
