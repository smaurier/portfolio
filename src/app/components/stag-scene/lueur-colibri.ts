import { CanvasTexture } from "three";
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
