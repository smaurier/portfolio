/* eslint-disable react-hooks/immutability -- pattern gamedev r3f useFrame : mutation des geometries de rubans 60 fps, legitime en 3D. */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, DataTexture, DoubleSide, LinearFilter, MeshStandardMaterial, RGBAFormat, SRGBColorSpace, UnsignedByteType, Vector3, type Object3D, type Group, type Mesh, type SkinnedMesh } from "three";
import { bakeAmate } from "@/lib/amate-texture";
import { createStrip, stepStrip, type Strip, type StripOptions } from "@/lib/paper-strip";
import { createRibbonGeometry, updateRibbon } from "./ribbon-geometry";
import { useCurrentDirection } from "./use-current-direction";
import { useSceneRefs } from "./scene-refs-context";

/**
 * AmateStrips (02/09, Nord). Des bandelettes de papier amate accrochees
 * aux bois et sur le dos du cerf, qui flottent dans le vent d'obsidienne.
 * Mythologie (Itzehecayan) : les morts etaient enterres avec des
 * vetements de papier pour se proteger du vent qui coupe : ces
 * bandelettes sont la protection du cerf, et l'alternative aux lianes
 * propre au Mictlan (retour Sylvain 02/09).
 *
 * Simulation : chaines Verlet (lib/paper-strip.ts, testee), epinglees a
 * des sommets de la peau du cerf (lus chaque frame), gravite legere, meme
 * vent que les lames (Est -> Ouest) avec rafales et turbulence par
 * bandelette. Rendu : un ruban par bandelette (2 sommets par point,
 * geometrie mise a jour chaque frame), papier creme mat qui prend la
 * lumiere violette. Nord seulement (fondu d'opacite), vent nul en
 * reduced-motion (elles pendent, immobiles).
 */

const POINTS = 9;
const WIDTH = 0.09;
/** Texture d'amate (04/09, retour Sylvain "on dirait un vulgaire papier
 * blanc") : papier d'ecorce battue, fibres, taches, bords effiloches,
 * gouttes de hule. Une seule texture partagee en BANDES horizontales, une
 * bande par bandelette (graine differente), cf lib/amate-texture. */
const TEX_W = 256;
const BAND_H = 32;
/** LE PAPIER DES BANDELETTES, CUIT UNE SEULE FOIS (14/09).
 *
 * Profil de Contact, telephone, processeur ralenti : 27 % du temps passait
 * dans le generateur de papier (hash, noise, amatePattern). Ce n'etait pas
 * une boucle par image, c'etait CETTE cuisson : 256 x 32 par bandelette,
 * soit pres de cinquante mille pixels et plus d'un million de tirages de
 * hachage, refaits a chaque montage du composant, donc a chaque passage de
 * page. Sur un telephone, cela bloque le fil principal en pleine scene.
 *
 * Deux remedes, sans rien changer a l'image : la texture est gardee au
 * niveau du module (elle est la meme pour tout le monde, elle ne depend
 * d'aucune prop), et sur petit ecran elle est cuite en demi-resolution,
 * ce qui divise le travail par quatre pour une bande de neuf centimetres
 * de large vue a deux metres. */
let textureAmatePartagee: DataTexture | null = null;
function textureAmate(): DataTexture {
  if (textureAmatePartagee) return textureAmatePartagee;
  const petit = typeof window !== "undefined" && window.matchMedia("(max-width: 900px)").matches;
  const w = petit ? TEX_W / 2 : TEX_W;
  const h = petit ? BAND_H / 2 : BAND_H;
  const data = new Uint8Array(w * h * ANCHORS.length * 4);
  for (let i = 0; i < ANCHORS.length; i++) data.set(bakeAmate(w, h, 11 + i * 3), i * w * h * 4);
  const t = new DataTexture(data, w, h * ANCHORS.length, RGBAFormat, UnsignedByteType);
  t.colorSpace = SRGBColorSpace;
  t.minFilter = LinearFilter;
  t.magFilter = LinearFilter;
  t.needsUpdate = true;
  textureAmatePartagee = t;
  return t;
}
/** LES BANDELETTES SONT NOUEES A LA PEAU (29/12, #284, DA-14). Elles
 * etaient epinglees a un os PLUS un decalage pose dans le monde, regle sur
 * le cerf vu de dos : deja au repos, l'ancre flottait de 5 a 31 cm de la
 * peau, et quand le cerf broutait, une bande pendait dans le vide devant
 * lui, droite comme un piquet plante. Chaque ancre est desormais UN SOMMET
 * du maillage (le geste des accessoires sur un personnage anime) : la
 * pointe d'un bois (maille rigide sous l'os de la tete) ou le haut d'un
 * flanc (maille skinnee, `getVertexPosition`). Sommets choisis le 29/12 au
 * plus pres des intentions du 02/09 : aux pointes des bois, de part et
 * d'autre de la tete ; sur le haut des flancs, pour pendre le long du corps.
 * Et plus courtes, recoupees a la silhouette (reco du 28/12). */
const ANCHORS: { mesh: "Stag_Horns" | "Stag_2"; vertex: number; length: number }[] = [
  { mesh: "Stag_Horns", vertex: 333, length: 0.42 }, // pointe avant du bois gauche
  { mesh: "Stag_Horns", vertex: 1889, length: 0.4 }, // pointe avant du bois droit
  { mesh: "Stag_Horns", vertex: 547, length: 0.34 }, // andouiller arriere gauche
  { mesh: "Stag_Horns", vertex: 2160, length: 0.34 }, // andouiller arriere droit
  { mesh: "Stag_2", vertex: 1804, length: 0.38 }, // haut du flanc droit, milieu du dos
  { mesh: "Stag_2", vertex: 270, length: 0.36 }, // haut du flanc gauche, croupe
  { mesh: "Stag_2", vertex: 1736, length: 0.34 }, // haut du flanc droit, garrot
];
const WIND_BASE = { x: -1.8, y: 0.05, z: 0.4 };
/** Papier : pend franchement (gravite 5 au lieu de 3.5 par defaut), le
 * vent le souleve sans l'emporter. Le battement (lib/paper-strip) fait
 * courir une onde le long de la bande : sans lui, une chaine dans un vent
 * uniforme se fige en droite. Le tronc, une capsule de la croupe (os Back)
 * au garrot (Neck1), mesuree sur la peau le 29/12 (demi-largeur 0,21) : les
 * bandes du dos s'y posent au lieu de le traverser. */
const GRAVITY = 5;
const FLUTTER = { amplitude: 6, frequency: 1.3, waves: 1.2 };
const TRUNK_RADIUS = 0.22;
/** La bande s'effile du noeud au bout : un papier, pas une latte. */
const taper = (u: number) => WIDTH * (1 - 0.4 * u);
const LOOKUP_EVERY = 60;

type Skin = { horns: Mesh; body: SkinnedMesh; back: Object3D; neck: Object3D };
type Ribbon = {
  strip: Strip;
  geometry: BufferGeometry;
  anchor: (typeof ANCHORS)[number];
  phase: number;
  options: { gravity: number; flutter: NonNullable<StripOptions["flutter"]>; collider: NonNullable<StripOptions["collider"]> };
};

export default function AmateStrips() {
  const direction = useCurrentDirection();
  const sceneRefs = useSceneRefs();
  const fadeRef = useRef(direction === "obsidienne" ? 1 : 0);
  const lookupRef = useRef(0);
  const skinRef = useRef<Skin | null>(null);
  const anchorPos = useMemo(() => new Vector3(), []);
  const trunk = useMemo(() => ({ a: new Vector3(), b: new Vector3(), radius: TRUNK_RADIUS }), []);

  const texture = useMemo(() => textureAmate(), []);
  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        map: texture,
        // Les bords effiloches viennent de l'alpha de la texture ; le seuil
        // coupe net les franges sans halo.
        alphaTest: 0.2,
        roughness: 1,
        metalness: 0,
        side: DoubleSide,
        transparent: true,
        opacity: 0,
        // UNE SEULE PASSE (11/09). three rend un materiau transparent double
        // face en deux passes et pose material.needsUpdate a CHACUNE : sept
        // rubans, quatorze recherches de programme par image, sur les cinq
        // pages, c'etait le getParameters a 38 ms/s du profil de Contact, la
        // derniere cause qu'on n'avait pas trouvee. Meme garde que
        // cursor-reveal et les rubans des Cihuateteo.
        forceSinglePass: true,
      }),
    [texture]
  );
  // Et rien n'est rendu hors du Nord : sept maillages a opacite zero
  // coutaient encore leurs appels de rendu sur les quatre autres pages.
  const groupRef = useRef<Group>(null);
  const ribbons = useMemo<Ribbon[]>(
    () =>
      ANCHORS.map((anchor, i) => {
        const strip = createStrip(POINTS, anchor.length, { x: 0, y: 1.5, z: 0 });
        // UV : u le long de la bandelette (le sens des fibres), v en travers
        // dans la bande de texture propre a cette bandelette (ribbon-geometry).
        const geometry = createRibbonGeometry(POINTS, [(i + 0.02) / ANCHORS.length, (i + 0.98) / ANCHORS.length]);
        const phase = i * 1.7;
        return { strip, geometry, anchor, phase, options: { gravity: GRAVITY, flutter: { ...FLUTTER, time: 0, phase }, collider: trunk } };
      }),
    [trunk]
  );
  // La texture n'est PAS liberee ici (14/09) : elle est partagee au niveau
  // du module et resservie au prochain montage. La detruire couterait une
  // cuisson complete a chaque passage de page, ce qu'on vient justement
  // de supprimer.
  useEffect(() => () => { for (const r of ribbons) r.geometry.dispose(); material.dispose(); }, [ribbons, material]);

  useFrame((state, delta) => {
    const reduced = sceneRefs?.reducedMotionRef.current ?? false;
    const target = direction === "obsidienne" ? 1 : 0;
    fadeRef.current = reduced ? target : fadeRef.current + (target - fadeRef.current) * 0.05;
    material.opacity = fadeRef.current * 0.92;
    if (groupRef.current) groupRef.current.visible = fadeRef.current >= 0.01;
    if (fadeRef.current < 0.01) return;

    // Le cerf (arrive par Suspense) : recherche espacee tant qu'absent.
    if (!skinRef.current && lookupRef.current++ % LOOKUP_EVERY === 0) {
      const horns = state.scene.getObjectByName("Stag_Horns") as Mesh | undefined;
      const body = state.scene.getObjectByName("Stag_2") as SkinnedMesh | undefined;
      const back = body?.skeleton?.getBoneByName("Back");
      const neck = body?.skeleton?.getBoneByName("Neck1");
      if (horns?.isMesh && body?.isSkinnedMesh && back && neck) skinRef.current = { horns, body, back, neck };
    }
    const skin = skinRef.current;
    if (!skin) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 1 / 30);
    const gust = 1 + 0.45 * Math.sin(t * 0.7) + 0.25 * Math.sin(t * 1.9 + 1.3);
    skin.back.getWorldPosition(trunk.a);
    skin.neck.getWorldPosition(trunk.b);

    for (const r of ribbons) {
      if (r.anchor.mesh === "Stag_2") skin.body.getVertexPosition(r.anchor.vertex, anchorPos);
      else anchorPos.fromBufferAttribute(skin.horns.geometry.attributes.position, r.anchor.vertex);
      (r.anchor.mesh === "Stag_2" ? skin.body : skin.horns).localToWorld(anchorPos);
      r.options.flutter.time = t;
      r.options.flutter.amplitude = reduced ? 0 : FLUTTER.amplitude * gust;
      const wind = reduced
        ? { x: 0, y: 0, z: 0 }
        : {
            x: WIND_BASE.x * gust + Math.sin(t * 2.3 + r.phase) * 0.6,
            y: WIND_BASE.y * gust + Math.sin(t * 3.1 + r.phase * 2) * 0.5,
            z: WIND_BASE.z * gust + Math.cos(t * 1.7 + r.phase) * 0.7,
          };
      stepStrip(r.strip, dt, { x: anchorPos.x, y: anchorPos.y, z: anchorPos.z }, wind, r.options);

      updateRibbon(r.geometry, r.strip, taper);
    }
  });

  return (
    <group ref={groupRef}>
      {ribbons.map((r, i) => (
        <mesh key={i} geometry={r.geometry} material={material} frustumCulled={false} raycast={() => null} />
      ))}
    </group>
  );
}
