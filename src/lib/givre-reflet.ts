/**
 * LE GEL EN PLEIN JOUR (08/12/2026, F4b du backlog).
 *
 * Le givre de l'Est se pose apres l'eclairage et le brouillard (frost-store,
 * apres `dithering_fragment`, pour que rien ne le grise). Ses couleurs etaient
 * ecrites en dur : un coeur bleu profond de nuit. En face claire, il
 * recouvrait la lumiere et le papier du reflet, et l'Est restait la meme nuit
 * bleue dans les deux faces.
 *
 * Decision de Sylvain (07/12, L3 et F4b) : le mode de l'utilisateur fait la
 * loi ; face claire = le jour, partout, l'Est compris. Le jour, la glace est
 * une glace de plein jour : un coeur nettement plus clair que la nuit, et la
 * couleur d'origine qui passe au travers presque sans teinte. La nuit ne bouge
 * pas d'un pixel (k = 0, teste). Meme convention que lib/reflet : un seul
 * nombre, k, la part de reflet.
 *
 * LE DOSAGE, CHOISI PAR SYLVAIN (08/12) sur trois variantes appliquees en
 * direct : le plus soutenu (C). Le plus pale (0,76 / 0,83 / 0,88) etait le
 * plus « plein jour » mais dilue, le cerf de verre se perdait dans le papier :
 * la meme erreur que « le dilue sur l'amate » corrigee le 15/09 (lib/reflet).
 */
type Rgb = readonly [number, number, number];

export const GIVRE = {
  nuit: { profond: [0.14, 0.32, 0.6] as Rgb, traverse: [0.55, 0.72, 1.0] as Rgb },
  jour: { profond: [0.45, 0.58, 0.74] as Rgb, traverse: [0.86, 0.91, 0.98] as Rgb },
} as const;

function lerp3(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function givreCouleurs(k: number): { profond: Rgb; traverse: Rgb } {
  const t = Math.min(1, Math.max(0, k));
  if (t === 0) return { profond: GIVRE.nuit.profond, traverse: GIVRE.nuit.traverse };
  return { profond: lerp3(GIVRE.nuit.profond, GIVRE.jour.profond, t), traverse: lerp3(GIVRE.nuit.traverse, GIVRE.jour.traverse, t) };
}

/**
 * LE BORD DU GIVRE SUR LE CERF (30/12/2026, #284 DA-10, frost-store). Le
 * givre du monde de l'Est blanchit les bords de chaque surface (fresnel) :
 * la nuit, ce lisere blanc decoupe le cerf de verre sur le fond sombre ; le
 * jour, sur le givre blanc, il disparaissait avec sa silhouette (0,5 % des
 * points de sa boite se detachaient en sombre, 7 % la nuit). Le jour, le bord
 * du cerf fonce vers une encre bleu-gris, comme le bord d'un verre epais vu
 * de biais ; le coeur de la glace (le dosage choisi le 08/12), le reste du
 * monde et la nuit ne bougent pas.
 */
export const BORD_DU_VERRE = { nuit: [0.9, 0.96, 1.0] as Rgb, jour: [0.16, 0.24, 0.36] as Rgb } as const;

export function bordDuVerre(k: number): Rgb {
  const t = Math.min(1, Math.max(0, k));
  if (t === 0) return BORD_DU_VERRE.nuit;
  return lerp3(BORD_DU_VERRE.nuit, BORD_DU_VERRE.jour, t);
}

/**
 * LE CERF DE VERRE DE JOUR (30/12/2026, #284 DA-10). Sylvain, devant l'essai
 * du bord encre : “c'est encore noye ! et on doit faire quelque chose pour le
 * contraste”. Ce qui le noyait surtout : le coeur clair de la glace de jour,
 * opaque a 40 % sur le givre blanc. Le jour, et pour le cerf seul, sa glace
 * prend un coeur d'encre bleue et s'opacifie ; le reste du monde gele garde
 * le dosage du 08/12, et la nuit ne bouge pas.
 */
export const CERF_DE_JOUR = { coeur: [0.24, 0.34, 0.48] as Rgb, opacite: 0.82 } as const;
