import type { Material } from "three";

/**
 * LE CERF PORTE UN PELAGE, PAS DU METAL (08/12/2026, L2 et L5).
 *
 * Le modele (`stag.glb`) sort de l'export avec une metallicite de 0,4. Une
 * surface metallique perd sa part diffuse et ne vit que de ce qu'elle
 * reflete ; la scene n'a pas de carte d'environnement, donc 40 % du cerf ne
 * recevait presque rien de l'ambiante. C'etait le « vert plastique plat »
 * du Centre en fin d'arc (PH3) : la teinte jade des lumieres, posee a plat
 * sur un faux metal. Choisi par Sylvain sur planche : metallicite 0, avec
 * la lumiere d'hemisphere (lib/hemisphere).
 */
export function poserPelage(materiaux: Iterable<Material>): void {
  for (const m of materiaux) {
    const pbr = m as Material & { metalness?: number };
    if (typeof pbr.metalness === "number") pbr.metalness = 0;
  }
}
