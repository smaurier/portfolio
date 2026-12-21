/* eslint-disable react-hooks/immutability -- pattern r3f : on accroche la sonde au crochet onAfterRender de la scene three, un objet mutable par nature (meme motif que shader-warmup). */
"use client";

import { useEffect, type RefObject } from "react";
import type { Material, Object3D, Scene, WebGLRenderer } from "three";
import { SONDE } from "@/lib/sonde";
import { installEnvironmentBake } from "./environment-warm";

type WithMaterial = Object3D & { material?: Material | Material[] };

/**
 * En dev : les programmes nes AU RENDU, nommes par leurs materiaux, pour la
 * suite e2e et les sondes (window.__nahualTardifs). Sorti de shader-warmup le
 * 21/12, tel quel : `idsConnusRef` est partage avec la chauffe, qui y range
 * les programmes qu'elle cree pour qu'ils ne comptent pas comme tardifs.
 */
export function useSondeProgrammesTardifs(gl: WebGLRenderer, scene: Scene, idsConnusRef: RefObject<Set<number>>): void {
  useEffect(() => {
    if (!SONDE) return;
    installEnvironmentBake(gl);
    const ids = idsConnusRef.current;
    for (const pr of gl.info.programs ?? []) ids.add(pr.id);
    const precedentApres = scene.onAfterRender;
    scene.onAfterRender = (...args) => {
      precedentApres.apply(scene, args);
      const nouveaux = (gl.info.programs ?? []).filter((pr) => !ids.has(pr.id));
      if (nouveaux.length === 0) return;
      for (const pr of nouveaux) ids.add(pr.id);
      const noms: string[] = [];
      scene.traverse((o) => {
        const m = o as WithMaterial;
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        for (const mat of mats) {
          const pr = (gl.properties.get(mat) as { currentProgram?: { id: number } }).currentProgram;
          if (pr && nouveaux.some((n) => n.id === pr.id)) {
            // Les variantes connues de ce materiau : la difference de cle
            // entre l'ancienne et la nouvelle dit POURQUOI il a recompile.
            const variantes = [...(((gl.properties.get(mat) as { programs?: Map<string, unknown> }).programs ?? new Map()).keys())];
            let diff = "";
            if (variantes.length >= 2) {
              const ka = variantes[variantes.length - 2].split(",");
              const kb = variantes[variantes.length - 1].split(",");
              const d: string[] = [];
              for (let i = 0; i < Math.max(ka.length, kb.length); i++) if (ka[i] !== kb[i]) d.push(`[${i}] ${ka[i]} -> ${kb[i]}`);
              diff = " cle: " + d.slice(0, 4).join(" ; ");
            }
            noms.push(`${o.type} ${o.name || "(sans nom)"} [${mat.type}${mat.name ? " " + mat.name : ""}] v${mat.version} couche=${o.layers.mask} variantes=${variantes.length}${diff}`);
          }
        }
      });
      const w = window as unknown as { __nahualTardifs?: string[] };
      (w.__nahualTardifs ??= []).push(...(noms.length ? noms : nouveaux.map((n) => `#${n.id} (hors scene)`)));
    };
    return () => {
      scene.onAfterRender = precedentApres;
    };
  }, [gl, scene, idsConnusRef]);
}

/** En dev : une image de plus de 50 ms est attribuee a la derniere action de
 *  la chauffe (le rendu qui suit une restauration). Sorti de shader-warmup le
 *  21/12, tel quel. */
export function noterImageLongue(d: { nom: string; t: number }): void {
  const now = performance.now();
  if (d.t > 0 && now - d.t > 50) {
    const w = window as unknown as { __nahualChauffe?: { crees: number; journal?: Array<[string, number, number, number]> } };
    (w.__nahualChauffe ??= { crees: 0 }).journal ??= [];
    w.__nahualChauffe.journal!.push([`image longue apres : ${d.nom}`, 0, Math.round(now - d.t), Math.round(now)]);
  }
  d.t = now;
  d.nom = "(image sans action)";
}
