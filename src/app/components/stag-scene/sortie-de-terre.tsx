"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import type { Group } from "three";
import { enfoncementMonde, mondeSeDessine, presenceRentree, presenceSortie, type Rang } from "@/lib/depart-du-monde";
import { useSceneRefs } from "./scene-refs-context";

/**
 * LA FLORE SORT DE TERRE COMME LES MONDES (29/12, N20). Les plantes, les
 * ocotillos et l'herbe sont absents du Nord (03/09, « le Mictlan est le lieu
 * sans pousse ») : un groupe `visible={!north}` les cachait ou les montrait
 * D'UNE IMAGE, au changement de route. Dans la nuit, des plantes sombres
 * sur du sombre, le saut ne se voyait pas ; en face claire, cent maillages
 * d'encre apparaissaient d'un coup sur le papier (Nord vers Ouest : la
 * moitie du passage en une image).
 *
 * Elles prennent le geste des mondes (`lib/depart-du-monde`, 21/12) : elles
 * sortent de terre a leur rang et y rentrent au depart, sans jamais etre
 * demontees (la flore instanciee se paie une fois ; un remontage la
 * recompilerait). Sous la terre, le groupe n'est pas dessine.
 */
export default function SortieDeTerre({ presente, rang = "lointain", children }: { presente: boolean; rang?: Rang; children: ReactNode }) {
  const ref = useRef<Group>(null);
  const sceneRefs = useSceneRefs();
  const presence = useRef(presente ? 1 : 0);
  const geste = useRef({ cible: presente ? 1 : 0, depuis: 0, auDepart: presente ? 1 : 0 });

  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const maintenant = performance.now();
    const cible = presente ? 1 : 0;
    const s = geste.current;
    if (cible !== s.cible) {
      s.cible = cible;
      s.auDepart = presence.current;
      s.depuis = maintenant;
    }
    if (sceneRefs?.reducedMotionRef.current) presence.current = cible;
    else if (cible === 1) presence.current = presenceSortie(s.auDepart, maintenant - s.depuis, rang);
    else presence.current = presenceRentree(s.auDepart, maintenant - s.depuis);
    g.visible = mondeSeDessine(presence.current);
    g.position.y = -enfoncementMonde(presence.current);
  });

  return <group ref={ref}>{children}</group>;
}
