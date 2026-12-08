import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LE LOGO DU VOILE SUIT LA FACE (08/12, E0 du backlog).
 *
 * Sylvain, 08/12 : « le logo doit etre fonce sur clair, et clair sur
 * fonce ». mini-logo.svg est blanc en dur. Le voile etait noir a
 * l'origine ; depuis le 13/09 il est en papier sur la face claire, et la
 * Piedra a recu son inversion ce jour-la, pas le logo : blanc sur papier.
 *
 * Oracle : une fois l'icone posee, ses pixels les plus marques vont vers
 * l'encre sur la face claire et vers le blanc sur la face sombre.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } });

async function iconePosee(page: Page) {
  await page.goto("/fr?shaders-prod");
  await page.waitForFunction(() => document.querySelector('[data-testid="piedra-skeleton"]')?.getAttribute("data-reveal-done") === "true", null, { timeout: 30_000 });
  const icone = page.locator('[data-testid="piedra-skeleton"] img[src="/img/mini-logo.svg"]');
  await icone.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const boite = await icone.boundingBox();
  expect(boite, "l'icone du logo est a l'ecran").not.toBeNull();
  const png = await page.screenshot({ clip: boite! });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let min = 1;
    let max = 0;
    for (let i = 0; i < d.length; i += 4) {
      const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      min = Math.min(min, l);
      max = Math.max(max, l);
    }
    return { min, max };
  }, png.toString("base64"));
}

test("face claire : le logo du voile est fonce sur le papier", async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => { try { localStorage.setItem("nahual-theme", "light"); } catch {} });
  const { min } = await iconePosee(page);
  expect(min, "le trait le plus sombre de l'icone").toBeLessThan(0.3);
});

test("face sombre : le logo du voile est clair sur le noir", async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => { try { localStorage.setItem("nahual-theme", "dark"); } catch {} });
  const { max } = await iconePosee(page);
  expect(max, "le trait le plus clair de l'icone").toBeGreaterThan(0.7);
});
