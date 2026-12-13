import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

/**
 * LA PHOTO DE LA SCENE (13/12/2026, B3). Le tampon du canvas n'est plus
 * conserve d'une image a l'autre (lire-scene) : la photo lit la scene juste
 * apres un rendu. Ce test garde deux choses : c'est bien la scene qu'on
 * photographie (les dimensions du canvas WebGL, et non le premier canvas de
 * la page, celui du miroir du theme, 300 x 150), et ce n'est pas un tampon
 * vide (une image noire de cette taille tient en quelques Ko de PNG).
 */
test("la photo est celle de la scene, et pas un tampon vide", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr");
  const canvas = page.locator("[data-direction] canvas");
  await expect(canvas).toBeAttached({ timeout: 60_000 });
  await page.waitForTimeout(4000);
  const taille = await canvas.evaluate((c: HTMLCanvasElement) => ({ w: c.width, h: c.height }));

  await page.getByRole("button", { name: "Outils" }).first().click();
  const telechargement = page.waitForEvent("download", { timeout: 30_000 });
  await page.getByRole("button", { name: "Photo de la scène" }).click();
  const fichier = await (await telechargement).path();
  const png = readFileSync(fichier);
  // L'en-tete PNG (IHDR) : largeur et hauteur, sur quatre octets chacune.
  expect({ w: png.readUInt32BE(16), h: png.readUInt32BE(20) }, "les dimensions du canvas de la scene").toEqual(taille);
  expect(png.length, "une image de la scene, pas un tampon vide").toBeGreaterThan(50_000);
});
