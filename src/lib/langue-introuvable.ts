/**
 * LES LANGUES DE LA PAGE INTROUVABLE (09/12, V2). La langue que l'adresse
 * annonce par son premier segment (`/fr/…`), et elle seule ; les trois si
 * l'adresse ne se lit pas (`/wp-admin/…`, `/`) : c'etait l'intention du
 * 13/09, une 404 est une route qu'on n'a pas su lire.
 */
export function languesAMontrer<L extends string>(pathname: string | null, langues: readonly L[]): L[] {
  const premier = (pathname ?? "").split("/")[1] ?? "";
  const lue = langues.find((l) => l === premier);
  return lue ? [lue] : [...langues];
}
