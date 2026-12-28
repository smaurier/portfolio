/**
 * LE MIROIR FUMANT : les deux faces du monde (13/09, dernier chantier).
 *
 * Le site est ne dans la nuit (le voile, le foyer, l'obsidienne). L'autre
 * face n'est pas un « mode jour » d'interface : c'est le reflet, le monde
 * vu dans le tezcatl, le miroir de Tezcatlipoca que le Codex decrit deja au
 * Nord (« il ne reflete pas, il revele ou il ment »). Le Tezcatlipoca noir
 * et Quetzalcoatl sont freres et adversaires dans l'Historia de los
 * mexicanos por sus pinturas, qui ne colore pourtant que le rouge et le
 * noir et ne leur donne aucune direction (docs/da/miroir-fumant.md). Rien
 * de sacre n'est copie : un disque d'obsidienne, de la fumee.
 *
 * Ce module est la partie PURE : le nom des deux faces et la memoire du
 * choix, testes. La partie qui touche au document vit dans
 * components/theme-store.ts ; le passage d'une face a l'autre dans
 * components/miroir-fumant.tsx et globals.css (« LE PASSAGE DU MIROIR »).
 * La fumee, son tempo et le trace du codex sont partis le 28/12 avec le
 * canvas qui les dessinait.
 *
 * Etat de l'art retenu (2026) : la preference se persiste, se pose AVANT
 * le premier paint (script inline, pas d'eclair), `color-scheme` et
 * `theme-color` suivent, le mouvement reduit coupe la ceremonie.
 *
 * RENVERSEMENT DU 16/09, par Sylvain. Le choix du 13/09 etait « la nuit
 * reste la face par defaut, quelle que soit la preference systeme ». Il
 * tombe : « notre interface ne doit pas avoir de design par defaut, son
 * design s'adapte aux preferences utilisateur [...] l'amate comme
 * l'obsidienne sont deux designs importants et si l'un est vu par defaut
 * dans le code, il faut changer ca ».
 *
 * L'amate et l'obsidienne sont donc deux faces EGALES. Aucune n'est le
 * defaut de l'autre : le visiteur decide, et s'il n'a rien decide, son
 * systeme decide pour lui. Et ca suffit a couvrir le cas ou personne n'a
 * rien exprime, parce que `prefers-color-scheme: light` matche aussi
 * l'absence de preference (Media Queries niveau 5) : le blanc sort tout
 * seul, sans qu'on ait a l'ecrire nulle part.
 *
 * TRANCHE LE 07/12/2026 (F5 du backlog), par Sylvain : « On garde la
 * convention du web ». La question ouverte le 16/09 etait de choisir la face
 * de l'absence de preference pour une raison mythologique. Elle n'a pas de
 * prise : `light` repond aussi bien au visiteur qui n'a rien choisi qu'a
 * celui qui a choisi le clair, le site ne peut pas les distinguer. Toute
 * face mythologique du silence passerait donc outre un choix explicite, et
 * remettrait le « design par defaut » refuse le 16/09. Le travail qui reste
 * n'est pas ici : c'est de porter l'amate au niveau de la nuit (F4).
 */
export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "nahual-theme";
/** Evenement fenetre a chaque changement de face : `detail.theme`. */
export const THEME_EVENT = "nahual:theme";
/** Evenement fenetre au depart du passage : `detail.to`. Le son y
 *  repond (un souffle). */
export const MIROIR_EVENT = "nahual:miroir";

export const THEME_COLOR: Record<Theme, string> = { dark: "#0a0710", light: "#f3ece0" };

export function parseStoredTheme(raw: string | null | undefined): Theme | null {
  return raw === "light" || raw === "dark" ? raw : null;
}

/**
 * `faceInitiale` RECOPIEE EN UNE LIGNE DE JAVASCRIPT BRUT, pour le script
 * inline du layout : la face se pose sur <html> AVANT le premier paint,
 * sinon on verrait une face une image avant l'autre (13/09).
 *
 * Le choix memorise l'emporte ; sinon la preference systeme ; et l'absence
 * de preference donne le clair, parce que `prefers-color-scheme: light`
 * matche aussi le silence (16/09 : la face suit le visiteur, pas un defaut).
 *
 * ⚠️ Duplication assumee de la regle ci-dessus : ce script tourne avant tout
 * module, il ne peut rien importer. Elle vit donc ici, collee a l'original,
 * et c'est `tests/e2e/miroir.spec.ts` qui garde les deux d'accord (il
 * verifie la persistance avant le premier paint).
 *
 * Sorti du layout le 02/11 : ce fichier est au plafond du cliquet de lignes,
 * meme parade que CSS_SANS_JAVASCRIPT le 28/10 et que
 * SCRIPT_COUCHE_AVANT_PAINT.
 */
export const SCRIPT_THEME_AVANT_PAINT = `
try{var th=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var n=th==="dark"||(th!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-theme",n?"dark":"light");}catch(e){document.documentElement.setAttribute("data-theme","light");}
`;


/**
 * La face du monde au tout premier paint, avant que quoi que ce soit ne
 * soit dessine. Une seule regle, un seul endroit : le choix memorise
 * l'emporte ; sinon la preference du systeme ; et l'absence de preference
 * est deja portee par la preference elle-meme (voir l'en-tete).
 *
 * `systemePrefereLaNuit` est ce que repond
 * `matchMedia("(prefers-color-scheme: dark)").matches`.
 */
export function faceInitiale(stocke: string | null | undefined, systemePrefereLaNuit: boolean): Theme {
  return parseStoredTheme(stocke) ?? (systemePrefereLaNuit ? "dark" : "light");
}

export function nextTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}
