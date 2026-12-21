/**
 * LA PAROLE QU'ON APPELLE (17/12). Au telephone, en scene, le detail d'une
 * etude de Projets monte dans une feuille modale au bas de l'ecran. Le fond
 * d'un <dialog> modal et sa marge interieure envoient tous deux leur toucher
 * au <dialog> lui-meme : seul un point hors de son rectangle est la scene.
 */
export function horsDeLaFeuille(
  feuille: { top: number; right: number; bottom: number; left: number },
  x: number,
  y: number,
): boolean {
  return x < feuille.left || x > feuille.right || y < feuille.top || y > feuille.bottom;
}
