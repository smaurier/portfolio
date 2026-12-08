/* eslint-disable react-hooks/immutability -- pattern gamedev r3f useFrame : mutation des uniformes et de la cible a chaque image, legitime en 3D. */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { FramebufferTexture, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2 } from "three";
import { forceLavis, lavisLeger } from "@/lib/patine";
import { SONDE } from "@/lib/sonde";
import { getSceneControls } from "../scene-controls-store";
import { useSceneRefs } from "./scene-refs-context";
import { refletStore } from "./reflet-store";
import { PATINE_GLSL, valeursLavis } from "./patine-glsl";

/**
 * LA PASSE LEGERE DU MOBILE (08/12/2026, R1c) : le lavis florentin de la face
 * jour, la ou la chaine d'effets n'existe pas (le telephone, qui ne charge pas
 * `postprocessing`). Meme GLSL que le bureau (patine-glsl).
 *
 * Pourquoi copier l'image plutot que rendre dans une cible : three compile
 * chaque materiau rendu dans une cible SANS courbe tonale et dans un autre
 * espace couleur (WebGLRenderer, `currentRenderTarget === null`). Rendre la
 * scene dans une cible aurait recompile tous les shaders au premier passage
 * en face jour, avec un gel visible sur un telephone. Ici la scene se rend a
 * l'ecran comme avant (memes programmes, meme anticrenelage du canvas), puis,
 * en face jour seulement, l'image finie est copiee dans UNE texture et le
 * lavis est redessine par-dessus. La nuit et en eco, rien que le rendu direct.
 *
 * Le canvas tient des valeurs sRGB : `patineLire` les rend lineaires, comme
 * l'entree de la passe du bureau, et la sortie les reencode.
 */
const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D inputBuffer;
uniform vec2 texelSize;
uniform vec2 resolution;
varying vec2 vUv;
vec3 patineLire(vec2 uv) {
  vec3 c = textureLod(inputBuffer, uv, 0.0).rgb;
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
${PATINE_GLSL}
void main() {
  vec4 sortie;
  mainImage(vec4(patineLire(vUv), 1.0), vUv, sortie);
  gl_FragColor = sortie;
  #include <colorspace_fragment>
}
`;

/** La texture de copie, refaite seulement quand la taille du canvas change. */
function copieA(actuelle: FramebufferTexture | null, taille: Vector2): FramebufferTexture {
  if (actuelle && actuelle.image.width === taille.x && actuelle.image.height === taille.y) return actuelle;
  actuelle?.dispose();
  return new FramebufferTexture(taille.x, taille.y);
}

export default function LavisLeger() {
  const sceneRefs = useSceneRefs();
  const copie = useRef<FramebufferTexture | null>(null);
  const passe = useMemo(() => {
    const uniforms: Record<string, { value: unknown }> = {
      inputBuffer: { value: null },
      texelSize: { value: new Vector2() },
      resolution: { value: new Vector2() },
    };
    for (const [nom, valeur] of valeursLavis()) uniforms[nom] = { value: valeur };
    const materiau = new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
    const quad = new Mesh(new PlaneGeometry(2, 2), materiau);
    quad.frustumCulled = false;
    const scene = new Scene();
    scene.add(quad);
    return { materiau, quad, scene, camera: new OrthographicCamera(), taille: new Vector2() };
  }, []);

  useEffect(() => {
    if (SONDE) (window as unknown as { __nahualLavisLeger?: ShaderMaterial }).__nahualLavisLeger = passe.materiau;
    return () => {
      copie.current?.dispose();
      passe.materiau.dispose();
      passe.quad.geometry.dispose();
    };
  }, [passe]);

  // Priorite 1 : r3f ne rend plus de lui-meme, ce composant rend chaque image.
  useFrame((state) => {
    state.gl.render(state.scene, state.camera);
    if (!sceneRefs || !lavisLeger(sceneRefs.perfProfile, getSceneControls().eco, refletStore.k)) return;
    state.gl.getDrawingBufferSize(passe.taille);
    copie.current = copieA(copie.current, passe.taille);
    state.gl.copyFramebufferToTexture(copie.current);
    const u = passe.materiau.uniforms;
    u.inputBuffer.value = copie.current;
    u.uPatineJour.value = forceLavis(refletStore.k);
    u.resolution.value.copy(passe.taille);
    u.texelSize.value.set(1 / passe.taille.x, 1 / passe.taille.y);
    state.gl.render(passe.scene, passe.camera);
  }, 1);

  return null;
}
