import type { DirectionKey } from "./direction";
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
