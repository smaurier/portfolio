import { Color, Matrix4, PerspectiveCamera, Vector3, WebGLRenderTarget, type Camera, type Mesh, type Object3D, type Scene, type WebGLRenderer } from "three";
import { WATER_LEVEL } from "./tezcatl-store";

/** REFLET PLANAIRE (03/09) : la nappe reflete ce qui vit sur la COUCHE 3
 * (le Xolotl de braise, cf xolotl-companion). Chaque frame, une camera
 * miroir de la camera principale (reflechie par le plan de l'eau, meme
 * recette que three/examples Reflector) rend cette couche dans une
 * texture, que le shader de la nappe echantillonne en projectif, decalee
 * par le gradient des ondes. Le cerf occulte le reflet parce que la nappe
 * est derriere lui au depth test, et le reflet touche les pattes a la
 * ligne d'eau : c'est un vrai reflet, plus une silhouette repliee. */
export const REFLECTION_LAYER = 3;
export const REFLECTION_SCALE = 0.6;
export const REFLECTION_MAX = 1280;
const UP = new Vector3(0, 1, 0);

export type Reflection = {
  target: WebGLRenderTarget;
  camera: PerspectiveCamera;
  textureMatrix: Matrix4;
  v: { camPos: Vector3; rot: Matrix4; planePoint: Vector3; view: Vector3; lookAt: Vector3; target: Vector3; color: Color };
};

export function makeReflection(width: number, height: number): Reflection {
  const camera = new PerspectiveCamera();
  camera.layers.set(REFLECTION_LAYER);
  return {
    target: new WebGLRenderTarget(width, height, { depthBuffer: true, stencilBuffer: false }),
    camera,
    textureMatrix: new Matrix4(),
    v: { camPos: new Vector3(), rot: new Matrix4(), planePoint: new Vector3(), view: new Vector3(), lookAt: new Vector3(), target: new Vector3(), color: new Color() },
  };
}

export function renderReflection(gl: WebGLRenderer, scene: Scene, mainCamera: Camera, refl: Reflection) {
  const { camera, target, textureMatrix, v } = refl;
  const main = mainCamera as PerspectiveCamera;
  const camPos = v.camPos.setFromMatrixPosition(main.matrixWorld);
  const planePoint = v.planePoint.set(0, WATER_LEVEL, 0);
  if (camPos.y <= WATER_LEVEL) return false; // camera sous l'eau : pas de reflet
  const rot = v.rot.extractRotation(main.matrixWorld);
  // Position de la camera miroir : reflexion de la camera par le plan de
  // l'eau, exactement la recette de three/examples Reflector. L'ordre
  // compte : (plan - camera) puis reflect/negate donne bien (x, 2W-y, z) ;
  // l'inverse renvoie (-x, y, -z) et le reflet part en trainee (03/09).
  const view = v.view.subVectors(planePoint, camPos).reflect(UP).negate().add(planePoint);
  const lookAt = v.lookAt.set(0, 0, -1).applyMatrix4(rot).add(camPos);
  const target2 = v.target.subVectors(planePoint, lookAt).reflect(UP).negate().add(planePoint);
  camera.position.copy(view);
  camera.up.set(0, 1, 0).applyMatrix4(rot).reflect(UP);
  camera.lookAt(target2);
  camera.near = main.near;
  camera.far = main.far;
  camera.updateMatrixWorld();
  camera.projectionMatrix.copy(main.projectionMatrix);
  textureMatrix
    .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    .multiply(camera.projectionMatrix)
    .multiply(camera.matrixWorldInverse);
  const prevTarget = gl.getRenderTarget();
  const prevColor = gl.getClearColor(v.color);
  const prevAlpha = gl.getClearAlpha();
  const prevXr = gl.xr.enabled;
  const prevShadow = gl.shadowMap.autoUpdate;
  const prevBackground = scene.background;
  scene.background = null;
  gl.xr.enabled = false;
  gl.shadowMap.autoUpdate = false;
  gl.setRenderTarget(target);
  gl.setClearColor(0x000000, 0);
  gl.clear();
  gl.render(scene, camera);
  gl.setRenderTarget(prevTarget);
  gl.setClearColor(prevColor, prevAlpha);
  gl.xr.enabled = prevXr;
  gl.shadowMap.autoUpdate = prevShadow;
  scene.background = prevBackground;
  return true;
}

/**
 * LA CHAUFFE DU REFLET, par pas (joues en tranches par shader-warmup).
 * Le miroir compile ses propres variantes (cible de rendu, donc espace
 * lineaire) : un pas par objet de la couche du reflet, jamais en bloc
 * (11/09 : neuf programmes d'un coup, 1,9 s, a l'apparition de Xolotl).
 */
export function pasDeChauffeDuReflet(gl: WebGLRenderer, scene: Scene, camera: Camera, reflection: Reflection): Array<() => void> {
  const pas: Array<() => void> = [];
  scene.traverse((o) => {
    const m = o as Mesh;
    if (!o.layers.isEnabled(REFLECTION_LAYER) || !(m.isMesh || (o as { isSprite?: boolean }).isSprite)) return;
    pas.push(() => {
      const prev = gl.getRenderTarget();
      gl.setRenderTarget(reflection.target);
      gl.compile(o, reflection.camera, scene);
      gl.setRenderTarget(prev);
    });
  });
  // LE PREMIER REFLET, SOUS LE VOILE (10/12, DA-xol). Compiler ne suffit
  // pas : le chien de braise, cache jusqu'a son passage, n'avait jamais
  // ete DESSINE dans la cible. Son premier reflet tombait a l'apparition,
  // en pleine traversee : deux a quatre images de 46 a 153 ms (mesure du
  // 10/12, xolotl-apparition.spec), contre 0 ou 1 sans reflet. On le
  // dessine une fois ici, montre un instant puis rendu a son etat ; la
  // nappe ne lit pas encore la cible (uReflStrength a 0).
  pas.push(() => {
    const montres: Object3D[] = [];
    scene.traverse((o) => {
      if (!o.layers.isEnabled(REFLECTION_LAYER)) return;
      for (let p: Object3D | null = o; p; p = p.parent) {
        if (!p.visible) {
          p.visible = true;
          montres.push(p);
        }
      }
    });
    renderReflection(gl, scene, camera, reflection);
    for (const o of montres) o.visible = false;
  });
  return pas;
}
