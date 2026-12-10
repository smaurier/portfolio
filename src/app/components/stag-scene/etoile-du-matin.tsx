/* eslint-disable react-hooks/immutability -- pattern gamedev r3f useFrame : mutation d objets three a 60 fps (meme precedent que sun-beam). */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, CanvasTexture, Color, Sprite, SpriteMaterial } from "three";
import { EST_ARC, eastDay, morningStarDirection } from "@/lib/est-arc";
import { eclatEtoile, eclatLisere } from "@/lib/etoile-du-matin";
import { useTheme } from "../theme-store";
import { useSceneRefs } from "./scene-refs-context";

/**
 * L'ETOILE DU MATIN ET LA CEINTURE DE VENUS (10/12, PH1, lib/etoile-du-matin).
 * Deux sprites additifs poses a distance fixe de la camera, comme un ciel a
 * l'infini. Monte a l'Est seulement (scene-content).
 *
 * Mesure du 10/12 : a l'arrivee, la camera de l'Est regarde plein ouest
 * (azimut -180) et ne fait face au soleil (18) que vers 55 % de la page.
 * Le ciel noir de l'arrivee est donc le ciel OPPOSE a l'aube. Avant le lever,
 * c'est la que le ciel porte une bande rose au-dessus de l'horizon : la
 * ceinture de Venus (l'arche anticrepusculaire), un vrai phenomene, et qui
 * porte le nom de l'etoile du matin. Le liseré y est, a l'antisolaire.
 * Venus elle-meme reste a sa place, celle d'ou partent les dards : on la
 * voit quand le regard se tourne vers l'aube.
 */
const DISTANCE = 16.5;
/** Au-dessus des sommets vus depuis l'arrivee. */
const ELEVATION_LISERE_DEG = 2;

/** Un point doux, cuit une fois. */
function texturePoint(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.18, "rgba(255,255,255,0.85)");
  r.addColorStop(0.45, "rgba(255,255,255,0.18)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

export default function EtoileDuMatin() {
  const refs = useSceneRefs();
  const face = useTheme();
  const faceRef = useRef(face);
  useEffect(() => {
    faceRef.current = face;
  }, [face]);

  const { etoile, lisere, texture } = useMemo(() => {
    const texture = texturePoint();
    const faire = (nom: string, couleur: string, ordre: number) => {
      const s = new Sprite(new SpriteMaterial({ map: texture, color: new Color(couleur), transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, fog: false }));
      s.name = nom;
      s.raycast = () => null;
      s.renderOrder = ordre;
      s.visible = false;
      return s;
    };
    const etoile = faire("EtoileDuMatin", "#fff2d4", 7);
    etoile.scale.setScalar(0.55);
    const lisere = faire("LisereAube", "#b97f8c", 6);
    lisere.scale.set(DISTANCE * 1.9, DISTANCE * 0.16, 1);
    return { etoile, lisere, texture };
  }, []);
  useEffect(
    () => () => {
      texture.dispose();
      etoile.material.dispose();
      lisere.material.dispose();
    },
    [texture, etoile, lisere],
  );

  const directions = useMemo(() => {
    const v = morningStarDirection();
    // L'antisolaire : a l'oppose du soleil qui va se lever.
    const az = ((EST_ARC.sunAzimuthDeg + 180) * Math.PI) / 180, el = (ELEVATION_LISERE_DEG * Math.PI) / 180;
    return { venus: v, aube: { x: Math.sin(az) * Math.cos(el), y: Math.sin(el), z: Math.cos(az) * Math.cos(el) } };
  }, []);

  useFrame((state) => {
    const jour = eastDay(refs?.progressRef.current ?? 0);
    const reduit = refs?.reducedMotionRef.current ?? false;
    const cam = state.camera.position;
    const a = eclatEtoile(jour, faceRef.current, state.clock.elapsedTime, reduit);
    etoile.material.opacity = a;
    etoile.visible = a > 0.01;
    etoile.position.set(cam.x + directions.venus.x * DISTANCE, cam.y + directions.venus.y * DISTANCE, cam.z + directions.venus.z * DISTANCE);
    const b = eclatLisere(jour, faceRef.current);
    lisere.material.opacity = b;
    lisere.visible = b > 0.01;
    lisere.position.set(cam.x + directions.aube.x * DISTANCE, cam.y + directions.aube.y * DISTANCE, cam.z + directions.aube.z * DISTANCE);
  });

  return (
    <>
      <primitive object={lisere} />
      <primitive object={etoile} />
    </>
  );
}
