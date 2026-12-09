/**
 * LES ETINCELLES DU FOYER (09/12, E1, choix de Sylvain sur la planche : B).
 *
 * Les marques des quatre chemins ne sont pas des soleils : autour du Centre
 * de la Pierre du Soleil, les quatre soleils sont les mondes morts
 * (docs/da/centre-sources.md). Ce sont des etincelles du feu du Centre :
 * « de la, il envoie l'energie aux quatre quartiers » (Xiuhtecuhtli). Le
 * point quitte la boussole en braise, s'allume en passant sur le cerf, qui
 * tient le Centre, et se pose en etincelle a quatre grands rayons, les
 * quatre directions. Elle vacille trois fois, puis se repose ; le survol ou
 * le focus clavier la ranime, signe que c'est touchable.
 */

/** L'instant du vol (0..1) ou le point passe au plus pres du cerf : il s'y
 *  allume. Le chemin est symetrique (lib/depliage), son sommet est a mi-vol. */
export const ALLUMAGE = 0.5;

/** Le point en vol est-il deja une etincelle ? Au repli, il s'eteint au meme
 *  endroit : on rembobine. */
export function allumee(vol: number): boolean {
  return vol >= ALLUMAGE;
}

/** Au-dela, un mouvement qui dure se doit d'etre arretable (RGAA 13.8,
 *  WCAG 2.2.2) : l'etincelle se repose avant. */
export const REPOS_MAX_MS = 5000;

const HALO_AU_REPOS = 0.55;

/**
 * Le vacillement, en images-cles de la Web Animations API, pour les rayons
 * et le halo. Chaque segment ralentit a ses bouts, comme une flamme qui
 * hesite. Le premier et le dernier temps sont le repos : rien ne saute.
 */
export const VACILLE = {
  duree: 1500,
  iterations: 3,
  haloAuRepos: HALO_AU_REPOS,
  rayons: [
    { offset: 0, transform: "scale(1, 1) rotate(0deg)", easing: "ease-in-out" },
    { offset: 0.18, transform: "scale(1.12, 0.92) rotate(3deg)", easing: "ease-in-out" },
    { offset: 0.37, transform: "scale(0.9, 1.1) rotate(-2deg)", easing: "ease-in-out" },
    { offset: 0.58, transform: "scale(1.15, 1.15) rotate(1deg)", easing: "ease-in-out" },
    { offset: 0.79, transform: "scale(0.95, 1.04) rotate(-3deg)", easing: "ease-in-out" },
    { offset: 1, transform: "scale(1, 1) rotate(0deg)", easing: "ease-in-out" },
  ],
  halo: [
    { offset: 0, opacity: HALO_AU_REPOS, easing: "ease-in-out" },
    { offset: 0.3, opacity: 0.85, easing: "ease-in-out" },
    { offset: 0.62, opacity: 0.45, easing: "ease-in-out" },
    { offset: 1, opacity: HALO_AU_REPOS, easing: "ease-in-out" },
  ],
} as const;

/** Ni en mouvement reduit, ni quand le visiteur a mis le mouvement en pause. */
export function peutVaciller(etat: { reduit: boolean; enPause: boolean }): boolean {
  return !etat.reduit && !etat.enPause;
}
