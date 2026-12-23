/**
 * UN MONDE RENTRE SOUS LA TERRE (18/09).
 *
 * Arbitrage de Sylvain : le monde qui part s'enfonce, celui qui arrive en
 * sort. L'etat de l'art et les sources sont dans `docs/da/depart-vertical.md`
 * -- le geste est atteste et c'est celui du soleil lui-meme : Tlaltecuhtli
 * « avale le soleil entre ses machoires au crepuscule et le rend a l'aube »
 * (Sahagun, Codex de Florence VI). Notre arc EST le voyage du soleil, donc
 * un monde qui descend quand on le quitte ne fait pas un geste de plus, il
 * fait celui-la.
 *
 * CE N'EST PLUS UNE CORRECTION DE DEFAUT. Les sauts de luminance du passage
 * sont traites depuis le 17/09 (le givre qui rattrapait le temps perdu, les
 * booleens de route). Ici on veut VOIR un monde partir, au lieu de cesser de
 * le voir -- la difference que `dispersion-etat-de-l-art.md` nomme en
 * section 0 : « une pierre qui rapetisse jusqu'a zero ne part pas, elle est
 * supprimee ».
 *
 * POURQUOI LE VERTICAL. Le sol fait le masque : ni brume a regler direction
 * par direction, ni transparence, ni tri de transparents, ni shader. C'est
 * la famille F, la seule dont le tableau des couts dise « rien ».
 */

export const DEPART = {
  /**
   * De combien un monde absent est enfonce, en unites monde. Assez pour que
   * le plus haut du decor cardinal passe sous le sol, pas plus : un monde
   * qui plonge trop loin met trop longtemps a revenir, et l'arrivee doit
   * rester immediate. A regler a l'oeil, c'est le genre de valeur qu'aucune
   * mesure ne donne.
   */
  profondeur: 14,
  /** Le temps d'un monde qui part pour rentrer sous la terre. */
  rentreeMs: 900,
  /** Combien de temps `MountForDirection` le garde monte apres le depart. */
  demontageMs: 2500,
};

/**
 * LE MONDE SORT DE TERRE D'UN SEUL GESTE (21/12, temps 2).
 *
 * Sylvain : « tous les elements sur chaque scene n'arrivent pas au meme
 * moment ». Le temps 1 a rendu juste l'instant « pret ». Restaient l'ordre
 * et la cadence, mesures sur la planche `Downloads/nahual-temps2-2112` :
 *
 *  - LE MONDE SORTAIT PAR SA HAUTEUR. Tout monde etait enfonce de 14 unites
 *    et remontait d'un bloc : le haut (les bois du cerf) depassait du sol
 *    tout de suite, le plat (le disque de glace, le lisere d'aube pose a 2°
 *    au-dessus de l'horizon) ne passait au-dessus du sol qu'a 97 % de la
 *    remontee. La lueur du ciel n'avait pas d'horloge a elle : c'etait la
 *    fin de course du meme geste, l'inverse du « plus proche du foyer
 *    d'abord ».
 *  - TOUT COMPTAIT EN IMAGES. 6 % de l'ecart par image : 75 images pour
 *    finir, 1,2 s a 60 images par seconde, 7,5 s a 10. Au telephone bride,
 *    c'est cette queue qui faisait les « +7 s, +9 s ».
 *  - LE MONDE QUI PART NE RENTRAIT PAS. Sa cible restait a 1 pendant les
 *    2,5 s ou il reste monte, puis il etait demonte d'un coup : la moitie
 *    « depart » du geste du 18/09 n'etait pas branchee.
 *
 * D'ou une seule horloge, en millisecondes depuis l'instant ou la
 * destination est prete, et des RANGS : le plus proche du foyer d'abord,
 * puis le lointain, puis le ciel. Chaque rang part avant que le precedent
 * ait fini : c'est UN mouvement (la regle de `arc-fondu`, 17/09 : un etage
 * qui se poserait apres les autres ferait un second mouvement), compose.
 */
export type Rang = "foyer" | "lointain" | "ciel";

export const RANGS: Record<Rang, { debutMs: number; finMs: number }> = {
  foyer: { debutMs: 0, finMs: 700 },
  lointain: { debutMs: 250, finMs: 950 },
  ciel: { debutMs: 500, finMs: 1200 },
};

function borner01(u: number): number {
  return Math.min(1, Math.max(0, u));
}

/**
 * La presence d'un monde qui sort de terre, `ms` apres l'instant ou sa
 * destination est prete. Il repart d'ou il en etait (`depuis`) : un monde
 * qui revient en pleine descente ne saute pas. Lineaire dans sa fenetre :
 * c'est `enfoncementMonde` qui adoucit les deux bouts.
 */
export function presenceSortie(depuis: number, ms: number, rang: Rang): number {
  const { debutMs, finMs } = RANGS[rang];
  const u = borner01((ms - debutMs) / (finMs - debutMs));
  return depuis + (1 - depuis) * u;
}

/** La presence d'un monde qui rentre sous la terre, `ms` apres son depart. */
export function presenceRentree(depuis: number, ms: number, d = DEPART): number {
  return depuis * (1 - borner01(ms / d.rentreeMs));
}

/** Adoucit les deux bouts : un monde ne demarre pas a pleine vitesse, et il
 *  ne se pose pas en heurtant. */
function adoucir(t: number): number {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
}

/**
 * De combien le monde est encore sous la terre, en unites monde, a ecrire
 * dans la position du groupe racine de la direction.
 */
export function enfoncementMonde(presence: number, d = DEPART): number {
  return (1 - adoucir(presence)) * d.profondeur;
}

/**
 * Un monde entierement sous la terre n'est pas dessine du tout : c'est ce
 * qui garde le gain du gel du decor dormant (17/09) au lieu de payer un
 * sous-arbre cache sous le sol.
 */
export function mondeSeDessine(presence: number): boolean {
  return presence > 0.001;
}
