/**
 * LA FRAPPE ATTEND LE SILENCE (14/12/2026, N10).
 *
 * Sylvain, le 14/12 : « il va falloir travailler le moment de la frappe,
 * c'est pas net ». La bande d'images du jour (planche
 * `Downloads/nahual-frappe-1412/n10-bande.html`, huit situations, une image
 * toutes les 150 ms) montrait trois defauts, et il les a pointes tous les
 * trois :
 *  - le geste : le serpent part 2,5 s avant l'impact, toute sa plongee se
 *    jouait derriere la colonne ; on voyait le texte s'effacer, puis un
 *    serpent deja au sol ;
 *  - le retrait : la colonne partait 0,6 s avant l'impact et revenait 3 a
 *    4 s apres, deux secondes apres que le serpent avait quitte l'ecran ;
 *  - la lecture coupee : la frappe partait au seuil du midi, en pleine
 *    phrase, et par le lien « Radar » du sommaire juste apres la glissade.
 *
 * La regle : le ciel arme toujours la frappe au midi, mais elle ne part que
 * lorsque le texte s'est tu, c'est-a-dire quand la colonne n'occupe plus
 * rien de l'ecran utile. Sur Projets, c'est le silence de la fin de page
 * (trois ecrans de scene sous la derniere etude) : la regle 2 de la
 * partition, « le climax est dans un silence » (lib/partition-texte), et
 * l'arc qui n'atteint 1 qu'en bas de page, la derniere image etant le
 * climax (lib/reveal-arc). Il n'y a alors plus rien a ecarter : le retrait
 * de la colonne (`html[data-strike]`, 14/09) reste pour qui remonterait
 * dans le texte pendant la frappe.
 *
 * Pur : les rectangles viennent du composant (sud-sky.tsx).
 */

/** Une bande verticale de l'ecran, en px depuis le haut de la fenetre. */
export type Band = { readonly top: number; readonly bottom: number };

/** Le midi : au-dela de cet embrasement du ciel, la frappe est armee (sud-sky, depuis le 05/09). */
export const NOON_THRESHOLD = 0.7;

/**
 * Le texte se tait quand la colonne n'occupe plus rien de l'ecran utile
 * (sous le bandeau, au-dessus du bas). Une page sans colonne se tait.
 */
export function isTextSilent(column: Band | null, viewport: Band): boolean {
  if (!column) return true;
  return column.bottom <= viewport.top || column.top >= viewport.bottom;
}

export type StrikeGate = {
  /** Une seule frappe par visite au Sud : desarmee des qu'elle part. */
  armed: boolean;
  reducedMotion: boolean;
  /** L'embrasement du ciel, 0..1 (getRevealFloor). */
  ignite: number;
  /** Le texte s'est-il tu ? Une fonction pour ne mesurer la page que si le reste est pret. */
  textSilent: boolean | (() => boolean);
};

export function shouldStrike(gate: StrikeGate): boolean {
  if (!gate.armed || gate.reducedMotion || gate.ignite <= NOON_THRESHOLD) return false;
  return typeof gate.textSilent === "function" ? gate.textSilent() : gate.textSilent;
}
