/* eslint-disable react-hooks/immutability -- pattern gamedev r3f useFrame : mutation d'objets three et d'uniforms a 60 fps (meme precedent que xolotl-companion). */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { AdditiveBlending, Color, Group, Mesh, MeshStandardMaterial, type PerspectiveCamera, Quaternion, Sprite, SpriteMaterial, Vector3 } from "three";
import { birdTangent, commencerVisite, HUITZILIN_SPEC, HUITZILIN_SPECIES, initialBird, stepBird, suivreVisite, type BirdState, type Prey, type Vec3 } from "@/lib/huitzilin";
import { avancerPassage, cibleEclat, doitDeclencher, LUEUR, lumiereDesColibris, NUIT_COLIBRI, oiseauLePlusProche, PASSAGE, passageInitial, pointDevantLaCamera, type Passage } from "@/lib/passage-colibri";
import { poserLueur, texteLueur } from "./lueur-colibri";
import { CENTZON_COUNT, CENTZON_SPEC, makeStarField, throwFactor } from "@/lib/centzon-stars";
import { centzonStore } from "./centzon-store";
import { markTrace } from "../traces-store";
import { haloSurPapier } from "@/lib/reflet";
import { refletStore } from "./reflet-store";
import { addShaderModifier } from "./shader-patch";
import { useCurrentDirection } from "./use-current-direction";
import { useSceneRefs } from "./scene-refs-context";
import { alphaTraversee } from "./bascule-store";
import { colibriSonStore } from "./colibri-son-store";

/** La place a l'ecran de l'oiseau le plus proche, pour le bourdon (rien d'alloue par image). */
const projete = new Vector3();

/**
 * HuitzilinBirds (04/09, contre-chant du Sud). Cinq colibris, un par
 * espece (lib/huitzilin), sur le vrai modele Poly by Google
 * (public/models/hummingbird-poly.glb, CC BY 3.0, texture peinte). Le
 * modele n'a pas d'animation : les AILES sont battues par le shader (les
 * sommets des ailes tournent autour de l'epaule, ~14 battements/s, un
 * flou de battement plus qu'un mouvement lisible, comme en vrai), et la
 * COULEUR d'espece est une rotation de teinte de la texture. Ils vivent
 * dans le ciel du Sud en continu : stationnaire vibrant, fleche,
 * stationnaire ; haut la nuit vers les etoiles, bas a midi vers les
 * fleurs. Sud seulement, fondu par direction, reduced-motion = pas de
 * battement d'ailes ni de vibration.
 *
 * Repere du modele : le corps va de la queue (0, 0, -1.1) au bec
 * (0, 1.75, 1.05), donc incline vers le haut ; on le redresse de -42 deg
 * autour de X pour que le bec pointe +z (l'avant), avec un leger cabre.
 */

const MODEL_PATH = "/models/hummingbird-poly.glb";
const BASE_SCALE = 0.06; // 0.22 -> 0.08 -> 0.06 (05/09, Sylvain : « trop gros, c est tout petit normalement », puis « encore un peu grand »)
const MODEL_PITCH = 0.68; // rad, redresse le corps : +atan(0.63/0.78), le bec vient a l horizontale (05/09, retour Sylvain « ils volent a la verticale » : le signe etait inverse)
const FLAP_HZ = 14;
const FLAP_AMPLITUDE = 0.75; // rad

const HALO_COLOR = new Color("#ff7a2a"); // meme teinte que les braises (copal-braziers.tsx) : chaude et restreinte, pas l'arc-en-ciel par espece.


// Pas de preload au niveau module (08/09) : monte au Sud seulement.

type U = { value: number };
/** uLumiere, uAssombrir : la lumiere propre de nuit, ce qui reste de l'assombrissement du passage (lumiereDesColibris). */
type BirdUniforms = { uTime: U; uFlap: U; uHue: U; uSat: U; uPhase: U; uEclat: U; uLumiere: U; uAssombrir: U };

function makeMaterial(base: MeshStandardMaterial, uniforms: BirdUniforms): MeshStandardMaterial {
  const mat = base.clone();
  mat.name = "huitzilin";
  addShaderModifier(mat, (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uFlap = uniforms.uFlap;
    shader.uniforms.uHue = uniforms.uHue;
    shader.uniforms.uSat = uniforms.uSat;
    shader.uniforms.uPhase = uniforms.uPhase;
    shader.uniforms.uEclat = uniforms.uEclat;
    shader.uniforms.uLumiere = uniforms.uLumiere;
    shader.uniforms.uAssombrir = uniforms.uAssombrir;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uTime;
uniform float uFlap;
uniform float uPhase;
// Rotation d'un point autour d'un axe (Rodrigues).
vec3 hRotate(vec3 p, vec3 axis, float a) {
  float c = cos(a), s = sin(a);
  return p * c + cross(axis, p) * s + axis * dot(axis, p) * (1.0 - c);
}`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
{
  // Aile = sommets ecartes du corps (|x| > 0.28), epaule vers (±0.3, 0.75, -0.3),
  // axe de battement = axe du corps (queue -> bec).
  float w = smoothstep(0.24, 0.44, abs(position.x));
  if (w > 0.0) {
    vec3 shoulder = vec3(sign(position.x) * 0.3, 0.75, -0.3);
    vec3 axis = normalize(vec3(0.0, 0.63, 0.78));
    float a = sign(position.x) * uFlap * sin(uTime * ${(FLAP_HZ * Math.PI * 2).toFixed(3)} + uPhase);
    transformed = shoulder + hRotate(transformed - shoulder, axis, a * w);
  }
}`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uHue;
uniform float uSat;
uniform float uEclat;
uniform float uLumiere;
uniform float uAssombrir;
vec3 hHueShift(vec3 c, float h, float sat) {
  // Rotation de teinte dans l'espace YIQ, puis saturation.
  const vec3 k = vec3(0.57735);
  float cosA = cos(h), sinA = sin(h);
  vec3 r = c * cosA + cross(k, c) * sinA + k * dot(k, c) * (1.0 - cosA);
  float l = dot(r, vec3(0.299, 0.587, 0.114));
  return mix(vec3(l), r, sat);
}`
      )
      .replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb = hHueShift(diffuseColor.rgb, uHue, uSat);")
      .replace(
        "#include <emissivemap_fragment>",
        // Le passage, revise le 10/10 apres-midi (Sylvain : l'aplat
        // colore etait moche en gros plan, texture bas-poly exposee). Le
        // corps s'assombrit au lieu de s'eclaircir : il ne reste qu'une
        // silhouette sombre, jamais la peinture a plat. La couleur et la
        // chaleur viennent du halo (sprite), pas du mesh. uEclat = 0 hors
        // passage : rien ne change.
        // La nuit (30/12) : il brille de sa couleur, le passage ne l'assombrit plus.
        "#include <emissivemap_fragment>\nvec3 hCouleur = diffuseColor.rgb;\ndiffuseColor.rgb *= 1.0 - uEclat * uAssombrir;\ntotalEmissiveRadiance += hCouleur * uLumiere;"
      );
  });
  mat.customProgramCacheKey = () => "huitzilin";
  return mat;
}

export default function HuitzilinBirds() {
  const groupRef = useRef<Group>(null);
  const direction = useCurrentDirection();
  const sceneRefs = useSceneRefs();
  const { scene } = useGLTF(MODEL_PATH);
  const lueur = useMemo(() => texteLueur(), []);
  const haloMaterial = useMemo(
    () => new SpriteMaterial({ map: lueur, color: HALO_COLOR, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, fog: false }),
    [lueur]
  );
  const blendRef = useRef(direction === "turquoise" ? 1 : 0);
  const statesRef = useRef<BirdState[]>(HUITZILIN_SPECIES.map((_, i) => initialBird(11 + i * 17, HUITZILIN_SPEC)));
  const birdsRef = useRef<Mesh[]>([]);
  // Le meme champ d'etoiles que CentzonStars (meme graine) : les colibris
  // choisissent leurs proies dedans.
  const stars = useMemo(() => makeStarField(400), []);
  const arrivedAtRef = useRef<number | null>(null);
  const preyPick = useRef(0);
  // Le passage (10/10, lib/passage-colibri) : une fois par montage au Sud.
  const passageRef = useRef<Passage>(passageInitial());
  const eclatRef = useRef(0);
  const scratch = useMemo(
    () => ({
      q: new Quaternion(),
      qy: new Quaternion(),
      qx: new Quaternion(),
      qm: new Quaternion(),
      axisY: new Vector3(0, 1, 0),
      axisX: new Vector3(1, 0, 0),
      fwd: new Vector3(),
      vel: new Vector3(),
      // Objets plats reutilises pour la lib du passage (rien d'alloue par image).
      camPos: { x: 0, y: 0, z: 0 },
      camQ: { x: 0, y: 0, z: 0, w: 1 },
      obs: { declenche: undefined as number | undefined, mode: "hover" as "hover" | "dart", visite: null as Vec3 | null, justKilled: null as number | null },
    }),
    []
  );

  // Un mesh par oiseau : meme geometrie, materiau clone avec ses uniforms
  // (teinte d'espece, phase de battement).
  const birds = useMemo(() => {
    let source: Mesh | null = null;
    scene.traverse((c) => {
      if (!source && (c as Mesh).isMesh) source = c as Mesh;
    });
    if (!source) return [];
    const src = source as Mesh;
    const base = src.material as MeshStandardMaterial;
    return HUITZILIN_SPECIES.map((sp, i) => {
      const uniforms: BirdUniforms = { uTime: { value: 0 }, uFlap: { value: FLAP_AMPLITUDE }, uHue: { value: (sp.hueShift * Math.PI) / 180 }, uSat: { value: sp.saturation }, uPhase: { value: i * 1.3 }, uEclat: { value: 0 }, uLumiere: { value: 0 }, uAssombrir: { value: 1 } };
      const mesh = new Mesh(src.geometry, makeMaterial(base, uniforms));
      mesh.frustumCulled = false;
      mesh.userData.uniforms = uniforms;
      mesh.userData.prevPos = new Vector3();
      mesh.userData.aPrev = false;
      mesh.userData.scale = BASE_SCALE * sp.scale;
      const halo = new Sprite(haloMaterial.clone());
      halo.scale.setScalar(LUEUR.echelle);
      halo.raycast = () => null;
      halo.visible = false;
      // IL NE RECOMPOSE SA MATRICE QUE QUAND IL BOUGE (28/10, oracle
      // decor-fige). Un halo par oiseau, cinq, invisibles tant qu'aucun
      // passage n'a lieu -- et `matrixAutoUpdate` etant vrai par defaut,
      // ils la recomposaient a chaque image quand meme : le motif exact du
      // rouge du 17/09, du decor invisible que personne ne regarde.
      // Le piege de lib/freeze-decor s'applique : fige, il ne suivrait plus
      // l'oiseau, d'ou l'`updateMatrix()` explicite dans useFrame, la ou on
      // ecrit sa position. Il suit toujours son parent, donc la boussole.
      halo.matrixAutoUpdate = false;
      halo.updateMatrix();
      mesh.userData.halo = halo;
      return mesh;
    });
  }, [scene, haloMaterial]);

  useEffect(() => {
    birdsRef.current = birds;
    const g = groupRef.current;
    if (!g) return;
    for (const b of birds) {
      g.add(b);
      g.add(b.userData.halo as Sprite);
    }
    return () => {
      for (const b of birds) {
        g.remove(b);
        g.remove(b.userData.halo as Sprite);
      }
    };
  }, [birds]);
  useEffect(() => () => haloMaterial.dispose(), [haloMaterial]);
  useEffect(() => () => lueur.dispose(), [lueur]);
  // Hors du Sud, plus d'oiseau a entendre (le bourdon lit ce magasin).
  useEffect(() => () => {
    colibriSonStore.distance = Number.POSITIVE_INFINITY;
    colibriSonStore.vitesse = 0;
  }, []);

  useFrame((state, delta) => {
    const south = direction === "turquoise";
    blendRef.current += ((south ? 1 : 0) - blendRef.current) * alphaTraversee();
    const blend = blendRef.current;
    const nuit = lumiereDesColibris(refletStore.k);
    const g = groupRef.current;
    if (!g) return;
    g.visible = blend > 0.01;
    if (!g.visible) {
      arrivedAtRef.current = null;
      return;
    }
    const reduced = sceneRefs?.reducedMotionRef.current ?? false;
    const p = sceneRefs?.progressRef.current ?? 0;
    const dt = reduced ? 0 : Math.max(1e-3, Math.min(delta, 1 / 30));
    // Meme horloge d'arrivee que les etoiles (le voile tombe) : on ne chasse
    // pas une etoile qui n'est pas encore jetee.
    if (arrivedAtRef.current === null) {
      const loaded = typeof document !== "undefined" && document.documentElement.getAttribute("data-loaded") === "true";
      if (loaded) arrivedAtRef.current = state.clock.elapsedTime + 0.5;
    }
    const sinceArrival = arrivedAtRef.current === null ? -1 : state.clock.elapsedTime - arrivedAtRef.current;
    // Une proie : une etoile encore vivante (ni prise, ni eteinte par le
    // scroll), deja jetee dans le ciel, devant la camera (z < 0) et pas trop
    // haute (un colibri ne monte pas au zenith). Tant que la nuit dure
    // (p < 0.7) ; au midi il n'y a plus rien a chasser.
    const pickPrey = (): Prey | null => {
      if (p > 0.7) return null;
      for (let tries = 0; tries < 24; tries++) {
        preyPick.current = (preyPick.current * 1103515245 + 12345) & 0x7fffffff;
        const i = preyPick.current % CENTZON_COUNT;
        const s = stars[i];
        if (centzonStore.killedAt[i] >= 0) continue;
        if (p - s.deathAt >= 0) continue;
        if (throwFactor(s, sinceArrival) < 1) continue;
        if (s.dir.z > -0.2 || s.dir.y > 0.6 || s.dir.y < 0.1) continue;
        return { index: i, dir: s.dir };
      }
      return null;
    };
    const { q, qy, qx, qm, axisY, axisX } = scratch;
    qm.setFromAxisAngle(axisX, MODEL_PITCH);
    // LE PASSAGE (10/10, lib/passage-colibri) : quand, qui, ou. La camera est
    // recopiee dans des objets plats du scratch (rien d'alloue ici ; les libs
    // pures allouent, comme stepBird, c'est leur role).
    const cam = state.camera as PerspectiveCamera;
    const { camPos, camQ } = scratch;
    camPos.x = cam.position.x;
    camPos.y = cam.position.y;
    camPos.z = cam.position.z;
    camQ.x = cam.quaternion.x;
    camQ.y = cam.quaternion.y;
    camQ.z = cam.quaternion.z;
    camQ.w = cam.quaternion.w;
    // La place dans le cadre depend de la focale et du ratio (telephone :
    // cadre etroit, le point se resserre).
    const fov = cam.isPerspectiveCamera ? cam.fov : 45;
    const aspect = cam.isPerspectiveCamera ? cam.aspect : 1.6;
    let declenche: number | undefined;
    if (dt > 0 && doitDeclencher(passageRef.current, sinceArrival, p)) {
      const i = oiseauLePlusProche(statesRef.current, camPos);
      if (i >= 0) {
        statesRef.current[i] = commencerVisite(statesRef.current[i], pointDevantLaCamera(camPos, camQ, fov, aspect, PASSAGE), PASSAGE.tenue);
        declenche = i;
      }
    }
    const visiteur = passageRef.current.oiseau;
    if (visiteur !== null && statesRef.current[visiteur].visite !== null) {
      // Le point suit la camera (parallaxe, scroll) : il reste devant l'oeil.
      statesRef.current[visiteur] = suivreVisite(statesRef.current[visiteur], pointDevantLaCamera(camPos, camQ, fov, aspect, PASSAGE));
    }
    let plusProche = Number.POSITIVE_INFINITY;
    let iProche = -1;
    for (let i = 0; i < birds.length; i++) {
      const mesh = birds[i];
      const s = (statesRef.current[i] = dt > 0 ? stepBird(statesRef.current[i], dt, p, HUITZILIN_SPEC, pickPrey) : statesRef.current[i]);
      // Le geste du mythe : a l'arrivee de sa fleche, l'etoile visee tombe.
      if (s.justKilled !== null && centzonStore.killedAt[s.justKilled] < 0) {
        centzonStore.killedAt[s.justKilled] = state.clock.elapsedTime;
        markTrace("huitzilin-catch"); // une trace : un colibri a pris une etoile
      }
      // L'etat du passage avance avec ce que fait l'oiseau du passage.
      if (declenche === i || passageRef.current.oiseau === i) {
        const obs = scratch.obs;
        obs.declenche = declenche === i ? i : undefined;
        obs.mode = s.mode;
        obs.visite = s.visite;
        obs.justKilled = s.justKilled;
        const suivant = avancerPassage(passageRef.current, obs);
        if (suivant !== passageRef.current) {
          passageRef.current = suivant;
          // Sonde pour la capture (.scratch/passage-colibri.mjs), meme motif
          // que __huitzilinForward : une chaine, sans cout.
          if (typeof window !== "undefined") (window as unknown as { __huitzilinPassage?: string }).__huitzilinPassage = suivant.etat;
        }
      }
      mesh.position.set(s.x, s.y, s.z);
      const dCam = mesh.position.distanceTo(cam.position);
      if (dCam < plusProche) {
        plusProche = dCam;
        iProche = i;
      }
      // Le modele regarde +z : cap = rotation autour de Y telle que +z -> tangente.
      const d = birdTangent(s);
      const yaw = Math.atan2(d.x, d.z);
      q.copy(qy.setFromAxisAngle(axisY, yaw)).multiply(qx.setFromAxisAngle(axisX, -s.pitch)).multiply(qm);
      mesh.quaternion.copy(q);
      mesh.scale.setScalar(mesh.userData.scale as number);
      // Verification (05/09, Sylvain : « verifie que les colibris ne volent
      // pas en arriere ») : produit scalaire entre l'avant du modele (+z
      // local -> monde) et la vitesse ; > 0 = il vole bec devant. Lu par
      // Playwright via window.__huitzilinForward, sans cout notable.
      if (typeof window !== "undefined" && s.mode === "dart") {
        const prev = mesh.userData.prevPos as Vector3;
        if (mesh.userData.aPrev) {
          const fwd = scratch.fwd.set(0, 0, 1).applyQuaternion(mesh.quaternion);
          const vel = scratch.vel.copy(mesh.position).sub(prev);
          const dbg = ((window as unknown as { __huitzilinForward?: number[] }).__huitzilinForward ??= []);
          dbg[i] = vel.lengthSq() > 1e-8 ? fwd.dot(vel.normalize()) : 0;
        }
        prev.copy(mesh.position);
        mesh.userData.aPrev = true;
      }
      const u = mesh.userData.uniforms as BirdUniforms;
      u.uTime.value = state.clock.elapsedTime;
      u.uFlap.value = reduced ? 0 : FLAP_AMPLITUDE;
      u.uLumiere.value = nuit.emission;
      u.uAssombrir.value = nuit.assombrir;
      // L'eclat ne concerne que l'oiseau du passage ; lisse (0,15 par image
      // a 60 Hz, ~0,5 s), visible en venant et en tenant, eteint en partant.
      // Assombrit le corps (uEclat, shader) ET pilote l'opacite du halo
      // (meme courbe : revision du 10/10 apres-midi, docs/superpowers/specs).
      const halo = mesh.userData.halo as Sprite;
      if (passageRef.current.oiseau === i) {
        eclatRef.current += (cibleEclat(passageRef.current.etat) - eclatRef.current) * 0.15;
        u.uEclat.value = eclatRef.current;
        // Additif, il brulait le papier (F4c, 11/12) : rien en face claire.
        const chaleur = eclatRef.current * blend * haloSurPapier(refletStore.k) * LUEUR.part;
        halo.visible = chaleur > 0.01;
        halo.position.copy(mesh.position);
        // Sa matrice est figee (voir sa creation) : elle ne se recompose
        // que la, quand il suit l'oiseau du passage.
        halo.scale.setScalar(LUEUR.echelle);
        halo.updateMatrix();
        (halo.material as SpriteMaterial).opacity = chaleur;
      } else if (nuit.lueur * blend > 0.01) {
        poserLueur(halo, mesh.position, NUIT_COLIBRI.echelleLueur, nuit.lueur * blend); // la nuit, chaque oiseau (30/12)
      } else if (halo.visible) {
        halo.visible = false;
      }
      const mat = mesh.material as MeshStandardMaterial;
      // Toujours transparent (11/09) : basculer `transparent` change la cle
      // du programme (le bit opaque), et three recompilait les oiseaux a la
      // fin de chaque fondu, 300 ms de gel en plein voyage cardinal.
      if (!mat.transparent) mat.transparent = true;
      mat.opacity = blend;
    }
    // LE BOURDON (13/12, DA-1, lib/bourdon-colibri) : la distance, la vitesse
    // vers l'objectif et la place a l'ecran de l'oiseau le plus proche.
    const son = colibriSonStore;
    const precedente = son.distance;
    son.distance = blend > 0.5 && iProche >= 0 ? plusProche : Number.POSITIVE_INFINITY;
    son.vitesse = dt > 0 && Number.isFinite(precedente) && Number.isFinite(son.distance) ? (precedente - son.distance) / dt : 0;
    if (iProche >= 0) son.xEcran = projete.copy(birds[iProche].position).project(cam).x;
  });

  return <group ref={groupRef} visible={false} />;
}
