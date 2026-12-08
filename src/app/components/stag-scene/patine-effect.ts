import { Effect, EffectAttribute } from "postprocessing";
import { Uniform } from "three";
import { PATINE_GLSL, valeursLavis } from "./patine-glsl";

/**
 * LA PASSE DE PATINE (08/12/2026, R1a) : pour l'instant, le lavis florentin
 * de la face jour (voir lib/patine pour le pourquoi). Quatre gestes, dans
 * l'ordre ou le peintre les pose sur la page :
 *
 *  1. les lavis : la valeur ramenee a cinq couches transparentes, la
 *     teinte gardee (on change la luminance, pas la couleur) ;
 *  2. les bords : le pigment s'accumule la ou le ton change ;
 *  3. le trait d'encre : brun-noir, sur les contours francs ;
 *  4. le grain du papier : fixe (le papier ne bouge pas), plus marque la
 *     ou il y a du pigment.
 *
 * Les contours viennent d'un Sobel sur la luminance : huit voisins lus dans
 * le tampon d'entree, d'ou l'attribut de convolution et son propre groupe
 * dans la chaine. Aucune cible en plus. La nuit (`uPatineJour` a 0), la
 * passe rend l'image telle quelle des la premiere ligne.
 *
 * L'ENCRE DU COTE SOMBRE (08/12, premiere planche) : un Sobel seul cernait
 * chaque reflet du givre de l'Est, qui tournait au gribouillis. L'encre et
 * le pigment des bords ne se posent donc que la ou le pixel est plus sombre
 * que ses alentours (quatre voisins a quatre pixels), en proportion du
 * contour lui-meme : le cerf, les cactus,
 * l'herbe sont des formes sombres sur le papier et gardent leur trait, un
 * petit reflet clair n'a plus de contour. Les rayons suivent la hauteur de
 * l'image, pas le pixel de l'ecran : meme trait a toute densite.
 */
const fragmentShader = /* glsl */ `
vec3 patineLire(vec2 uv) { return textureLod(inputBuffer, uv, 0.0).rgb; }
${PATINE_GLSL}`;

export class PatineEffect extends Effect {
  constructor() {
    super("PatineEffect", fragmentShader, {
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform>(valeursLavis().map(([nom, valeur]) => [nom, new Uniform(valeur)])),
    });
  }
}
