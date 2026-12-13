import type { DirectionKey } from "./direction";
import { PARTITION_CENTRE, etatBloc } from "./partition-texte";
import type { PageKey } from "./routes";

/** Ou chaque chemin se pose autour du cerf. */
export type Emplacement = "haut" | "droite" | "bas" | "gauche";

export type Chemin = { direction: DirectionKey; page: PageKey; emplacement: Emplacement };

/**
 * LA ROSE DES CHEMINS (08/12, E1, choix de Sylvain sur planche).
 *
 * La fin de l'accueil offre enfin le choix que le chapitre IV promet (« A toi
 * de choisir ») : les quatre directions autour du cerf. Orientee comme la
 * planche 1 du Codex Fejervary-Mayer, la carte que le site suit
 * (docs/da/arbres-cardinaux.md) : l'Est en haut, ou le soleil se leve, le Sud
 * a droite, l'Ouest en bas, le Nord a gauche ; au centre le feu, Tlalxicco,
 * ou se tient le cerf. Les noms seuls : le panel de visiteurs du 08/12 ne
 * lisait pas les points cardinaux, la place et la couleur portent le codex.
 *
 * L'ordre du tableau est l'ordre de lecture (clavier, lecteur d'ecran) : les
 * taches d'abord, comme le demandait Karim au panel, puis le reste.
 */
export const ROSE: readonly Chemin[] = [
  { direction: "turquoise", page: "projets", emplacement: "droite" },
  { direction: "cendre", page: "contact", emplacement: "bas" },
  { direction: "dore", page: "services", emplacement: "haut" },
  { direction: "obsidienne", page: "memoire", emplacement: "gauche" },
];

/**
 * OU MENE LE FOCUS CLAVIER (13/12, N4). La rose ne se montre qu'a la fin du
 * recit ; cachee, elle n'etait jamais atteinte a la tabulation, qui sautait
 * du « IV » de la jauge au pied de page. Elle reste donc atteignable, et un
 * lien qui recoit le focus avant qu'elle se voie mene a la fin du recit, ou
 * elle se pose : le progres 1, le bas de la page. Nul quand elle se voit
 * deja tout entiere.
 *
 * En mouvement reduit, l'arc ne bouge pas : elle attend le bas de la page
 * (`finAtteinte`), et le progres n'y dit rien.
 */
export function cibleDuFocus(progres: number, reduit: boolean, finAtteinte: boolean): number | null {
  const visible = reduit ? finAtteinte : etatBloc(progres, PARTITION_CENTRE.cloture).opacite >= 1;
  return visible ? null : 1;
}
