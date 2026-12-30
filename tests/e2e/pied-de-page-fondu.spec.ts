import { devices, expect, test } from "@playwright/test";

/**
 * LE PIED DE PAGE SORT DE L'IMAGE (29/12, #284, DA-22). En fin de page, la
 * bande arrivait comme un bord net pose sur la scene. Desormais la scene s'y
 * fond sur 72 px. L'oracle : en bas de Projets, face claire (ou la scene ocre
 * et la bande de papier s'opposent le plus), la rangee de pixels juste
 * au-dessus de la bande a deja presque sa couleur.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, colorScheme: "light" });

test("au-dessus de la bande, la scene a deja pris sa couleur", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr/projets?veille=off");
  for (let i = 0; i < 160; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") break;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(400);
  }
  for (let k = 1; k <= 14; k++) {
    await page.evaluate((f) => window.scrollTo(0, document.documentElement.scrollHeight * f), k / 14);
    await page.waitForTimeout(200);
  }
  await page.waitForTimeout(2500);
  const haut = await page.locator("footer.siteFooter").evaluate((e) => Math.round(e.getBoundingClientRect().top));
  // Une bande de 4 px juste au-dessus du pied, une autre juste dedans (sous son filet).
  const moyenne = async (y: number) => {
    const png = await page.screenshot({ clip: { x: 200, y, width: 1040, height: 4 } });
    return page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      const c2 = cv.getContext("2d")!;
      c2.drawImage(img, 0, 0);
      const d = c2.getImageData(0, 0, cv.width, cv.height).data;
      const s = [0, 0, 0];
      for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += d[i + k];
      return s.map((v) => v / (d.length / 4));
    }, png.toString("base64"));
  };
  const dessus = await moyenne(haut - 5);
  const dedans = await moyenne(haut + 3);
  const ecart = (Math.abs(dessus[0] - dedans[0]) + Math.abs(dessus[1] - dedans[1]) + Math.abs(dessus[2] - dedans[2])) / 3;
  expect(ecart, `au-dessus ${dessus.map(Math.round)} contre la bande ${dedans.map(Math.round)}`).toBeLessThan(12);
});
