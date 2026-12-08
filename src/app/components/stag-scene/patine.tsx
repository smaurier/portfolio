"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { forceLavis } from "@/lib/patine";
import { SONDE } from "@/lib/sonde";
import { refletStore } from "./reflet-store";
import { PatineEffect } from "./patine-effect";

/** La passe de patine (R1a) : le lavis florentin suit la part de reflet. */
export default function Patine() {
  const effect = useMemo(() => new PatineEffect(), []);

  useEffect(() => {
    if (!SONDE) return;
    (window as unknown as { __nahualPatine?: PatineEffect }).__nahualPatine = effect;
  }, [effect]);

  useFrame(() => {
    const jour = effect.uniforms.get("uPatineJour");
    if (jour) jour.value = forceLavis(refletStore.k);
  });

  return <primitive object={effect} />;
}
