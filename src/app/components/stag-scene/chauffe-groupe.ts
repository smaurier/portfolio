import type { Object3D } from "three";
import { compterAttendus, restituerLeGroupe } from "@/lib/verite-pret";
import { noterChauffe } from "./chauffe-store";

/**
 * LE GROUPE ET LE VERDICT, A CHAQUE IMAGE DE LA CHAUFFE (21/12,
 * lib/verite-pret). Meme pendant un chargement :
 *
 *  - les prets (programme lie, textures montees, encore sur la couche
 *    froide) reviennent a leur couche ENSEMBLE, dans la meme image, des que
 *    plus aucun attendu n'est en file ni en liaison ;
 *  - la chauffe dit au voile si tout ce qui sera vu est pret : les
 *    ressources la et posees (`charge`), et plus aucun attendu froid.
 *
 * Renvoie ce verdict.
 */
export function groupeEtVerdict(etat: {
  file: Map<Object3D, number>;
  attente: Map<Object3D, unknown>;
  prets: Map<Object3D, number>;
  scene: Object3D;
  charge: boolean;
}): boolean {
  const { file, attente, prets, scene, charge } = etat;
  const attendusEnCours = compterAttendus(file.keys(), scene) + compterAttendus(attente.keys(), scene);
  if (restituerLeGroupe({ prets: prets.size, attendusEnCours })) {
    for (const [o, masque] of prets) o.layers.mask = masque;
    prets.clear();
  }
  const pret = charge && attendusEnCours === 0 && compterAttendus(prets.keys(), scene) === 0;
  noterChauffe(pret);
  return pret;
}
