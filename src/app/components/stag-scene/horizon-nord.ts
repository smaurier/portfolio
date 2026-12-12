import { Color, SRGBColorSpace, type Material } from "three";
import { HORIZON_NORD } from "@/lib/horizon-nord";
import { addShaderModifier } from "./shader-patch";

/**
 * Le fondu de l'horizon du Nord dans le sol (lib/horizon-nord). Uniforms
 * partages PAR REFERENCE (meme idiome que fireGradeUniforms) : une ecriture
 * par image, depuis le sol, suffit.
 */
const { r, g, b } = HORIZON_NORD.couleur;
export const horizonUniforms = {
  uHorizonMix: { value: 0 },
  uHorizonColor: { value: new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace) },
  uHorizonNear: { value: HORIZON_NORD.debut },
  uHorizonFar: { value: HORIZON_NORD.fin },
};

/**
 * Pose le fondu APRES le dithering : la desaturation par la distance
 * (depth-fade) s'insere avant cet include, quel que soit l'ordre des
 * modificateurs ; place apres, le fondu n'est jamais grise par elle.
 */
export function appliquerHorizonNord(material: Material): void {
  addShaderModifier(material, (shader) => {
    shader.uniforms.uHorizonMix = horizonUniforms.uHorizonMix;
    shader.uniforms.uHorizonColor = horizonUniforms.uHorizonColor;
    shader.uniforms.uHorizonNear = horizonUniforms.uHorizonNear;
    shader.uniforms.uHorizonFar = horizonUniforms.uHorizonFar;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uHorizonMix;
        uniform vec3 uHorizonColor;
        uniform float uHorizonNear;
        uniform float uHorizonFar;`,
      )
      .replace(
        "#include <dithering_fragment>",
        `#include <dithering_fragment>
        if (uHorizonMix > 0.001) {
          float horizonT = smoothstep(uHorizonNear, uHorizonFar, length(vViewPosition)) * uHorizonMix;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uHorizonColor, horizonT);
        }`,
      );
  });
}
