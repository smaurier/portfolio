/**
 * LE PASSAGE DE LA SCENE A LA PLANCHE PAR LE TRAIT (30/12/2026). Design :
 * docs/da/transitions-couches-etat-de-l-art.md, sections 2 bis et 6. La
 * scene rend une fois ses passes ; tout le reste se joue sur des images
 * fixes, dans un seul quad (components/stag-scene/passage-au-trait.tsx) :
 *
 *  1. la couleur se retire le long des fibres du papier ;
 *  2. le trait de la vraie 3D monte (le pinceau, lib/trait/pinceau) ;
 *  3. il reste seul sur le papier un instant ;
 *  4. l'encre le boit, et la planche apparait par le meme masque.
 *
 * Le retour de la planche vers la scene joue le meme passage a l'envers
 * (phasesDuRetour) : l'encre se retire et decouvre le papier, le trait de la
 * 3D s'y dessine, puis la couleur revient le long des fibres.
 *
 * Pure : la part de chaque phase a la fraction `t` du passage.
 */

/** La duree du passage, en millisecondes, une fois le trait calcule. */
export const DUREE_TRAIT = 1500;

export type Phases = {
  /** La couleur partie, de 0 a 1. */
  retrait: number;
  /** Le trait monte, de 0 a 1. */
  monte: number;
  /** L'encre a bu le trait et decouvert la planche, de 0 a 1. */
  bu: number;
};

function fenetre(t: number, debut: number, fin: number): number {
  const u = Math.min(1, Math.max(0, (t - debut) / (fin - debut)));
  return u * u * (3 - 2 * u);
}

export function phasesDuTrait(t: number): Phases {
  return {
    retrait: fenetre(t, 0, 0.36),
    monte: fenetre(t, 0.1, 0.4),
    bu: fenetre(t, 0.56, 1),
  };
}

/** Le retour : le meme passage, de la planche a la scene. */
export function phasesDuRetour(u: number): Phases {
  return phasesDuTrait(1 - Math.min(1, Math.max(0, u)));
}
