"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { noterLaScene, pasDeChauffeDuTrait } from "./passes-du-trait";
import { registerWarmer } from "./shader-warmup";
import { preparerLeTrait } from "./travail-du-trait";

/**
 * LE TRAIT DE LA SCENE (30/12/2026), dans le Canvas : la scene se note pour
 * le passage au trait (passes-du-trait), les programmes de ses passes se
 * chauffent sous le voile, avec les chauffes annexes, et le travailleur du
 * trait se prepare peu apres.
 */
export function TraitDeLaScene() {
  const { gl, scene, camera, get } = useThree();

  useEffect(() => {
    noterLaScene(get);
    return () => noterLaScene(null);
  }, [get]);

  useEffect(() => registerWarmer(() => pasDeChauffeDuTrait(gl, scene, camera)), [gl, scene, camera]);

  useEffect(() => {
    const t = window.setTimeout(preparerLeTrait, 3000);
    return () => clearTimeout(t);
  }, []);

  return null;
}
