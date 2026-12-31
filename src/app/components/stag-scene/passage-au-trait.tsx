"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { vuDeFace } from "@/lib/trait/calage";
import { DUREE_TRAIT, phasesDuRetour, phasesDuTrait, type Phases } from "@/lib/trait/passage";
import type { Lumiere } from "@/lib/trait/pinceau";
import { lacherLeCalage, poserLeCalage } from "./calage-store";
import { rendrePasses } from "./passes-du-trait";
import { SHADERS_WARM_EVENT, WARMUP_FALLBACK_MS } from "./shader-warmup";
import { tirerLeTrait } from "./travail-du-trait";
import styles from "./scene-stage.module.css";

/**
 * DE LA SCENE A LA PLANCHE PAR LE TRAIT (30/12/2026), cote composant. Un seul
 * quad WebGL au-dessus de la planche qui arrive : la derniere image de la
 * scene (en pause, son tampon est conserve), le papier et sa fibre, le trait
 * du pinceau tire des passes de la scene dans un worker. Ou l'encre a bu, le
 * quad devient transparent : c'est la vraie planche qu'on voit.
 *
 * La couleur se retire des le choix ; le trait a ATTENTE_TRAIT pour arriver,
 * sinon le passage se joue sans lui ; l'encre attend la planche (son premier
 * fichier), au plus ATTENTE_PLANCHE.
 *
 * AU RETOUR (sens « retour », 30/12) : la planche part quand la scene a
 * rendu. L'encre se retire tout de suite et decouvre le papier ; le trait,
 * tire de la scene revenue, s'y dessine quand il est la ; puis la couleur
 * revient, lue a chaque image sur la scene vivante : la fin tombe sur la 3D
 * qui reprend, sans saut.
 *
 * LE CERF CALE (31/12, lib/trait/calage) : a l'aller, les passes disent ou
 * est le cerf 3D ; la planche y pose le sien tant que le passage dure, et le
 * passage fini, l'emmene a sa place.
 *
 * DEPUIS LE TEXTE (`depuisPapier`, 30/12) : le meme retour, parti d'une
 * feuille vide. La page devient papier tout de suite ; quand la scene, qui se
 * monte dessous, a rendu (`pret`) ET chauffe ses programmes (ses modeles
 * restent caches jusque-la : sans cette attente, le trait ne trouvait que le
 * sol), son trait s'y dessine, puis sa couleur revient.
 */
const ATTENTE_TRAIT = 1500;
const ATTENTE_PLANCHE = 2000;
// Le jour, la lumiere vient du haut a gauche ; la nuit, du foyer, de face.
const LUMIERE_JOUR: Lumiere = [-0.55, 0.65, 0.52];
const LUMIERE_NUIT: Lumiere = [0, 0.2, 1];

const SOMMETS = `attribute vec2 a; varying vec2 v;
void main() { v = vec2(a.x * 0.5 + 0.5, 0.5 - a.y * 0.5); gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAGMENTS = `precision mediump float;
varying vec2 v;
uniform sampler2D u_couleur;
uniform sampler2D u_trait;
uniform sampler2D u_fibre;
uniform float u_retrait;
uniform float u_monte;
uniform float u_bu;
uniform float u_fibrePart;
uniform float u_fibrePx;
uniform vec2 u_px;
uniform vec3 u_papier;
uniform vec3 u_encre;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bruit(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
float nappe(vec2 p) { return 0.5 * bruit(p) + 0.3 * bruit(p * 2.03 + 7.0) + 0.2 * bruit(p * 4.01 + 3.0); }
void main() {
  vec2 px = v * u_px;
  float fib = texture2D(u_fibre, px / u_fibrePx).r;
  float mR = clamp(0.55 * smoothstep(0.25, 0.95, fib) + 0.45 * nappe(px / 240.0), 0.0, 1.0);
  float r = smoothstep(mR - 0.05, mR + 0.05, u_retrait * 1.1 - 0.05);
  vec3 papier = u_papier * mix(vec3(1.0), vec3(fib), u_fibrePart);
  vec3 c = mix(texture2D(u_couleur, v).rgb, papier, r);
  c = mix(c, u_encre, texture2D(u_trait, v).a * u_monte);
  float mE = nappe(px / 150.0 + 11.0);
  float a = 1.0 - smoothstep(mE - 0.06, mE + 0.06, u_bu * 1.12 - 0.06);
  gl_FragColor = vec4(c * a, a);
}`;

function couleurCss(nom: string, repli: [number, number, number]): [number, number, number] {
  const v = getComputedStyle(document.documentElement).getPropertyValue(nom).trim();
  const m = /^#([0-9a-f]{6})$/i.exec(v);
  if (!m) return repli;
  const n = parseInt(m[1], 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export default function PassageAuTrait({
  sens,
  finir,
  depuisPapier = false,
  pret = true,
}: {
  sens: "aller" | "retour";
  finir: () => void;
  depuisPapier?: boolean;
  /** La scene a rendu : on peut lire ses passes. */
  pret?: boolean;
}) {
  const toile = useRef<HTMLCanvasElement>(null);
  const pretRef = useRef(pret);
  useLayoutEffect(() => {
    pretRef.current = pret;
  }, [pret]);
  // Depuis le texte, la scene remontee chauffe ses programmes : on attend la fin
  // de la chauffe (le meme signal que le voile), au plus WARMUP_FALLBACK_MS.
  const chaudeRef = useRef(!depuisPapier);
  useEffect(() => {
    if (!depuisPapier) return;
    const chaude = () => (chaudeRef.current = true);
    window.addEventListener(SHADERS_WARM_EVENT, chaude);
    const garde = window.setTimeout(chaude, WARMUP_FALLBACK_MS);
    return () => {
      window.removeEventListener(SHADERS_WARM_EVENT, chaude);
      clearTimeout(garde);
    };
  }, [depuisPapier]);

  // Avant la premiere image : la planche est deja montee dessous.
  useLayoutEffect(() => {
    const el = toile.current;
    const scene = document.querySelector<HTMLCanvasElement>("[data-direction] canvas");
    const gl = el?.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!el || !gl || !scene) {
      finir();
      return;
    }
    const k = Math.min(window.devicePixelRatio || 1, 2);
    el.width = Math.max(1, Math.round(el.clientWidth * k));
    el.height = Math.max(1, Math.round(el.clientHeight * k));
    gl.viewport(0, 0, el.width, el.height);

    const nuance = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, nuance(gl.VERTEX_SHADER, SOMMETS));
    gl.attachShader(prog, nuance(gl.FRAGMENT_SHADER, FRAGMENTS));
    // Pas de lecture de l'etat du programme (docs/harnais.md, pilier 2) : un
    // programme qui ne se lie pas ne dessine rien, et la planche se voit dessous.
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const tampon = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = (nom: string) => gl.getUniformLocation(prog, nom);

    const texture = (unite: number, nom: string, repete: boolean) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unite);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const bord = repete ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, bord);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, bord);
      gl.uniform1i(u(nom), unite);
      return t;
    };
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    // La derniere image de la scene : son tampon est conserve (preserveDrawingBuffer).
    texture(0, "u_couleur", false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
    texture(1, "u_trait", false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, 1, 1, 0, gl.ALPHA, gl.UNSIGNED_BYTE, new Uint8Array([0]));
    texture(2, "u_fibre", true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    const fibre = new Image();
    fibre.onload = () => {
      gl.activeTexture(gl.TEXTURE2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fibre);
    };
    fibre.src = "/amatl/fibre.webp";

    const nuit = document.documentElement.getAttribute("data-theme") === "dark";
    gl.uniform3fv(u("u_papier"), nuit ? couleurCss("--amatl-papier-nuit", [0.12, 0.1, 0.18]) : couleurCss("--amatl-papier", [0.94, 0.89, 0.78]));
    gl.uniform3fv(u("u_encre"), nuit ? couleurCss("--amatl-trait-nuit", [0.91, 0.86, 0.75]) : couleurCss("--amatl-encre", [0.11, 0.07, 0.05]));
    gl.uniform1f(u("u_fibrePart"), nuit ? 0.35 : 0.55);
    gl.uniform1f(u("u_fibrePx"), 384 * k);
    gl.uniform2f(u("u_px"), el.width, el.height);
    gl.clearColor(0, 0, 0, 0);

    const dessiner = (p: Phases) => {
      gl.uniform1f(u("u_retrait"), p.retrait);
      gl.uniform1f(u("u_monte"), p.monte);
      gl.uniform1f(u("u_bu"), p.bu);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    el.dataset.phase = "attente";
    // A l'aller, la derniere image de la scene ; au retour, rien : la planche
    // dessous ; depuis le texte, une feuille vide.
    const DEPART_PAPIER = 0.44;
    dessiner(sens === "aller" ? { retrait: 0, monte: 0, bu: 0 } : depuisPapier ? { retrait: 1, monte: 0, bu: 0 } : { retrait: 1, monte: 1, bu: 1 });

    let arrete = false;
    let image = 0;
    // Le trait : en attente, pret (son encre est posee), ou sans (le passage se joue sans lui).
    const poserTrait = (etat: "pret" | "sans") => {
      if (!el.dataset.trait) el.dataset.trait = etat;
    };
    const plancheLa = () => !!document.querySelector("[data-amatl] svg.amatl-planche");
    const debut = performance.now();
    // Deux horloges : celle du retrait court toujours ; celle du trait attend
    // qu'il soit la pour le faire monter, et la planche pour que l'encre boive.
    let horlogeRetrait = 0;
    let horlogeTrait = depuisPapier ? DEPART_PAPIER * DUREE_TRAIT : 0;
    // Le trait a ATTENTE_TRAIT a partir du moment ou l'on peut lire les passes.
    let debutTrait = -1;
    let attente = 0;
    let dernier = debut;
    let pretDepuis = -1;
    const boucleRetour = (maintenant: number) => {
      if (arrete) return;
      const dt = Math.min(100, maintenant - dernier);
      dernier = maintenant;
      if (!el.dataset.trait && debutTrait >= 0 && maintenant - debutTrait > ATTENTE_TRAIT) poserTrait("sans");
      if (el.dataset.trait === "pret" && pretDepuis < 0) pretDepuis = maintenant;
      // L'encre se retire tout de suite ; la couleur attend que le trait soit la.
      if (!(horlogeTrait / DUREE_TRAIT >= 0.44 && !el.dataset.trait)) horlogeTrait += dt;
      const u = horlogeTrait / DUREE_TRAIT;
      const p = phasesDuRetour(u);
      if (p.retrait < 1) {
        gl.activeTexture(gl.TEXTURE0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
      }
      el.dataset.phase = p.bu > 0 ? "encre" : p.retrait >= 1 ? "trait" : "retrait";
      // Le trait arrive en se posant, pas d'un coup.
      const apparition = pretDepuis < 0 ? 0 : Math.min(1, (maintenant - pretDepuis) / 300);
      dessiner({ ...p, monte: p.monte * apparition });
      if (u >= 1) finir();
      else image = requestAnimationFrame(boucleRetour);
    };
    const boucle = (maintenant: number) => {
      if (arrete) return;
      const dt = Math.min(100, maintenant - dernier);
      dernier = maintenant;
      if (!el.dataset.trait && debutTrait >= 0 && maintenant - debutTrait > ATTENTE_TRAIT) poserTrait("sans");
      horlogeRetrait += dt;
      const avant = horlogeTrait / DUREE_TRAIT;
      if (avant >= 0.56 && !plancheLa() && attente < ATTENTE_PLANCHE) attente += dt;
      else if (!(avant >= 0.1 && !el.dataset.trait)) horlogeTrait += dt;
      const t = horlogeTrait / DUREE_TRAIT;
      const p = { ...phasesDuTrait(t), retrait: phasesDuTrait(Math.max(t, horlogeRetrait / DUREE_TRAIT)).retrait };
      el.dataset.phase = p.bu > 0 ? "encre" : p.retrait < 1 ? "retrait" : "trait";
      dessiner(p);
      if (t >= 1) {
        lacherLeCalage(maintenant);
        finir();
      } else image = requestAnimationFrame(boucle);
    };

    // Apres la premiere image peinte : les passes (rendues tout de suite, lues
    // sans bloquer), le trait dans le travailleur, et le passage commence.
    const lirePasses = () => {
      debutTrait = performance.now();
      void rendrePasses()
        .then((passes) => (passes ? tirerLeTrait(passes, nuit ? LUMIERE_NUIT : LUMIERE_JOUR, 4).then((encre) => ({ passes, encre })) : null))
        .then((r) => {
          if (arrete || el.dataset.trait) return;
          if (!r?.encre) return poserTrait("sans");
          if (sens === "aller" && r.passes.cerf) poserLeCalage(r.passes.cerf, vuDeFace(r.passes.cerf));
          gl.activeTexture(gl.TEXTURE1);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, r.passes.largeur, r.passes.hauteur, 0, gl.ALPHA, gl.UNSIGNED_BYTE, r.encre);
          let n = 0;
          for (let i = 0; i < r.encre.length; i++) if (r.encre[i] > 128) n++;
          poserTrait(n > 500 ? "pret" : "sans");
        });
    };
    // Les passes se lisent des que la scene a rendu (tout de suite, sauf
    // depuis le texte, ou elle se monte encore).
    // Apres la chauffe, quelques images : la direction montre ses modeles.
    let imagesChaudes = 0;
    const guetter = () => {
      if (arrete) return;
      if (pretRef.current && chaudeRef.current) imagesChaudes++;
      if (imagesChaudes > 4) lirePasses();
      else requestAnimationFrame(guetter);
    };
    image = requestAnimationFrame((maintenant) => {
      if (arrete) return;
      guetter();
      dernier = maintenant;
      image = requestAnimationFrame(sens === "aller" ? boucle : boucleRetour);
    });

    return () => {
      arrete = true;
      cancelAnimationFrame(image);
      lacherLeCalage(performance.now());
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [finir, sens, depuisPapier]);

  return <canvas ref={toile} className={styles.passageTrait} data-bascule={sens === "aller" ? "traits" : "traits-retour"} aria-hidden="true" />;
}
