"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { scenePosee } from "@/lib/bascule-couche";
import { annoncerScenePosee } from "./use-bascule-couche";

/**
 * LA SCENE DIT QU'ELLE A RENDU (30/12/2026). Apres son montage, ou sa reprise
 * quand elle sort de la pause sous la planche, elle compte ses images et
 * l'annonce a la deuxieme (la premiere porte la compilation) : la planche
 * qui la couvre peut partir (use-bascule-couche). En pause, rien.
 */
export function SignalDePose({ enPause }: { enPause: boolean }) {
  const images = useRef(0);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (enPause) return;
    images.current = 0;
    // A la demande (mouvement reduit, pause), il faut demander les images.
    invalidate();
  }, [enPause, invalidate]);

  useFrame(() => {
    if (enPause || scenePosee(images.current)) return;
    images.current += 1;
    if (scenePosee(images.current)) annoncerScenePosee();
    else invalidate();
  });

  return null;
}
