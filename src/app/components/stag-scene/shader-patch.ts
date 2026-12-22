import { DoubleSide, type Material } from "three";

/**
 * Compose plusieurs modificateurs onBeforeCompile sur un même matériau.
 * Nécessaire dès qu'un matériau reçoit plus d'un traitement custom en même
 * temps (ex. le cerf : rim-light.ts + cursor-reveal.ts, 18/08). Assigner
 * `material.onBeforeCompile` directement plusieurs fois écraserait le
 * précédent plutôt que de composer (constaté en construisant
 * cursor-reveal.ts : le liseré du cerf disparaissait dès que la révélation
 * par curseur se posait sur le même matériau). Ce module centralise
 * l'assignation une seule fois par matériau ; chaque appelant ajoute juste
 * sa fonction à la liste rejouée à la compilation.
 */

type OnBeforeCompileShader = Parameters<NonNullable<Material["onBeforeCompile"]>>[0];
export type ShaderModifier = (shader: OnBeforeCompileShader) => void;

/**
 * CADENCE DES BALAYAGES DE MATERIAUX (11/09).
 *
 * Le fondu de profondeur et la revelation au curseur parcourent leur
 * sous-arbre pour poser leurs modificateurs sur les materiaux qu'ils n'ont
 * pas encore vus (les arrivees par Suspense). Le faire a CHAQUE image, c'est
 * deux parcours complets de la scene par image pour ne rien trouver :
 * mesure sur Contact, CPU x4, `traverse` seul a 19 ms par seconde. Une
 * arrivee attend donc au plus huit images (130 ms a 60 im/s) avant d'etre
 * modifiee ; la chauffe des shaders (shader-warmup) attend plus longtemps
 * que cette cadence pour compiler les variantes modifiees, pas les autres.
 */
export const MATERIAL_SWEEP_EVERY = 8;

const modifiersByMaterial = new WeakMap<Material, ShaderModifier[]>();
const nomsParMateriau = new WeakMap<Material, Set<string>>();

/**
 * `nom` (22/12) : une retouche NOMMEE ne se pose qu'une fois par materiau,
 * quel que soit le nombre d'appels. Les materiaux d'un modele charge par
 * `useGLTF` vivent dans son cache et survivent au demontage du canvas, et ce
 * registre aussi : un composant qui se souvient d'avoir pose sa retouche
 * dans un `useRef` la repose a chaque montage. Le 22/12, le verre du cerf
 * (FrostPatch) etait ainsi pose deux fois apres un retour de la planche a la
 * scene ou un changement de langue : « 'uGlass' : redefinition », le shader
 * ne compilait plus et le cerf disparaissait, sans erreur JavaScript. Meme
 * famille que la Piedra noire du 07/09 (« uPiedraGold : redefinition »),
 * reglee alors par un registre local ; le nom la ferme ici pour tous.
 */
export function addShaderModifier(material: Material, modifier: ShaderModifier, nom?: string): void {
  if (nom) {
    const noms = nomsParMateriau.get(material) ?? new Set<string>();
    if (noms.has(nom)) return;
    noms.add(nom);
    nomsParMateriau.set(material, noms);
  }
  const existing = modifiersByMaterial.get(material);
  if (existing) {
    existing.push(modifier);
    // Recompile : un modificateur ajouté après coup ne prendrait pas effet
    // tant que le programme shader (déjà compilé au premier rendu) n'est
    // pas régénéré.
    material.needsUpdate = true;
    return;
  }

  const modifiers: ShaderModifier[] = [modifier];
  modifiersByMaterial.set(material, modifiers);
  material.onBeforeCompile = (shader) => {
    for (const applyModifier of modifiers) applyModifier(shader);
  };
  // La cle de cache des programmes de three ne voit que la fonction
  // onBeforeCompile (toujours la meme ici) : un modificateur ajoute APRES
  // la premiere compilation retombait sur le programme deja compile et
  // n'avait aucun effet (constate 07/09 : la glace de l'Est n'atteignait
  // pas le decor). Le nombre de modificateurs entre dans la cle.
  material.customProgramCacheKey = () => `mods${modifiers.length}`;
  material.needsUpdate = true;
}

/**
 * CE QUI OBLIGE VRAIMENT A RECOMPILER UN MATERIAU (14/09).
 *
 * La chauffe des shaders doit recompiler un materiau dont le programme a
 * change, et elle s'appuyait pour cela sur `material.version`. Mauvais
 * temoin : three rend un materiau transparent en double face EN DEUX
 * PASSES, face arriere puis face avant, et pose `needsUpdate = true` avant
 * chacune (`renderObject`, et le meme geste dans `prepareMaterial`, source
 * de r185). La version de ces materiaux grimpe donc de deux a chaque image,
 * pour toujours, sans que leur programme bouge d'un cheveu.
 *
 * La chauffe y lisait un changement, remettait l'objet dans sa file, le
 * recompilait, ce qui rebougeait la version. Mesure du 14/09, Memoire :
 * trois maillages recompiles a CHAQUE image, +2256 versions en trois
 * secondes, et `compile` a 2,8 % du processeur, dont un parcours complet de
 * la scene par appel.
 *
 * Pour ces materiaux-la, la seule chose qui change leur programme chez nous
 * est le nombre de modificateurs, puisque c'est lui qui entre dans la cle de
 * cache (`customProgramCacheKey` ci-dessus). Pour tous les autres, la
 * version reste le bon temoin : elle attrape aussi ce qui ne passe pas par
 * ce module, comme la carte d'environnement posee apres coup.
 */
export function signatureMateriau(material: Material): string {
  const mods = modifiersByMaterial.get(material)?.length ?? 0;
  const deuxPasses = material.transparent === true && material.side === DoubleSide && material.forceSinglePass === false;
  return deuxPasses ? `2p/${mods}` : `${material.version}/${mods}`;
}
