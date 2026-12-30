"use client";

import { Suspense, type MutableRefObject } from "react";
import type { ColorRgb } from "@/lib/reveal-arc";
import BackgroundFlora from "./background-flora";
import CardinalAmbience from "./ambience/cardinal-ambience";
import CardinalOrientation from "./cardinal-orientation";
import CursorRevealScene from "./cursor-reveal-scene";
import EnvironmentDepthFade from "./environment-depth-fade";
import Grass from "./grass";
import Ground from "./ground";
import Milpa from "./milpa";
import Ocotillo from "./ocotillo";
import OrbitCamera from "./orbit-camera";
import PiedraGround from "./piedra-ground";
import RevealLighting from "./reveal-lighting";
import StagMirror from "./stag-mirror";
import TezcatlWater from "./tezcatl-water";
import ObsidianBlades from "./obsidian-blades";
import ObsidianArrows from "./obsidian-arrows";
import ArrowVapor from "./arrow-vapor";
import XiuhcoatlCompanion from "./xiuhcoatl-companion";
import SudSky from "./sud-sky";
import SudSkyBodies from "./sud-sky-bodies";
import CentzonStars from "./centzon-stars";
import HuitzilinBirds from "./huitzilin-birds";
import PiedraXiuhcoatlRing from "./piedra-xiuhcoatl-ring";
import PiedraRingFire from "./piedra-ring-fire";
import XiuhcoatlStrikeDirector from "./xiuhcoatl-strike-director";
import YearStones from "./year-stones";
import SudSpines from "./sud-spines";
import AmateStrips from "./amate-strips";
import SortieDeTerre from "./sortie-de-terre";
import FurShells from "./fur-shells";
import CempasuchilPath from "./cempasuchil-path";
import CopalBraziers from "./copal-braziers";
import MilkyWay from "./milky-way";
import { COPAL_DIRECTIONS } from "@/lib/copal";
import MictlanMist from "./mictlan-mist";
import StagModel from "./stag-model";
import { useCurrentDirection } from "./use-current-direction";
import Cihuateteo from "./cihuateteo";
import WestLeaves from "./west-leaves";
import FrostWorld from "./frost-world";
import EtoileDuMatin from "./etoile-du-matin";
import MountForDirection, { PreloadOnIntent } from "./mount-for-direction";
import FrostPatch from "./frost-patch";
import SunBeam from "./sun-beam";

/**
 * Contenu 3D partagé entre la home et les pages écho (Services/Projets/
 * Contact/Mémoire) depuis le 25/08. Première variante par direction
 * activée le 25/08 (soir) : la couleur cible du fog et du liseré du
 * cerf change par page (Codex Nahual section 03 : home=jade,
 * Services=doré, Projets=turquoise, Contact=cendre, Mémoire=obsidienne).
 * Les couleurs sont résolues une seule fois dans SceneStage (à partir
 * de la variable CSS de la direction) et propagées ici via ctx. Le
 * reste de la scène (flore, animations, cadrage caméra) reste
 * identique : les enrichissements par direction (pose du cerf,
 * densité de flore, ambiance) viendront quand nous les coderons
 * (Sylvain : "chaque scène sera spécifique et enrichie").
 */
export default function SceneContent({
  progressRef,
  noticedRef,
  climaxRimColor,
  climaxAccentColor,
  fogTint,
}: {
  progressRef: MutableRefObject<number>;
  noticedRef: MutableRefObject<boolean>;
  climaxRimColor: string;
  climaxAccentColor: string;
  fogTint: ColorRgb;
}) {
  const north = useCurrentDirection() === "obsidienne";
  return (
    <>
      {/* Le fog vit dans RevealLighting (couleur pilotée par le scroll,
       * cf getFogColor) : un seul point de vérité. climaxRimColor tinte
       * les lumières ambient+directional au climax pour que le décor
       * PBR entier suive la direction cardinale (retour Sylvain 26/08). */}
      <RevealLighting progressRef={progressRef} fogTint={fogTint} climaxRimColor={climaxRimColor} />
      {/* Perspective atmosphérique (18/08, retour Sylvain : "plus on est
       * loin et plus ça devient gris, comme en peinture") : uniquement
       * sur le décor/fond, jamais sur le cerf (rim-light.ts à la place)
       * ni sur le maïs/les lianes (compagnons immédiats du sujet). */}
      {/* Révélation par curseur (18/08) : portée : toute la scène 3D,
       * cerf inclus (contrairement à EnvironmentDepthFade qui l'exclut). */}
      <CursorRevealScene noticedRef={noticedRef} progressRef={progressRef}>
        <EnvironmentDepthFade>
          {/* Orientation cardinale (05/09) : le decor neutre tourne pour
              que chaque page regarde vers sa direction ; le reste de la
              scene (cerf, camera, lumiere, astres, effets par direction)
              reste compose par rapport a la camera. */}
          <CardinalOrientation>
          <Ground />
          <Suspense fallback={null}>
            <PiedraGround />
          </Suspense>
          {/* LE FOYER (08/09). Cinq braseros au bord de la Piedra, remontes
              apres avoir ete demontes des scenes le 07/09 : ici ils ne sont
              plus un ornement mais LE sujet. Xiuhtecuhtli est le dieu du
              feu, et la planche 1 du Fejervary-Mayer place le foyer au
              milieu des quatre arbres cardinaux. copalShows est restreint a
              jade : ils ne brulent qu'au Centre. Ils prennent l'un apres
              l'autre pendant l'arrivee sur le site (lib/foyer,
              brazierGlow) : c'est ce que le voile promet en s'ouvrant.
              Dans CardinalOrientation : poses sur le sol, comme les
              pierres de l'annee. Sous MountForDirection (motif du 08/09) :
              ni monte ni anime hors du Centre, et la liste des directions
              vient de lib/copal pour qu'il n'y ait qu'une verite. */}
          <MountForDirection is={COPAL_DIRECTIONS}>
            <Suspense fallback={null}>
              <CopalBraziers />
            </Suspense>
          </MountForDirection>
          {/* Aucune plante au Nord (03/09, retour Sylvain "enlever toutes les
            * plantes, meme les cactus") : le Mictlan est le lieu sans pousse,
            * seul le cempasuchil y est depose. Flore de fond, ocotillos,
            * herbe : elles rentrent sous la terre et en ressortent comme les
            * mondes (29/12, N20) ; milpa et lianes ont leur propre fondu. */}
          <SortieDeTerre presente={!north}>
            <Suspense fallback={null}>
              <BackgroundFlora />
            </Suspense>
            <Suspense fallback={null}>
              <Ocotillo />
            </Suspense>
            <Suspense fallback={null}>
              <Grass />
            </Suspense>
          </SortieDeTerre>
          </CardinalOrientation>
        </EnvironmentDepthFade>
        <Suspense fallback={null}>
          <StagModel
            progressRef={progressRef}
            noticedRef={noticedRef}
            climaxRimColor={climaxRimColor}
            climaxAccentColor={climaxAccentColor}
          />
        </Suspense>
        <Suspense fallback={null}>
          <Milpa progressRef={progressRef} />
        </Suspense>
      </CursorRevealScene>
      {/* Le monde gele de l'Est (06/09) : givre sur tout, coque de glace du
       * cerf et de la Piedra, buee ; tout eclate au lever. */}
      <Suspense fallback={null}>
        <MountForDirection is="dore">
          <FrostWorld />
        </MountForDirection>
      </Suspense>
      {/* Le puits de lumiere sur le cerf (07/09, Est) : le rayon de soleil
       * qui tombe sur lui une fois la glace eclatee. */}
      <Suspense fallback={null}>
        {/* Rang « ciel » (21/12, lib/depart-du-monde) : le lisere d'aube et
            l'etoile sortent en dernier du geste d'arrivee, a leur rang, et non
            plus au bout de la remontee de 14 unites. */}
        <MountForDirection is="dore" rang="ciel">
          <SunBeam />
          {/* Le ciel d'avant le jour, en face sombre (10/12, PH1). */}
          <EtoileDuMatin />
        </MountForDirection>
      </Suspense>
      <OrbitCamera progressRef={progressRef} />
      <CardinalAmbience />
      {/* Le givre pose sur toute la scene des le chargement (11/09). */}
      <Suspense fallback={null}>
        <FrostPatch />
      </Suspense>
      {/* Reflet menteur du tezcatl (01/09 etage 4, Nord uniquement :
       * fade interne par direction). Hors CursorRevealScene : le miroir
       * de Tezcatlipoca ne repond pas au tonalli du visiteur, il ment
       * de lui-meme. */}
          <MountForDirection is="obsidienne">{/* Nord uniquement : monte a l'intention, invisible jusqu'a la chauffe (11/09). */}
        <Suspense fallback={null}>
          <StagMirror />
        </Suspense>
          </MountForDirection>
      {/* La nappe d'eau (02/09) : ~20 cm d'eau calme sur toute la surface,
       * simulateur d'eau (equation des ondes), anneaux a la souris,
       * par-dessus le reflet. Nord uniquement (gate interne). */}
      <MountForDirection is="obsidienne">
        <TezcatlWater />
      </MountForDirection>
      {/* Le vent d'Itzehecayan (02/09) : lames d'obsidienne en modeles,
       * un InstancedMesh, Nord uniquement (fondu interne). */}
      <MountForDirection is="obsidienne" rang="lointain">
        <ObsidianBlades />
      </MountForDirection>
      {/* Temiminaloyan (02/09) : volees de fleches en profondeur de
       * scroll, impacts dans l'eau. Nord uniquement. */}
      <MountForDirection is="obsidienne" rang="lointain">
        <ObsidianArrows />
      </MountForDirection>
      {/* Vaporisation des fleches plantees (04/09) : sprite charge par
       * useTexture, d'ou le Suspense. */}
          <MountForDirection is="obsidienne" rang="lointain">
        <Suspense fallback={null}>
          <ArrowVapor />
        </Suspense>
          </MountForDirection>
      {/* Le serpent de feu du Sud (04/09) : passage rare au-dessus du cerf,
       * modele Blender charge par useGLTF, d'ou le Suspense. */}
      <MountForDirection is="turquoise" rang="ciel">
        <Suspense fallback={null}>
          <XiuhcoatlCompanion />
        </Suspense>
      </MountForDirection>
      {/* Le ciel de midi du Sud (04/09) : dome hors fog, horizon = couleur
       * du brouillard, zenith plus profond ; noir en haut de page. */}
      <SudSky />
      {/* La frappe (05/09) : enveloppe calculee une fois par frame. */}
      <XiuhcoatlStrikeDirector />
      <PiedraRingFire />
      {/* L'annee en pierres, face au cerf (05/09). */}
      <MountForDirection is="turquoise">
        <Suspense fallback={null}>
          <YearStones />
        </Suspense>
      </MountForDirection>
      {/* La colonne du foyer (10/09, E2 ; `foyer-column.tsx`) n'est PLUS
       * montee depuis le 12/09. Elle etait dessinee pour le regard qui
       * monte au zenith : un voile additif lisible contre le ciel noir.
       * Le regard ne monte plus (ZENITH_LIFT 0, 11/09), et mesuree a
       * l'image de repos elle est invisible a toute base (2,6, 1,4, 0,6)
       * et meme quatre fois plus dense (`docs/da/plans/centre.md`) : un
       * programme et un appel de rendu pour rien. Decision de Sylvain le
       * 12/09 : demontee, le fichier reste pour le jour ou le regard
       * remontera. La profondeur de champ continue de s'eteindre sur
       * `columnRise` (post-fx), c'est le tempo de la fin du Centre. */}
      {/* L'arche de Mixcoatl (10/09, E2) : la Voie lactee passe par le
       * zenith, au bout de la colonne. Un etat, pas un evenement : elle
       * est la des l'arrivee et se renforce quand le regard monte.
       * Centre seul, le Sud a ses quatre cents etoiles. */}
      <MilkyWay />
      {/* La lune et les nuages du Sud (05/09) : la lune s'efface quand le
       * soleil monte, les nuages derivent et blanchissent au midi. */}
      <SudSkyBodies />
      {/* Les Cihuateteo (06/09, Ouest) : les porteuses du soleil, fantomes du carrefour. */}
      <MountForDirection is="cendre" rang="lointain">
        <Suspense fallback={null}>
          <Cihuateteo />
        </Suspense>
      </MountForDirection>
      {/* Ehecatl balaie la route (06/09, Ouest) : feuilles et cendres au sol, vers le couchant. */}
      <WestLeaves />
      {/* Les 400 etoiles du Sud (04/09, lead) : sur le dome de nuit, elles
       * meurent et tombent a mesure que le midi monte. */}
      <CentzonStars />
      {/* Les colibris du Sud (04/09, contre-chant) : vrai modele Poly,
       * couleurs d'especes, ailes battues par shader, chasseurs d'etoiles. */}
      <MountForDirection is="turquoise" rang="ciel">
        <Suspense fallback={null}>
          <HuitzilinBirds />
        </Suspense>
      </MountForDirection>
      {/* Voie B (04/09) : l'anneau exterieur de la Piedra, les deux
       * xiuhcoatl graves, prend la matiere du serpent et s'embrase au midi. */}
      <Suspense fallback={null}>
        <PiedraXiuhcoatlRing />
      </Suspense>
      {/* Les epines du Sud (04/09) : agaves et nopals plus nombreux. */}
      <MountForDirection is="turquoise" rang="lointain">
        <Suspense fallback={null}>
          <SudSpines />
        </Suspense>
      </MountForDirection>
      {/* Bandelettes d'amate (02/09) : la protection de papier contre le
       * vent d'obsidienne, aux bois et sur le dos, simulateur Verlet.
       * Nord uniquement. */}
      <MountForDirection is="obsidienne">
        <AmateStrips />
      </MountForDirection>
      {/* Le poil du cerf noir (02/09) : coques extrudees sur le maillage
       * skinne, Nord uniquement, desktop seulement. */}
      <MountForDirection is="obsidienne">
        <FurShells />
      </MountForDirection>
      {/* Chemin de cempasuchil (02/09) : la fleur qui guide les ames, en
       * vrais modeles (Quaternius CC0), flottant sur la nappe depuis le
       * cerf vers le Nord, s'allonge en descendant. Nord uniquement. */}
          <MountForDirection is="obsidienne">
        <Suspense fallback={null}>
          <CempasuchilPath />
        </Suspense>
          </MountForDirection>
      {/* Nappes de brouillard (03/09) : simulateur de fluide aux bords du
       * bassin, trois nappes empilees qui voilent la margelle. Nord
       * uniquement. */}
      <MountForDirection is="obsidienne" rang="lointain">
        <MictlanMist />
      </MountForDirection>
    </>
  );
}
