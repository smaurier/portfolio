import { CanvasTexture, type Sprite, type SpriteMaterial, type Vector3 } from "three";
import { profilLueur } from "@/lib/passage-colibri";

/** La lueur du passage (30/12, DA-20, lib/passage-colibri) : un disque degrade
 *  peint une fois, et non plus la fumee teinte qui faisait un nuage ocre. */
export function texteLueur(): CanvasTexture {
  const n = 64;
  const toile = document.createElement("canvas");
  toile.width = toile.height = n;
  const c = toile.getContext("2d")!;
  const img = c.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(255 * profilLueur(Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2)));
    }
  c.putImageData(img, 0, 0);
  return new CanvasTexture(toile);
}

/** Pose une lueur sur un oiseau : sa matrice est figee, elle ne se recompose qu'ici. */
export function poserLueur(halo: Sprite, position: Vector3, echelle: number, opacite: number): void {
  halo.visible = true;
  halo.position.copy(position);
  halo.scale.setScalar(echelle);
  halo.updateMatrix();
  (halo.material as SpriteMaterial).opacity = opacite;
}
