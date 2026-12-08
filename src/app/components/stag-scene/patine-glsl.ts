import { Color } from "three";
import { LAVIS } from "@/lib/patine";

/**
 * LE LAVIS EN GLSL PARTAGE (08/12/2026, R1c) : la meme maniere sur les deux
 * chemins de rendu. Sur le bureau, dans la passe de patine (patine-effect,
 * postprocessing) ; sur mobile, dans la passe legere (lavis-leger), sans
 * postprocessing. Chaque hote fournit `patineLire(uv)` (la couleur LINEAIRE
 * de l'image a cet endroit), `texelSize` et `resolution`.
 */
export const PATINE_GLSL = /* glsl */ `
uniform float uPatineJour;
uniform float uPatineEncre;
uniform float uPatineAplat;
uniform float uPatineGrain;
uniform float uPatineBords;
uniform vec3 uPatineEncreCouleur;

// Luminance perceptive approchee (racine de la luminance lineaire).
float patineLum(vec3 c) { return sqrt(max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.0)); }
float patineVoisin(vec2 uv) { return patineLum(patineLire(uv)); }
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
  float a0 = patineVoisin(uv + vec2(r.x, 0.0));
  float a1 = patineVoisin(uv - vec2(r.x, 0.0));
  float a2 = patineVoisin(uv + vec2(0.0, r.y));
  float a3 = patineVoisin(uv - vec2(0.0, r.y));
  float alentour = 0.25 * (a0 + a1 + a2 + a3);
  // Relatif au contour, pas un seuil fixe : dans le brouillard du jour, les
  // ecarts sont faibles (la ligne des montagnes passait sous 0,02).
  float sombre = smoothstep(0.0, 0.04, (alentour - patineLum(c)) / (pente + 1e-3));
  // On ne cerne pas une lumiere (08/12, R1c) : sur mobile, les particules du
  // ciel font plus de quatre pixels et le papier autour passait pour le cote
  // sombre d'un contour (des bulles cerclees d'encre). Si le cote clair est
  // plus clair que le ciel de jour (0,87 en racine de luminance, mesure),
  // pas d'encre. Le cerf ou un cactus sur le ciel gardent leur trait.
  float clair = max(max(max(s0, s1), max(s2, s3)), max(max(s5, s6), max(s7, s8)));
  clair = max(clair, max(max(a0, a1), max(a2, a3)));
  sombre *= 1.0 - smoothstep(0.88, 0.94, clair);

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

/** Les uniformes du lavis et leur valeur de depart, communs aux deux hotes. */
export function valeursLavis(): [string, number | Color][] {
  return [
    ["uPatineJour", 0],
    ["uPatineEncre", LAVIS.encre],
    ["uPatineAplat", LAVIS.aplat],
    ["uPatineGrain", LAVIS.grain],
    ["uPatineBords", LAVIS.bords],
    ["uPatineEncreCouleur", new Color(LAVIS.encreCouleur)],
  ];
}
