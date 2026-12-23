/**
 * LE VERROU DU DEFILEMENT (22/12, issue #252, TEL-06). Une boite modale
 * ouverte (menu mobile, boussole detaillee) fige la page derriere elle.
 *
 * Avant, chaque boite posait `overflow: hidden` sur <body> ; mais la racine
 * du defilement est <html> (il porte `overflow-x: hidden`), et le moteur
 * lisse defile par programme : la page avancait sous le doigt et sous la
 * molette. Le verrou pose donc sur <html> et arrete le moteur (la
 * documentation de Lenis, « page still scrolls behind a modal »).
 *
 * Ici seulement le compte : deux boites peuvent se chevaucher, la page ne
 * se libere qu'a la derniere fermeture, et une liberation repetee ne compte
 * qu'une fois. `poser` fait l'effet et rend sa levee.
 */
export function creerVerrou(poser: () => () => void): () => () => void {
  let ouverts = 0;
  let lever: (() => void) | null = null;
  return () => {
    ouverts += 1;
    if (ouverts === 1) lever = poser();
    let libere = false;
    return () => {
      if (libere) return;
      libere = true;
      ouverts -= 1;
      if (ouverts === 0 && lever) {
        lever();
        lever = null;
      }
    };
  };
}
