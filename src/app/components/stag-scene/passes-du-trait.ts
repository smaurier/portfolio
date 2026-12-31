import {
  Box3,
  Color,
  Fog,
  MeshBasicMaterial,
  MeshNormalMaterial,
  WebGLRenderTarget,
  type Camera,
  type Material,
  type Mesh,
  type Object3D,
  type Scene,
  type Side,
  type WebGLRenderer,
} from "three";
import type { RootState } from "@react-three/fiber";
import { boiteDuCerf, couleurDuCerf, type Boite } from "@/lib/trait/calage";
import type { Passes } from "@/lib/trait/pinceau";

/**
 * LES PASSES DU TRAIT (30/12/2026). Au choix de la planche, la scene, deja en
 * pause sous elle, rend une fois quatre images dont lib/trait/pinceau tire
 * le trait du pinceau : les normales, la profondeur, une couleur par objet,
 * et l'herbe seule. Rien ne s'affiche : tout se rend dans une cible hors
 * ecran, et l'etat du rendu est rendu tel quel. Les pixels se lisent sans
 * bloquer le pipeline (readRenderTargetPixelsAsync : un tampon de pixels et
 * une barriere, docs/harnais.md, pilier 2).
 *
 * Les regles viennent de l'essai du 30/12 (planche des styles) :
 *  - les particules, les etoiles et les lignes ne sont pas des surfaces ;
 *  - le disque de sol (un fondu) et les decors plats poses sur le sol sont
 *    le sol : leur bord n'est pas une forme ;
 *  - l'herbe (`herbe`, 20 000 brins instancies au bureau, moins au
 *    telephone) a sa propre passe, sinon chaque brin fait un trait.
 *
 * LA CHAUFFE (pasDeChauffeDuTrait) : sans elle, compiler les programmes des
 * passes au moment du choix figeait l'ecran 700 ms (mesure du 30/12, bureau,
 * ANGLE). Les materiaux des passes vivent donc toute la visite, et leurs
 * programmes se compilent sous le voile, avec les chauffes annexes
 * (shader-warmup).
 */

let lireLaScene: (() => RootState) | null = null;

/** La scene se note en montant (trait-de-la-scene), pour que le passage la trouve. */
export function noterLaScene(lire: (() => RootState) | null): void {
  lireLaScene = lire;
}

type Materiaux = { normales: MeshNormalMaterial; loin: MeshBasicMaterial; ids: Map<Side, MeshBasicMaterial> };
let materiaux: Materiaux | null = null;

/** Les materiaux des passes, crees une fois : leurs programmes restent compiles. */
function lesMateriaux(): Materiaux {
  materiaux ??= { normales: new MeshNormalMaterial(), loin: new MeshBasicMaterial({ color: 0xffffff, fog: true }), ids: new Map() };
  return materiaux;
}

/** Le materiau d'identifiant d'un objet : un par face rendue, la couleur posee a chaque objet. */
function materiauId(cote: Side): MeshBasicMaterial {
  const m = lesMateriaux();
  let id = m.ids.get(cote);
  if (!id) {
    id = new MeshBasicMaterial({ side: cote });
    m.ids.set(cote, id);
  }
  return id;
}

/** Le brouillard de la profondeur : blanc pres, noir loin, autour de la distance de la camera. */
function brouillard(camera: Camera): Fog {
  const d = camera.position.length();
  return new Fog(0x000000, Math.max(0.1, d - 4), d + 30);
}

type Rangees = { caches: Object3D[]; herbes: Mesh[]; surfaces: Mesh[] };

function ranger(scene: Scene): Rangees {
  const r: Rangees = { caches: [], herbes: [], surfaces: [] };
  scene.traverse((o) => {
    if (!o.visible) return;
    const m = o as Mesh & { isPoints?: boolean; isSprite?: boolean; isLine?: boolean };
    if (m.isPoints || m.isSprite || m.isLine || o.name === "ground-plane") r.caches.push(o);
    else if (o.name === "herbe") r.herbes.push(m);
    else if (m.isMesh) r.surfaces.push(m);
  });
  return r;
}

/** Le cerf : un maillage sous un objet `stag*`, hors du double du monde d'en bas (sous le sol). */
function estDuCerf(o: Object3D, b: Box3): boolean {
  if (b.max.y < -1) return false;
  for (let p: Object3D | null = o; p; p = p.parent) if (/^stag/i.test(p.name)) return true;
  return false;
}

const coteDe = (o: Mesh): Side => (Array.isArray(o.material) ? o.material[0]?.side : o.material.side) ?? 0;

let cibleChauffe: WebGLRenderTarget | null = null;

/**
 * LA CHAUFFE DU TRAIT, par pas (joues en tranches par shader-warmup) : un
 * pas par famille d'objets (anime, instancie, faces, ombres recues), qui
 * compile ses trois materiaux de passe dans une cible hors ecran.
 */
export function pasDeChauffeDuTrait(gl: WebGLRenderer, scene: Scene, camera: Camera): Array<() => void> {
  const familles = new Map<string, { objet: Mesh; herbe: boolean }>();
  const r = ranger(scene);
  for (const [liste, herbe] of [[r.surfaces, false], [r.herbes, true]] as const)
    for (const o of liste) {
      const s = o as Mesh & { isSkinnedMesh?: boolean; isInstancedMesh?: boolean };
      const cle = [herbe, !!s.isSkinnedMesh, !!s.isInstancedMesh, !!o.morphTargetInfluences, o.receiveShadow, coteDe(o)].join();
      if (!familles.has(cle)) familles.set(cle, { objet: o, herbe });
    }
  return [...familles.values()].map(({ objet, herbe }) => () => {
    cibleChauffe ??= new WebGLRenderTarget(16, 16);
    const m = lesMateriaux();
    const avant = { cible: gl.getRenderTarget(), fog: scene.fog, materiau: objet.material };
    try {
      gl.setRenderTarget(cibleChauffe);
      for (const mat of herbe ? [m.loin] : [m.normales, m.loin, materiauId(coteDe(objet))]) {
        objet.material = mat;
        scene.fog = mat === m.loin ? brouillard(camera) : null;
        gl.compile(objet, camera, scene);
      }
    } finally {
      objet.material = avant.materiau;
      scene.fog = avant.fog;
      gl.setRenderTarget(avant.cible);
    }
  });
}

/** Les rangees de readPixels vont du bas vers le haut ; le trait les veut du haut vers le bas. */
function retourner(px: Uint8Array, l: number, h: number): Uint8Array {
  const out = new Uint8Array(px.length);
  const rang = l * 4;
  for (let y = 0; y < h; y++) out.set(px.subarray((h - 1 - y) * rang, (h - y) * rang), y * rang);
  return out;
}

/** Les passes, et le cerf 3D a l'ecran (pixels CSS) s'il est dans l'image : le calage de la planche (lib/trait/calage). */
export type PassesEtCerf = Passes & { cerf: Boite | null };

export async function rendrePasses(largeurMax: number = 1440): Promise<PassesEtCerf | null> {
  const etat = lireLaScene?.();
  if (!etat) return null;
  const { gl, scene, camera } = etat;
  const l0 = gl.domElement.clientWidth;
  const h0 = gl.domElement.clientHeight;
  if (!l0 || !h0) return null;
  const k = Math.min(1, largeurMax / l0);
  const largeur = Math.round(l0 * k);
  const hauteur = Math.round(h0 * k);

  const cible = new WebGLRenderTarget(largeur, hauteur);
  const fond = scene.background;
  const voile = scene.fog;
  const clair = new Color();
  gl.getClearColor(clair);
  const alpha = gl.getClearAlpha();
  const { caches, herbes, surfaces } = ranger(scene);
  const m = lesMateriaux();
  const loin = brouillard(camera);
  const remis: [Mesh, Mesh["material"]][] = [];
  let lectures: Promise<Uint8Array | undefined>[] = [];
  let seul: Promise<Uint8Array | undefined> = Promise.resolve(undefined);

  // Le rendu est immediat ; la lecture part dans un tampon et revient plus tard.
  const rendre = (materiau: Material | null, f: Fog | null): Promise<Uint8Array> => {
    scene.overrideMaterial = materiau;
    scene.fog = f;
    gl.setRenderTarget(cible);
    gl.setClearColor(0x000000, 1);
    gl.clear();
    gl.render(scene, camera);
    const px = new Uint8Array(largeur * hauteur * 4);
    return gl.readRenderTargetPixelsAsync(cible, 0, 0, largeur, hauteur, px).then(() => retourner(px, largeur, hauteur));
  };
  const montrer = (liste: Object3D[], v: boolean) => liste.forEach((o) => (o.visible = v));

  try {
    scene.background = null;
    montrer(caches, false);
    montrer(herbes, false);
    lectures.push(rendre(m.normales, null), rendre(m.loin, loin));
    // Une couleur par objet ; les decors plats prennent celle du sol, le cerf
    // les siennes, que rien d'autre ne prend (il se retrouve dans l'image). Les
    // materiaux d'identifiant sont des copies de ceux de la chauffe : meme
    // programme, seule la couleur change.
    const autres: Mesh[] = [];
    surfaces.forEach((o, i) => {
      const b = new Box3().setFromObject(o);
      const plat = o.name === "ground" || b.max.y - b.min.y < 0.08;
      const id = materiauId(coteDe(o)).clone();
      const [r, v, bl] = couleurDuCerf(i).map((c) => c / 255);
      const cerf = estDuCerf(o, b);
      if (!cerf) autres.push(o);
      id.color = cerf ? new Color(r, v, bl) : plat ? new Color(0.5, 0.12, 0.1) : new Color().setHSL((i * 0.618034) % 1, 0.95, 0.25 + 0.5 * ((i * 0.371) % 1));
      remis.push([o, o.material]);
      o.material = id;
    });
    lectures.push(rendre(null, null));
    // Le cerf seul, rien devant lui : sa silhouette entiere, meme la ou des
    // fleurs ou la pierre le cachent (le Nord en gros plan) ; c'est le cerf
    // entier que la planche cale, pas sa part visible.
    if (autres.length < surfaces.length) {
      montrer(autres, false);
      seul = rendre(null, null);
      montrer(autres, true);
    }
    remis.forEach(([o, mat]) => {
      (o.material as Material).dispose();
      o.material = mat;
    });
    remis.length = 0;
    montrer(herbes, true);
    montrer(surfaces, false);
    lectures.push(herbes.length ? rendre(m.loin, loin) : Promise.resolve(undefined));
    montrer(surfaces, true);
  } catch {
    lectures = [];
  } finally {
    remis.forEach(([o, mat]) => (o.material = mat));
    montrer(caches, true);
    montrer(herbes, true);
    montrer(surfaces, true);
    scene.overrideMaterial = null;
    scene.background = fond;
    scene.fog = voile;
    gl.setRenderTarget(null);
    gl.setClearColor(clair, alpha);
    cible.dispose();
  }
  if (lectures.length !== 4) return null;
  try {
    const [n, p, ids, herbe] = await Promise.all(lectures);
    if (!n || !p || !ids) return null;
    // Rendu lineaire, sans lissage : les couleurs du cerf restent les siennes.
    // Le calage ne coute jamais le trait : une lecture manquee, pas de calage.
    const cerfSeul = await seul.catch(() => undefined);
    const b = cerfSeul ? boiteDuCerf(cerfSeul, largeur, hauteur) : null;
    const ecran = gl.domElement.getBoundingClientRect();
    const cerf = b && { x: ecran.left + b.x / k, y: ecran.top + b.y / k, w: b.w / k, h: b.h / k };
    return { largeur, hauteur, ids, profondeur: p, normales: n, herbe, cerf };
  } catch {
    return null;
  }
}
