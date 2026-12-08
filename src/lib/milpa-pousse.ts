/**
 * L'ECHELLE D'UN PLANT DE MAIS SELON SA POUSSE (07/12/2026, L4 du backlog).
 *
 * Comportement d'origine (18/08) : la hauteur seule suivait la pousse, de 0 a
 * 1, la largeur restait pleine, « pour que la tige emerge du sol ». Effet de
 * bord : a l'arrivee au Centre, la pousse vaut 0, la hauteur etait ecrasee et
 * les feuilles gardaient toute leur largeur. Vu d'en haut, chaque plant
 * devenait une etoile a plat, que l'audit du 07/12 a prise pour des fleurs.
 * Sylvain : « du mais lisible ».
 *
 * Desormais la pousse part d'un JEUNE PLANT DEBOUT (un tiers de sa hauteur,
 * un peu plus de la moitie de sa largeur) et grandit jusqu'a sa taille pleine.
 * La pousse reste un temps du recit, mais le plant n'est jamais une etoile.
 * L'Est garde le comportement d'origine : son mais gele, petit et couche sous
 * la glace, est un choix de DA a part (lib/milpa-frost).
 */
export type EchelleMilpa = { xz: number; y: number };

export const JEUNE_PLANT = { y: 0.35, xz: 0.55 } as const;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function milpaEchelle(pousse: number, est: boolean): EchelleMilpa {
  if (est) return { xz: 1, y: pousse };
  const t = Math.min(1, Math.max(0, pousse));
  return { xz: lerp(JEUNE_PLANT.xz, 1, t), y: lerp(JEUNE_PLANT.y, 1, t) };
}
