/**
 * LA PHRASE DU JOUR (13/12, O4 du backlog). La phrase du voile etait tiree
 * au sort... a la construction : les pages sont statiques, donc nahual.fr
 * montrait la meme phrase a tout le monde jusqu'au deploiement suivant. Elle
 * devient la phrase du JOUR du visiteur : la meme toute sa journee, une autre
 * le lendemain, et le Codex la reprend avec sa source.
 *
 * Le jour est celui du visiteur (sa date locale), compte depuis l'epoque
 * Unix. Le choix doit etre fait AVANT le premier paint, sinon le voile
 * montrerait une phrase puis une autre : le script inline pose l'attribut
 * sur <html>, et la feuille du voile n'affiche que la phrase qu'il nomme
 * (toutes sont dans le HTML ; sans JavaScript, la premiere). Le script est
 * le miroir de la lib, et son test l'execute pour le prouver.
 */
export const PHRASE_DU_JOUR_ATTR = "data-phrase-du-jour";

/** Le nombre de phrases du voile, le meme dans les trois langues (verifie par le test). */
export const PHRASES_DU_JOUR = 5;

const JOUR_MS = 86_400_000;

/** Le numero du jour local du visiteur : minuit chez lui, compte depuis le 1er janvier 1970. */
export function jourLocal(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / JOUR_MS);
}

export function indexPhraseDuJour(date: Date, n: number = PHRASES_DU_JOUR): number {
  return ((jourLocal(date) % n) + n) % n;
}

export const SCRIPT_PHRASE_DU_JOUR_AVANT_PAINT = `
try{var pj=new Date(),pk=Math.floor(Date.UTC(pj.getFullYear(),pj.getMonth(),pj.getDate())/${JOUR_MS});document.documentElement.setAttribute(${JSON.stringify(PHRASE_DU_JOUR_ATTR)},String(((pk%${PHRASES_DU_JOUR})+${PHRASES_DU_JOUR})%${PHRASES_DU_JOUR}));}catch(e){}
`;
