export type Bloc = { paragraphe: string } | { liste: string[] };

/**
 * LE TEXTE D'UNE SECTION, EN BLOCS (28/12). Les pages légales rendaient
 * chaque texte dans un seul `<p>` : les lignes vides des dictionnaires
 * disparaissaient au rendu, et la déclaration d'accessibilité se lisait
 * d'un bloc. Une ligne vide sépare deux paragraphes ; des lignes qui
 * commencent par « - » font une liste, que le lecteur d'écran annonce
 * comme telle.
 */
export function blocsDeTexte(texte: string): Bloc[] {
  const blocs: Bloc[] = [];
  for (const morceau of texte.split(/\n\s*\n/)) {
    let courant: Bloc | null = null;
    for (const ligne of morceau.split("\n").map((l) => l.trim()).filter(Boolean)) {
      const item = ligne.startsWith("- ");
      if (item && courant && "liste" in courant) courant.liste.push(ligne.slice(2).trim());
      else if (!item && courant && "paragraphe" in courant) courant.paragraphe += ` ${ligne}`;
      else blocs.push((courant = item ? { liste: [ligne.slice(2).trim()] } : { paragraphe: ligne }));
    }
  }
  return blocs;
}
