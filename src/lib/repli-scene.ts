/**
 * LE REPLI DE LA SCENE (09/12, R4). Quand la scene 3D tombe (contexte WebGL
 * perdu, erreur au montage), la page passe au mode recit : la parole
 * aujourd'hui, l'amatl demain. Le contenu reste, rien ne casse.
 *
 * ⛔ LE REPLI NE S'ECRIT JAMAIS. Seul un choix du visiteur se memorise : une
 * carte graphique qui hoquete une fois ne doit pas l'enfermer dans le recit a
 * chaque visite. Au chargement suivant, la scene retente sa chance.
 *
 * Pur : l'etat du mode recit et ce qu'il faut en memoriser. Le fournisseur
 * (reading-mode-context.tsx) l'applique.
 */
export type EtatLecture = { choisi: boolean; repli: boolean };

export const LECTURE_INITIALE: EtatLecture = { choisi: false, repli: false };

/** Le mode recit est-il a l'ecran ? */
export function lectureActive(e: EtatLecture): boolean {
  return e.choisi || e.repli;
}

/** Le visiteur bascule : il eteint tout ce qui est allume, ou allume son choix. */
export function basculer(e: EtatLecture): EtatLecture {
  return lectureActive(e) ? { choisi: false, repli: false } : { choisi: true, repli: false };
}

/** La scene est tombee : le recit prend le relais, sans toucher au choix. */
export function replier(e: EtatLecture): EtatLecture {
  return { ...e, repli: true };
}

/**
 * Le mode recit selon le cran de la truelle (K2) : la parole le choisit ;
 * l'amatl le quitte, meme replie (il ne demande rien a la machine) ; la
 * scene quitte le choix, mais pas un repli (une scene tombee ne se rallume
 * pas d'un cran).
 */
export function lectureSelonCouche(e: EtatLecture, couche: "scene" | "amatl" | "parole"): EtatLecture {
  if (couche === "parole") return { choisi: true, repli: false };
  if (couche === "amatl") return { choisi: false, repli: false };
  return { choisi: false, repli: e.repli };
}

/** Ce qui s'ecrit dans le stockage : le choix, jamais le repli. */
export function aMemoriser(e: EtatLecture): "1" | "0" {
  return e.choisi ? "1" : "0";
}

/**
 * LE DOUBLON DE FIBER (30/12/2026, #255, ROB-06). react-three-fiber 9 cree sa
 * racine React avec `reportError` pour les erreurs RATTRAPEES (son propre
 * commentaire : « emulating an uncaught JavaScript error »). Un modele qui ne
 * vient pas est rattrape par sa frontiere, relance vers le filet de la scene
 * (le Canvas : `if (error) throw error`), qui passe la main au recit ; le
 * navigateur le recevait pourtant aussi comme une erreur non rattrapee. Le
 * filet reconnait ce doublon et le dit traite. Seules les erreurs du
 * chargeur de fiber (« Could not load <url>: ... ») : elles naissent au
 * rendu, dans la scene, donc toujours sous le filet.
 */
export function estUnEchecDeChargement(erreur: unknown): boolean {
  return erreur instanceof Error && /^Could not load \S+: /.test(erreur.message);
}
