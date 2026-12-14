/**
 * LA FRAPPE ATTEND QUE LE TEXTE SOIT PASSE (14/12/2026, N10).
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
 * lorsque le lecteur a TOUT le texte de la page derriere lui, la colonne et
 * le chant. Sur une page echo, c'est la fin : la colonne, un ecran de
 * silence, le chant (DA-5), puis la cloture qui ouvre la direction suivante.
 * Un premier essai faisait partir la frappe des que la colonne quittait
 * l'ecran : pour qui continuait de defiler, le chant entrait par le bas a
 * l'instant de l'impact (bande du 14/12), deux choses a la fois. La frappe
 * couronne donc la page, juste avant le seuil vers l'Ouest : la regle 2 de
 * la partition, « le climax est dans un silence » (lib/partition-texte), et
 * l'arc qui n'atteint 1 qu'en bas de page (lib/reveal-arc). Le retrait de la
 * colonne (`html[data-strike]`, 14/09) ne sert plus qu'a qui remonterait
 * dans le texte pendant la frappe.
 *
 * Pur : les rectangles viennent du composant (page-text-silence.ts).
 */

/** Une bande verticale de l'ecran, en px depuis le haut de la fenetre. */
export type Band = { readonly top: number; readonly bottom: number };

/** Le midi : au-dela de cet embrasement du ciel, la frappe est armee (sud-sky, depuis le 05/09). */
export const NOON_THRESHOLD = 0.7;

/**
 * Le lecteur a-t-il tout le texte derriere lui ? Chaque bloc est passe sous
 * le bandeau (le haut de l'ecran utile). Une page sans texte : oui.
 */
export function hasReaderPassedText(texts: readonly Band[], viewport: Band): boolean {
  return texts.every((text) => text.bottom <= viewport.top);
}

export type StrikeGate = {
  /** Une seule frappe par visite au Sud : desarmee des qu'elle part. */
  armed: boolean;
  reducedMotion: boolean;
  /** L'embrasement du ciel, 0..1 (getRevealFloor). */
  ignite: number;
  /** Le texte est-il passe ? Une fonction pour ne mesurer la page que si le reste est pret. */
  textPassed: boolean | (() => boolean);
};

export function shouldStrike(gate: StrikeGate): boolean {
  if (!gate.armed || gate.reducedMotion || gate.ignite <= NOON_THRESHOLD) return false;
  return typeof gate.textPassed === "function" ? gate.textPassed() : gate.textPassed;
}
