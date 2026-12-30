import { devices, expect, test, type Page } from "@playwright/test";
import { boiteDuCerf } from "./cerf-et-texte";

/**
 * LE CERF DE VERRE DE L'EST, LE JOUR (30/12/2026, #284 DA-10). Constat
 * d'audit : “face jour : l'Est et le Centre noient le sujet” ; le Centre est
 * regle par #333. A l'Est, le cerf est pris dans la glace, et son verre
 * blanchit ses bords : sur le givre blanc du jour, la silhouette disparait.
 * Mesure du 30/12 : 0,5 % des points de sa boite se detachent en sombre le
 * jour (7 % la nuit). Le jour, le bord du verre fonce : la silhouette se lit.
 */
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _d;
void _p;

async function partSombreDuCerf(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr/services?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(2500);
  const b = await boiteDuCerf(page);
  expect(b, "le cerf est dans la scene").not.toBeNull();
  const png = await page.screenshot({ clip: { x: b!.x, y: b!.y, width: b!.w, height: b!.h } });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const cv = document.createElement("canvas");
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const c = cv.getContext("2d")!;
    c.drawImage(img, 0, 0);
    const { data } = c.getImageData(0, 0, cv.width, cv.height);
    const lum: number[] = [];
    for (let i = 0; i < data.length; i += 4) lum.push((0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255);
    lum.sort((a, z) => a - z);
    const med = lum[Math.floor(lum.length / 2)];
    return lum.filter((l) => l < med - 0.18).length / lum.length;
  }, png.toString("base64"));
}

for (const [nom, appareil] of [
  ["bureau", { ...BUREAU, viewport: { width: 1440, height: 900 } }],
  ["telephone", PIXEL_7],
] as const) {
  test.describe(`${nom}, face jour`, () => {
    test.use({ ...appareil, colorScheme: "light" });
    test("a l'Est, la silhouette du cerf de verre se detache du givre", async ({ page }) => {
      test.setTimeout(150_000);
      expect(await partSombreDuCerf(page), "part des points de sa boite qui se detachent en sombre").toBeGreaterThanOrEqual(0.03);
    });
  });
}
