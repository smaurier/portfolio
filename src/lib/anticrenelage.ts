/**
 * L'ANTICRENELAGE DE LA CHAINE DU BUREAU, SELON LA DENSITE (R2 du backlog).
 *
 * Regle d'origine (16/09) : quatre echantillons MSAA quand l'ecran ne
 * sur-echantillonne pas, aucun a partir de la densite 2. Mesure du 08/12
 * (Projets, bureau, interception du contexte WebGL) : a densite 1,5 (un
 * portable a 150 %), le site prenait 430 Mo, plus qu'a densite 2 (235 Mo),
 * dont 308 Mo pour les seuls tampons multi-echantillonnes.
 *
 * DECIDE PAR SYLVAIN LE 08/12, sur planche (le brasero cerne par le lavis,
 * agrandi sans lissage, MSAA 4 contre SMAA contre rien) : SMAA sous la
 * densite 2, rien a partir de 2. Memoire mesuree sur Projets : densite 1,
 * 214 -> 110 Mo ; densite 1,5, 430 -> 197 Mo. A 1,5, le SMAA se distingue a
 * peine du MSAA ; sans rien, les contours et le trait du lavis marchent en
 * escalier. Ce qu'on concede : un peu de douceur, et l'herbe fine qui ondule
 * scintille un peu plus a densite 1.
 *
 * Le plafond de densite a 1,75 (la piste d'origine de R2) est ECARTE : sous
 * 2, la regle d'alors rallumait le MSAA (570 Mo mesures), et meme en SMAA un
 * ecran de densite 2 plafonne a 1,75 couterait plus (environ 270 Mo,
 * extrapole) que rendu a 2 sans rien (235 Mo).
 *
 * `force` sert la sonde (`?aa=` dans un build de sonde) pour comparer les
 * modes sur le meme ecran.
 */
export type ModeAnticrenelage = "msaa" | "smaa" | "aucun";
export type Anticrenelage = { echantillons: number; smaa: boolean };

const MODES: Record<ModeAnticrenelage, Anticrenelage> = {
  msaa: { echantillons: 4, smaa: false },
  smaa: { echantillons: 0, smaa: true },
  aucun: { echantillons: 0, smaa: false },
};

export function lireModeAnticrenelage(valeur: string | null): ModeAnticrenelage | null {
  return valeur === "msaa" || valeur === "smaa" || valeur === "aucun" ? valeur : null;
}

export function anticrenelage(densite: number, force: ModeAnticrenelage | null = null): Anticrenelage {
  if (force) return { ...MODES[force] };
  return { ...MODES[densite >= 2 ? "aucun" : "smaa"] };
}
