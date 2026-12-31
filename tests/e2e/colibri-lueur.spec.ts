import { devices, expect, test } from "@playwright/test";

/**
 * LA LUEUR DU COLIBRI (30/12/2026, #284 DA-20). Constat d'audit : “nuage ocre
 * enorme et plat autour du colibri”. Au Sud, la nuit, quatre secondes apres
 * l'arrivee, un colibri vient a 1,3 u de l'objectif et y tient (le passage,
 * lib/passage-colibri) ; son halo, un sprite de fumee teinte en orange,
 * couvrait 2,4 % de l'ecran d'un telephone (mesure du 30/12). Il devient une
 * lueur : la silhouette sombre se lit a contre-jour, sans nuage.
 *
 * On filme le passage et l'on garde le pire instant : la part de l'ecran
 * prise par l'orange du halo reste petite, et la lueur se voit.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;

test.use({ ...PIXEL_7, colorScheme: "dark" });

test("au Sud, la nuit, le colibri du passage brille d'une lueur, pas d'un nuage", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr/projets?veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  const parts: number[] = [];
  const debut = Date.now();
  while (Date.now() - debut < 9000) {
    const png = await page.screenshot();
    const part = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      const c2 = cv.getContext("2d")!;
      c2.drawImage(img, 0, 0);
      const { data } = c2.getImageData(0, 0, cv.width, cv.height);
      let chaud = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 90 && r - b > 45 && r > g + 15) chaud++;
      }
      return chaud / (data.length / 4);
    }, png.toString("base64"));
    parts.push(part);
  }
  const pire = Math.max(...parts);
  expect(pire, `le pire instant : ${(pire * 100).toFixed(2)} % de l'ecran en orange (${parts.length} images)`).toBeLessThanOrEqual(0.006);
  expect(pire, "la lueur se voit").toBeGreaterThan(0.0002);
});
