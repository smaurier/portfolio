import { describe, expect, it } from "vitest";
import { Group, Mesh, MeshStandardMaterial, BoxGeometry, type WebGLProgramParametersWithUniforms } from "three";
import { applyCursorReveal, createCursorRevealUniforms } from "./cursor-reveal";

/**
 * LE CERF ECHAPPE AU PLANCHER (29/12, #278). Depuis le 18/08, tout le monde
 * part translucide et gris (opacite 0,4, saturation 0,15) et le curseur le
 * revele. Le cerf aussi : au premier cadre, sans souris passee sur lui, il
 * n'etait qu'un fantome au bureau. Sylvain, le 29/12 : « Le point focal doit
 * aussi toujours rester le cerf. » Le monde garde son plancher ; le cerf,
 * marque `pointFocal`, se rend plein.
 */
function uniformesLiees(m: MeshStandardMaterial) {
  const shader = { uniforms: {}, vertexShader: "", fragmentShader: "#include <common>\n#include <dithering_fragment>" } as unknown as WebGLProgramParametersWithUniforms;
  m.onBeforeCompile(shader, undefined as never);
  return shader.uniforms as Record<string, { value: number }>;
}

describe("applyCursorReveal (le plancher du monde, et le cerf)", () => {
  it("le monde part du plancher partage, celui que l'arc fait remonter", () => {
    const u = createCursorRevealUniforms();
    const monde = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
    const racine = new Group().add(monde);
    applyCursorReveal(racine, u);
    const liees = uniformesLiees(monde.material);
    expect(liees.uMinOpacity).toBe(u.uMinOpacity);
    expect(liees.uMinSaturation).toBe(u.uMinSaturation);
  });

  it("le cerf, point focal, est toujours plein : ni translucide ni gris, quel que soit l'arc", () => {
    const u = createCursorRevealUniforms();
    const cerf = new Group();
    cerf.userData.pointFocal = true;
    const corps = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
    cerf.add(new Group().add(corps));
    applyCursorReveal(new Group().add(cerf), u);
    const liees = uniformesLiees(corps.material);
    expect(liees.uMinOpacity.value).toBe(1);
    expect(liees.uMinSaturation.value).toBe(1);
    // L'arc fait bouger le plancher du monde : celui du cerf ne bouge pas.
    u.uMinOpacity.value = 0.4;
    expect(liees.uMinOpacity.value).toBe(1);
    // Le halo du curseur et ses effets (l'encre, l'obsidienne) restent lies.
    expect(liees.uMouse).toBe(u.uMouse);
    expect(liees.uRevealObsidienne).toBe(u.uRevealObsidienne);
  });
});
