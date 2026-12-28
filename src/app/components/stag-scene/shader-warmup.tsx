/* eslint-disable react-hooks/immutability -- pattern r3f : on accroche la capture au crochet onBeforeRender de la scene three, un objet mutable par nature (meme motif que les autres composants de scene). */
"use client";

import { useCallback, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { MATERIAL_SWEEP_EVERY, signatureMateriau } from "./shader-patch";
import { useCurrentDirection } from "./use-current-direction";
import type { DirectionKey } from "./direction-colors";
import { Texture, WebGLRenderTarget, type Material, type Object3D } from "three";
import { useSceneRefs } from "./scene-refs-context";
import { SONDE } from "@/lib/sonde";
import { creerSuiviAjouts } from "@/lib/ajouts-scene";
import { initialEnvironmentWarm, warmEnvironmentStep } from "./environment-warm";
import { noterImageLongue, useSondeProgrammesTardifs } from "./sonde-programmes-tardifs";
import { dernierDefilement } from "@/lib/profondeur-page";
import { estAttendu } from "@/lib/verite-pret";
import { oublierChauffe } from "./chauffe-store";
import { groupeEtVerdict } from "./chauffe-groupe";

/**
 * LA CHAUFFE DES SHADERS (11/09), au voile ET a chaque arrivee.
 *
 * three compile le programme d'un materiau la premiere fois qu'un objet
 * VISIBLE le rend, de facon synchrone : le fil principal attend l'edition
 * de liens du pilote. Mesure du 11/09 sur la production, bureau, agent
 * Chrome reel : au clic sur un lien cardinal, 1,8 s de gel vers Memoire,
 * 1,05 s vers le Centre, 2,6 s puis 1,6 s puis 1,4 s de Projets vers
 * Services ; au profil, `getProgramInfoLog` a 3,3 s. Trente-six programmes
 * nouveaux a l'arrivee sur Memoire.
 *
 * `compileAsync` de three r185 parcourt la scene en `traverse`, pas en
 * `traverseVisible` (verifie a la source) : il compile aussi ce qui est
 * cache, en parallele quand le pilote le permet. On l'appelle :
 *
 *  - au premier chargement, quand tout est charge (useProgress), et le
 *    voile (reveal-trigger) attend l'evenement avant de se lever ;
 *  - a CHAQUE changement de direction, quand les modeles de la nouvelle
 *    direction sont charges. Pendant ce temps, MountForDirection garde le
 *    sous-arbre de la direction invisible, et le cadre nepantla retient
 *    l'entree du contenu (cardinal-transition-context) : rien ne rend un
 *    programme froid.
 *
 * L'evenement porte la direction chauffee ; `getWarmDirection` la donne
 * a qui arrive apres coup.
 *
 * Ce qu'il ne peut pas faire : les variantes d'un AUTRE etat de rendu,
 * comme le reflet du Nord dans sa cible ; celles-la ont leur propre point
 * de chauffe (tezcatlStore.warmReflection).
 */
// Plus que la cadence des balayages de materiaux : chaque materiau a ete vu
// par le fondu de profondeur et la revelation au curseur avant qu'on
// compile, sinon on compilerait des variantes d'avant modification.
const FRAMES_AFTER_LOAD = MATERIAL_SWEEP_EVERY + 4;

/** Le voile et le cadre nepantla attendent cet evenement (detail.direction). */
export const SHADERS_WARM_EVENT = "nahual:shaders-warm";

/** Secours partage par ceux qui attendent la chauffe : jamais tenir le
 *  visiteur devant une porte fermee si un pilote refuse la compilation
 *  parallele ou si un modele n'arrive jamais. */
export const WARMUP_FALLBACK_MS = 4000;

let warmDirection: DirectionKey | null = null;

/** LES CHAUFFES ANNEXES : les simulateurs (ondes de l'eau, fluide des
 *  nappes) rendent dans leurs propres scenes, invisibles a `compile`. Ils
 *  s'enregistrent ici avec la liste de leurs pas de chauffe, un programme
 *  par pas ; la chauffe les joue en tranches apres les objets de la scene.
 *  Mesure du 11/09 : douze programmes annexes compilaient d'un bloc, 611 ms,
 *  a l'arrivee sur Memoire. */
type WarmSteps = () => Array<() => void>;
const warmers = new Set<WarmSteps>();

export function registerWarmer(steps: WarmSteps): () => void {
  warmers.add(steps);
  return () => {
    warmers.delete(steps);
  };
}

/** La derniere direction dont les programmes ont ete chauffes. */
export function getWarmDirection(): DirectionKey | null {
  return warmDirection;
}

type WithMaterial = Object3D & { material?: Material | Material[] };
type Programme = { isReady?: () => boolean };
/** Au-dela, on rend l'objet quand meme (pilote sans extension parallele,
 *  ou liaison qui ne repond jamais) : 4 s a 60 images par seconde. Compte
 *  en images de la chauffe, qui ne repartent pas a zero a chaque chargement
 *  (21/12 : le pre-montage relancait l'attente, 15 objets retenus pres de 14 s). */
const ATTENTE_MAX_FRAMES = 240;
/** Un ATTENDU ne retient pas son groupe au-dela : il revient avec lui, et
 *  son premier trace finit la liaison (ANGLE/D3D11 ne la conclut parfois
 *  qu'au trace, cf environment-warm). Sous le voile, ca ne se voit pas. */
const ATTENTE_GROUPE_IMAGES = 90;

/** Combien de programmes peuvent lier EN MEME TEMPS (16/09). Quatre : assez
 *  pour que la compilation parallele du pilote serve a quelque chose, assez
 *  peu pour qu'une restauration reste une petite tranche de travail par
 *  image. */
const EN_VOL_MAX = 4;

/** En dessous de ce repos depuis le dernier defilement, on ne compile pas. */
const REPOS_AVANT_CHAUFFE_MS = 220;
/** Mais on ne cede pas indefiniment : au-dela, on chauffe malgre tout. */
const PATIENCE_CHAUFFE_MS = 2500;

/** La couche ou l'on range un objet le temps de le compiler : aucune camera
 *  du site ne la regarde (la principale voit la couche 0, le miroir de
 *  l'eau la couche 3). */
export const COLD_LAYER = 31;

export default function ShaderWarmup() {
  const { gl, scene, camera } = useThree();
  const { progress, active, item, loaded, total } = useProgress();
  const direction = useCurrentDirection();
  const sceneRefs = useSceneRefs();
  // LA BONNE VARIANTE (11/09). Avec le post-traitement, la scene est rendue
  // dans une cible du compositeur, et three derive pour chaque programme la
  // variante en espace lineaire (`outputColorSpace` est dans la cle). Une
  // chauffe a l'ecran compile alors la variante ecran, jamais rendue :
  // mesure au bureau, neuf programmes lourds d'un coup, 1,9 s, a la premiere
  // image visible de chaque arrivee, malgre la chauffe. On compile donc sous
  // une cible de 1x1 quand le post-traitement est actif (mobile : a l'ecran).
  const cibleRef = useRef<WebGLRenderTarget | null>(null);
  useEffect(() => () => {
    cibleRef.current?.dispose();
    cibleRef.current = null;
  }, []);
  const framesRef = useRef(0);
  /** Les images de la chauffe depuis son montage, sans remise a zero. */
  const imagesRef = useRef(0);
  const readyRef = useRef(false);
  // Les objets deja vus (compiles ou en file), et la version de leurs
  // materiaux au moment de la compilation.
  const connusRef = useRef(new WeakSet<Object3D>());
  // Par materiau : ses objets porteurs, et sa version au dernier passage.
  const porteursRef = useRef(new Map<Material, Set<WithMaterial>>());
  /** Par materiau, sa signature au dernier passage : ce qui bouge quand son
   *  PROGRAMME doit etre refait, et pas la version, que le rendu incremente
   *  deux fois par image sur les materiaux deux passes (shader-patch). */
  const signaturesRef = useRef(new Map<Material, string>());
  // La file : les objets froids, ranges sur la couche froide en attendant
  // leur programme, avec leur masque de couches d'origine.
  const fileRef = useRef(new Map<WithMaterial, number>());
  /** Qui dit si un objet a pu apparaitre depuis le dernier parcours complet
   *  (14/09). Sans lui, la capture parcourait les 856 objets de la scene
   *  deux fois par image, pour toujours. */
  const suiviRef = useRef(creerSuiviAjouts());
  const warmingRef = useRef(false);
  const annexRef = useRef<Array<() => void>>([]);
  /** Depuis quand la chauffe cede le pas au defilement (0 = elle ne cede pas). */
  const cedeDepuisRef = useRef(0);
  /** Les objets dont le programme est en cours de LIAISON : on attend
   *  `isReady()` (COMPLETION_STATUS_KHR, non bloquant) avant de les rendre a
   *  leur couche, sinon c'est le rendu suivant qui bloque le temps de la
   *  liaison (mesure du 12/09, cache de shaders froid : 7 a 8 images de 200
   *  a 700 ms juste apres une compilation, 2 s de saccade pendant le voile). */
  const attenteRef = useRef(new Map<WithMaterial, { masque: number; programmes: Programme[]; depuis: number }>());
  /** Les prets qui attendent les autres (21/12, lib/verite-pret) : le groupe
   *  revient dans la meme image, plus dans l'ordre ou les programmes lient. */
  const pretsRef = useRef(new Map<WithMaterial, number>());
  /** La carte d'environnement (PMREM), preparee AVANT le premier materiau
   *  physique qui en a besoin (environment-warm, 12/09). */
  const envRef = useRef(initialEnvironmentWarm());
  /** En dev : la derniere action de la chauffe, pour attribuer une image
   *  longue a ce qui l'a precedee (le rendu qui suit une restauration). */
  const derniereRef = useRef<{ nom: string; t: number }>({ nom: "(rien)", t: 0 });
  // Une chauffe est due des qu'on arrive quelque part : au chargement, a
  // chaque changement de direction, a chaque cycle de chargement fini.
  const dueRef = useRef(true);
  // L'evenement ne part qu'aux ARRIVEES (chargement, direction) et aux cycles
  // qui ont compile quelque chose : un cycle par modele charge sans rien
  // de nouveau restait muet a partir du 11/09 (T6, la chauffe bavarde).
  const arriveeRef = useRef(true);
  const creesCycleRef = useRef(0);
  const wasActiveRef = useRef(false);

  useEffect(() => {
    if (SONDE) {
      (window as unknown as { __nahualChargement?: unknown }).__nahualChargement = { progress, active, item, loaded, total };
    }
    if (active && !wasActiveRef.current) dueRef.current = true;
    wasActiveRef.current = active;
    readyRef.current = progress >= 100 && !active;
    if (!readyRef.current) framesRef.current = 0;
  }, [progress, active, item, loaded, total]);

  useEffect(() => {
    framesRef.current = 0;
    dueRef.current = true;
    arriveeRef.current = true;
  }, [direction]);

  // Le Canvas demonte (bascule vers l'amatl) : le voile ne doit plus croire
  // a une chauffe qui n'existe plus.
  useEffect(() => oublierChauffe, []);

  // LA CAPTURE : les objets nouveaux (un modele arrive par Suspense se rend
  // dans l'image meme de son montage, sinon), y compris pendant un
  // chargement ; toutes les MATERIAL_SWEEP_EVERY images, ceux dont un
  // materiau a change de version. Appelee a chaque image (useFrame) ET
  // juste avant chaque rendu (scene.onBeforeRender) : un composant monte
  // apres celui-ci a sa boucle d'image APRES la sienne, et pouvait ajouter
  // un objet entre la capture et le rendu (mesure du 11/09 : le rig du
  // serpent, un programme ne au rendu a 15 % de l'arc a Projets).
  //
  // Elle fait DEUX choses de couts tres differents, et depuis le 14/09 elles
  // ne tournent plus a la meme cadence :
  //
  //  - le parcours de la scene, qui cherche les objets nouveaux. Il coute
  //    856 visites sur Contact, et ne trouve rien la quasi totalite du
  //    temps. Il n'a donc lieu que si `suivi` a vu passer un `childadded`
  //    (ajouts-scene). Le contrat de ce suivi impose de surveiller TOUT ce
  //    que le parcours traverse, sinon un sous-arbre entrerait sans
  //    reveiller personne : c'est fait dans le parcours lui-meme.
  //  - la comparaison des versions de materiaux, une par materiau, qui
  //    reste a CHAQUE appel : un modificateur pose par un balayage ne
  //    change aucun enfant de la scene, donc rien ne le signalerait.
  const capturer = useCallback(() => {
    const connus = connusRef.current;
    const file = fileRef.current;
    const porteurs = porteursRef.current;
    const signatures = signaturesRef.current;
    const attente = attenteRef.current;
    const prets = pretsRef.current;
    const suivi = suiviRef.current;
    const geler = (o: WithMaterial) => {
      if (file.has(o)) return;
      // Pret mais retenu avec son groupe : deja sur la couche froide, il
      // repasse en file avec son vrai masque.
      const retenu = prets.get(o);
      if (retenu !== undefined) {
        prets.delete(o);
        file.set(o, retenu);
        return;
      }
      // Deja sur la couche froide, en attente de liaison (12/09) : son vrai
      // masque est celui de l'attente, pas la couche froide. Il repasse
      // dans la file avec ce masque, et sera recompile puis attendu.
      const enAttente = attente.get(o);
      if (enAttente) {
        attente.delete(o);
        file.set(o, enAttente.masque);
        return;
      }
      // Soustrait au rendu le temps de sa compilation : aucune camera ne
      // regarde la couche froide, et `compile` ignore les couches.
      file.set(o, o.layers.mask);
      o.layers.set(COLD_LAYER);
    };
    if (suivi.sale()) scene.traverse((o) => {
      // Le contrat d'ajouts-scene : tout objet traverse devient un guetteur,
      // y compris ceux qui n'ont pas de materiau (un groupe vide est
      // exactement l'endroit ou un modele vient s'accrocher).
      suivi.surveiller(o);
      const m = o as WithMaterial;
      if (!m.material) return;
      if (connus.has(o)) return;
      connus.add(o);
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        let set = porteurs.get(mat);
        if (!set) {
          set = new Set();
          porteurs.set(mat, set);
          signatures.set(mat, signatureMateriau(mat));
        }
        set.add(m);
      }
      geler(m);
    });
    suivi.marquerPropre();
    // Les signatures, A CHAQUE IMAGE et par materiau (une comparaison par
    // materiau, pas un parcours) : les balayages (givre, fondu, revelation)
    // posent leurs modificateurs dans leur propre boucle d'image, et un
    // materiau modifie doit etre recompile AVANT le rendu qui suit, sinon
    // c'est le rendu qui le compile, en synchrone (mesure du 11/09 : un
    // programme ne au rendu a 15 % de l'arc a Projets, une fois sur deux).
    for (const [mat, set] of porteurs) {
      const sig = signatureMateriau(mat);
      if (signatures.get(mat) === sig) continue;
      signatures.set(mat, sig);
      for (const o of set) if (o.parent) geler(o);
    }
  }, [scene]);
  // En dev : les programmes nes AU RENDU, nommes par leurs materiaux, pour
  // la suite e2e et les sondes (window.__nahualTardifs).
  const idsConnusRef = useRef(new Set<number>());
  useSondeProgrammesTardifs(gl, scene, idsConnusRef);
  useEffect(() => {
    const precedent = scene.onBeforeRender;
    scene.onBeforeRender = (...args) => {
      capturer();
      precedent.apply(scene, args);
    };
    return () => {
      scene.onBeforeRender = precedent;
    };
  }, [scene, capturer]);

  useFrame(() => {
    // Seule la COMPILATION attend la fin des chargements et les balayages.
    const file = fileRef.current;
    capturer();
    if (SONDE) noterImageLongue(derniereRef.current);
    imagesRef.current += 1;
    // Le groupe et le verdict (chauffe-groupe). L'ARRIVEE est chaude des que
    // la destination l'est : l'evenement n'attend plus la fin d'un cycle que
    // le pre-montage de la direction suivante peut allonger (21/12).
    const prets = pretsRef.current;
    const charge = readyRef.current && framesRef.current >= FRAMES_AFTER_LOAD && envRef.current.phase === "fini";
    if (groupeEtVerdict({ file, attente: attenteRef.current, prets, scene, charge }) && arriveeRef.current) {
      arriveeRef.current = false;
      warmDirection = direction;
      window.dispatchEvent(new CustomEvent(SHADERS_WARM_EVENT, { detail: { direction } }));
    }

    if (!readyRef.current) return;
    framesRef.current += 1;
    /**
     * LA CHAUFFE CEDE LE PAS AU DEFILEMENT (16/09).
     *
     * Une compilation de nuanceur coute de vingt a cent vingt millisecondes
     * sous processeur divise par quatre, et rien ne peut la raccourcir : ce
     * qu'on peut choisir, c'est QUAND elle tombe. Dans une pause, elle passe
     * inapercue ; en plein mouvement, c'est une secousse, et c'est
     * exactement ce que le jure regarde.
     *
     * Mesure du 16/09 au soir sur Contact : les images de 117, 83 et 50 ms
     * qui restaient etaient toutes groupees a 7 % de l'arc, c'est-a-dire au
     * premier defilement, et portaient chacune une compilation. Elles
     * viennent du pre-montage de la direction SUIVANTE (`cendre` appelle
     * `obsidienne`), qui amene les simulateurs du Nord et leurs passes.
     *
     * La patience est bornee : un visiteur qui defile sans jamais s'arreter
     * finirait sinon par payer la compilation au premier usage, ce qui est
     * exactement ce qu'on evite. Passe ce delai, on chauffe quand meme.
     */
    if (performance.now() - dernierDefilement() < REPOS_AVANT_CHAUFFE_MS) {
      cedeDepuisRef.current ||= performance.now();
      if (performance.now() - cedeDepuisRef.current < PATIENCE_CHAUFFE_MS) return;
    } else {
      cedeDepuisRef.current = 0;
    }
    // Plus que la cadence des balayages de materiaux : le fondu de
    // profondeur et la revelation au curseur ont pose leurs modificateurs.
    if (framesRef.current < FRAMES_AFTER_LOAD) return;

    if (!warmingRef.current) {
      if (file.size === 0 && !dueRef.current) return;
      dueRef.current = false;
      warmingRef.current = true;
      warmDirection = null;
      creesCycleRef.current = 0;
      annexRef.current = [...warmers].flatMap((w) => w());
    }

    const avant = gl.info.programs?.length ?? 0;
    const viaCible = sceneRefs?.perfProfile.postFx ?? false;
    if (viaCible && !cibleRef.current) cibleRef.current = new WebGLRenderTarget(1, 1);
    // En dev : le journal de la chauffe, une ligne par image qui compile
    // (objet, programmes crees, millisecondes), pour les sondes.
    const journal = (nom: string, t0: number) => {
      if (!SONDE) return;
      const w = window as unknown as { __nahualChauffe?: { crees: number; journal?: Array<[string, number, number, number]> } };
      const apres = gl.info.programs?.length ?? 0;
      (w.__nahualChauffe ??= { crees: 0 }).journal ??= [];
      w.__nahualChauffe.journal!.push([nom, apres - avant, Math.round(performance.now() - t0), Math.round(performance.now())]);
    };
    // D'abord la carte d'environnement, seule en vol : sans elle, le
    // premier materiau physique la fabriquait en bloquant 636 ms (12/09).
    if (envRef.current.phase !== "fini") {
      derniereRef.current.nom = `environnement (${envRef.current.phase})`;
      if (warmEnvironmentStep(gl, scene, envRef.current, journal) === "encore") return;
    }

    // PLUSIEURS PROGRAMMES EN VOL, PAS UN SEUL (16/09, bornage du voile).
    //
    // La regle d'origine etait « un programme en vol a la fois » : tant
    // qu'une liaison n'etait pas finie, rien d'autre ne se compilait. Ce qui
    // compte dans cette regle, c'est qu'aucun objet ne soit RENDU avant que
    // son programme soit pret, et cet acquis reste entier : chacun attend
    // toujours sa propre liaison avant de revenir a sa couche.
    //
    // Mais serialiser la TOTALITE de la file allongeait la chauffe d'autant :
    // mesure du 15/09, vingt-cinq programmes a un toutes les 125 ms, soit
    // 3,6 secondes pendant lesquelles le visiteur regarde un voile. Or
    // l'extension de compilation parallele existe justement pour que le
    // pilote travaille sur plusieurs programmes a la fois. On en laisse donc
    // EN_VOL_MAX en vol : le pilote compile en parallele au lieu de faire la
    // queue, et personne n'est rendu en avance pour autant.
    const attente = attenteRef.current;
    // Un programme lie : l'attendu rejoint son groupe, le reste (monte pour
    // plus tard, invisible de toute facon) revient tout de suite.
    const rendre = (o: WithMaterial, masque: number) => {
      if (estAttendu(o, scene)) prets.set(o, masque);
      else o.layers.mask = masque;
    };
    if (SONDE) {
      const w = window as unknown as { __nahualChauffe?: { crees: number; attente?: string[] } };
      (w.__nahualChauffe ??= { crees: 0 }).attente = [...attente.keys()].map((o) => `${o.type} ${o.name || "?"}`);
    }
    if (attente.size > 0) {
      for (const [o, a] of attente) {
        const pret = a.programmes.every((p) => !p.isReady || p.isReady());
        const limite = estAttendu(o, scene) ? ATTENTE_GROUPE_IMAGES : ATTENTE_MAX_FRAMES;
        if (!pret && imagesRef.current - a.depuis <= limite) continue;
        // Ses textures montent au GPU maintenant, une image par objet,
        // et non toutes ensemble au premier rendu apres la chauffe (mesure
        // du 12/09 : une image de 600 a 750 ms a l'instant de l'evenement).
        const t0 = performance.now();
        let textures = 0;
        for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) {
          const valeurs: unknown[] = Object.values(m as unknown as Record<string, unknown>);
          const uniforms = (m as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
          if (uniforms) for (const u of Object.values(uniforms)) valeurs.push(u.value);
          for (const v of valeurs) if (v instanceof Texture && v.image) { gl.initTexture(v); textures++; }
        }
        if (textures > 0) journal(`textures ${textures} de ${o.name || o.type}`, t0);
        rendre(o, a.masque);
        attente.delete(o);
        derniereRef.current.nom = `restaure ${o.type} ${o.name || "(sans nom)"} (${pret ? "pret" : "delai"})`;
      }
      // On ne rend la main que si la file est PLEINE : en dessous, on peut
      // lancer la compilation suivante pendant que celles-ci lient encore.
      if (attente.size >= EN_VOL_MAX) return;
    }
    const programmesDe = (o: WithMaterial): Programme[] => {
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      return mats
        .map((m) => (gl.properties.get(m) as { currentProgram?: Programme }).currentProgram)
        .filter((p): p is Programme => !!p);
    };

    // EN TRANCHES : un programme NOUVEAU par image, pas tout d'un bloc.
    // Mesure du 11/09 : compileAsync sur toute la scene figeait le fil
    // principal 2,1 s pour 22 programmes, la file du processus GPU etant
    // serialisee derriere la premiere interrogation. Les objets deja
    // compiles ne coutent qu'une recherche de cache.
    // En dev, le nombre de programmes crees PAR la chauffe : la suite e2e
    // ne compte comme tardifs que ceux nes au rendu, hors chauffe.
    const compte = () => {
      const apres = gl.info.programs?.length ?? 0;
      if (apres === avant) return false;
      creesCycleRef.current += apres - avant;
      for (const pr of gl.info.programs ?? []) idsConnusRef.current.add(pr.id);
      if (SONDE) {
        const w = window as unknown as { __nahualChauffe?: { crees: number } };
        w.__nahualChauffe = { ...w.__nahualChauffe, crees: (w.__nahualChauffe?.crees ?? 0) + (apres - avant) };
      }
      return true;
    };
    // LA SIGNATURE D'APRES COMPILATION, absorbee (14/09). Compiler un
    // materiau peut changer sa propre signature : `prepareMaterial`, dans
    // three, pose deux fois `needsUpdate` sur un materiau transparent en
    // double face pour en compiler les deux variantes (source de r185). Ce
    // que la compilation a change n'est pas un changement a rattraper : on
    // note donc la signature APRES, jamais avant.
    const absorberVersions = (o: WithMaterial) => {
      const signatures = signaturesRef.current;
      for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) signatures.set(m, signatureMateriau(m));
    };
    for (const [o, masque] of file) {
      const t0 = performance.now();
      const prev = gl.getRenderTarget();
      if (viaCible) gl.setRenderTarget(cibleRef.current);
      gl.compile(o, camera, scene);
      gl.setRenderTarget(prev);
      absorberVersions(o);
      file.delete(o);
      const cree = compte();
      derniereRef.current.nom = `${cree ? "compile" : "cache"} ${o.type} ${o.name || "(sans nom)"}`;
      const programmes = programmesDe(o);
      if (programmes.every((p) => !p.isReady || p.isReady())) rendre(o, masque);
      else attente.set(o, { masque, programmes, depuis: imagesRef.current });
      if (cree) {
        const m = (o as WithMaterial).material;
        const mat = m && !Array.isArray(m) ? (m as unknown as { type: string; name?: string; transmission?: number; clearcoat?: number; sheen?: number }) : null;
        journal(`${o.type} ${o.name || "(sans nom)"} [${mat ? `${mat.type}${mat.name ? " " + mat.name : ""} tr=${mat.transmission ?? "-"} cc=${mat.clearcoat ?? "-"} sh=${mat.sheen ?? "-"}` : "multi"}] enfants=${o.children.length} parent=${o.parent?.name || o.parent?.type || "-"}`, t0);
      }
      if (cree) return;
    }
    const annex = annexRef.current;
    // UNE etape annexe par image (13/09, X5 de l'audit) : les etapes des
    // simulateurs du Nord (ondes, fluide) ne creent pas de programme apres
    // la premiere, et la boucle les jouait toutes dans la meme image ; c'est
    // la tache de 1,5 s mesuree a l'arrivee sur Memoire sous CPU x4.
    if (annex.length > 0) {
      const t0 = performance.now();
      (annex.shift() as () => void)();
      compte();
      journal(`annexe ${annex.length} restantes`, t0);
      return;
    }
    // Le cycle tient tant qu'une liaison est en vol : hors cycle, personne ne la
    // surveillait (21/12, prod : monde revenu 5,6 s apres le voile, au palier).
    if (attente.size > 0) return;
    warmingRef.current = false;
    warmDirection = direction;
    if (arriveeRef.current || creesCycleRef.current > 0) {
      arriveeRef.current = false;
      window.dispatchEvent(new CustomEvent(SHADERS_WARM_EVENT, { detail: { direction } }));
    }
  });

  return null;
}
