import { Effect, EffectAttribute } from "postprocessing";
import { Color, Uniform } from "three";
import { LAVIS } from "@/lib/patine";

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
uniform float uPatineJour;
uniform float uPatineEncre;
uniform float uPatineAplat;
uniform float uPatineGrain;
uniform float uPatineBords;
uniform vec3 uPatineEncreCouleur;

// Luminance perceptive approchee (racine de la luminance lineaire).
float patineLum(vec3 c) { return sqrt(max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.0)); }
float patineVoisin(vec2 uv) { return patineLum(textureLod(inputBuffer, uv, 0.0).rgb); }
float patineHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float patineBruit(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(patineHash(i), patineHash(i + vec2(1.0, 0.0)), u.x),
             mix(patineHash(i + vec2(0.0, 1.0)), patineHash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  if (uPatineJour < 0.001) {
    outputColor = inputColor;
    return;
  }
  vec3 c = inputColor.rgb;
  float force = uPatineJour;

  float px = max(resolution.y / 900.0, 1.0);
  vec2 t = texelSize * 1.5 * px;
  float s0 = patineVoisin(uv + t * vec2(-1.0, 1.0));
  float s1 = patineVoisin(uv + t * vec2(0.0, 1.0));
  float s2 = patineVoisin(uv + t * vec2(1.0, 1.0));
  float s3 = patineVoisin(uv + t * vec2(-1.0, 0.0));
  float s5 = patineVoisin(uv + t * vec2(1.0, 0.0));
  float s6 = patineVoisin(uv + t * vec2(-1.0, -1.0));
  float s7 = patineVoisin(uv + t * vec2(0.0, -1.0));
  float s8 = patineVoisin(uv + t * vec2(1.0, -1.0));
  float gx = (s2 + 2.0 * s5 + s8) - (s0 + 2.0 * s3 + s6);
  float gy = (s0 + 2.0 * s1 + s2) - (s6 + 2.0 * s7 + s8);
  float pente = length(vec2(gx, gy));
  vec2 r = texelSize * 4.0 * px;
  float alentour = 0.25 * (patineVoisin(uv + vec2(r.x, 0.0)) + patineVoisin(uv - vec2(r.x, 0.0))
                         + patineVoisin(uv + vec2(0.0, r.y)) + patineVoisin(uv - vec2(0.0, r.y)));
  // Relatif au contour, pas un seuil fixe : dans le brouillard du jour, les
  // ecarts sont faibles (la ligne des montagnes passait sous 0,02).
  float sombre = smoothstep(0.0, 0.04, (alentour - patineLum(c)) / (pente + 1e-3));

  // 1. Les lavis : cinq couches, la teinte gardee.
  float L = patineLum(c);
  float x = L * 5.0;
  float q = (floor(x) + smoothstep(0.15, 0.85, fract(x))) / 5.0;
  vec3 aplat = c * (q * q) / max(L * L, 1e-4);
  c = mix(c, aplat, uPatineAplat * force);

  // 2. Le pigment au bord des lavis.
  c *= 1.0 - 0.45 * uPatineBords * force * sombre * smoothstep(0.04, 0.16, pente);

  // 3. Le trait d'encre.
  c = mix(c, uPatineEncreCouleur, uPatineEncre * force * sombre * smoothstep(0.14, 0.36, pente));

  // 4. Le grain du papier, fixe.
  vec2 p = uv * resolution / (3.0 * px);
  float fibre = patineBruit(p) * 0.65 + patineBruit(p * 2.3 + 17.0) * 0.35;
  float pigment = 1.0 - smoothstep(0.6, 0.85, patineLum(c));
  c *= 1.0 + uPatineGrain * force * (fibre - 0.5) * (0.12 + 0.3 * pigment);

  outputColor = vec4(c, inputColor.a);
}
`;

export class PatineEffect extends Effect {
  constructor() {
    super("PatineEffect", fragmentShader, {
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map<string, Uniform>([
        ["uPatineJour", new Uniform(0)],
        ["uPatineEncre", new Uniform(LAVIS.encre)],
        ["uPatineAplat", new Uniform(LAVIS.aplat)],
        ["uPatineGrain", new Uniform(LAVIS.grain)],
        ["uPatineBords", new Uniform(LAVIS.bords)],
        ["uPatineEncreCouleur", new Uniform(new Color(LAVIS.encreCouleur))],
      ]),
    });
  }
}
