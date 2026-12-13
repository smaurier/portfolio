import { expect, test, type Page } from "@playwright/test";

/**
 * LA BASCULE ENTRE LA SCENE ET LA PLANCHE (K5, 12/12/2026). Design :
 * docs/superpowers/specs/2026-11-02-trois-couches-design.md, section 5, et
 * oracle 3 de la section 10 : la morph existe, elle se retire d'elle-meme,
 * et elle est absente sous mouvement reduit (bascule directe).
 *
 * De la scene a la planche : l'image figee de la scene se degage au-dessus
 * de la planche (data-bascule="image"). De la planche a la scene : la
 * planche reste au-dessus le temps que la scene se pose, puis se degage
 * (data-bascule="planche").
 */

const truelle = (page: Page) => page.getByRole("slider", { name: "Couche du site" });

async function ouvrirSurLaScene(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr");
  await expect(page.locator("[data-direction] canvas")).toBeAttached({ timeout: 60_000 });
  await page.waitForTimeout(3000);
}

test("de la scene a la planche : l'image de la scene se degage, puis s'en va", async ({ page }) => {
  await ouvrirSurLaScene(page);
  await truelle(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-bascule="image"]')).toBeAttached({ timeout: 5_000 });
  // L'image degagee est bien celle de la scene, pas un tampon vide (B3, 13/12 :
  // sans preserveDrawingBuffer, une lecture hors du rendu rend une image noire).
  const ecart = await page.locator('[data-bascule="image"]').evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 40;
    const x = c.getContext("2d")!;
    x.drawImage(img, 0, 0, 64, 40);
    const d = x.getImageData(0, 0, 64, 40).data;
    let s = 0, s2 = 0;
    for (let i = 0; i < d.length; i += 4) { const l = (d[i] + d[i + 1] + d[i + 2]) / 3; s += l; s2 += l * l; }
    const n = d.length / 4, m = s / n;
    return { moyenne: m, ecartType: Math.sqrt(s2 / n - m * m) };
  });
  expect(ecart.moyenne, "une image de la scene, pas un tampon noir").toBeGreaterThan(20);
  expect(ecart.ecartType, "une image de la scene, pas un aplat").toBeGreaterThan(4);
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("[data-bascule]")).toHaveCount(0, { timeout: 5_000 });
  await expect(page.locator("[data-direction] canvas")).toHaveCount(0);
});

test("de la planche a la scene : la planche reste au-dessus, puis se degage", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
  await page.goto("/fr");
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible({ timeout: 60_000 });
  await truelle(page).focus();
  await page.keyboard.press("Home");
  await expect(page.locator('[data-bascule="planche"]')).toBeAttached({ timeout: 5_000 });
  await expect(page.locator("[data-direction] canvas")).toBeAttached({ timeout: 30_000 });
  await expect(page.locator("[data-bascule]")).toHaveCount(0, { timeout: 10_000 });
});

test("sous mouvement reduit, aucune morph : la bascule est directe", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await ouvrirSurLaScene(page);
  await truelle(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("[data-bascule]")).toHaveCount(0);
  await ctx.close();
});

/**
 * B2 (12/12) : le serveur ne connait pas la machine du visiteur, il rend
 * l'amatl par prudence. Une scene persistante qui suivait cette valeur
 * montait la planche dans le HTML du serveur, puis la demontait pour monter
 * la 3D a l'hydratation ; et la bascule (K5) prenait ce rattrapage pour un
 * choix, et jouait le passage de la planche a chaque chargement. Sur la
 * scene, au chargement, rien de la planche ne doit jamais etre la.
 */
test("au chargement sur la scene, ni la planche ni une bascule ne passent", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("nahual-couche", "scene");
    const vu = { amatl: false, bascule: false };
    (window as unknown as { __vu: typeof vu }).__vu = vu;
    new MutationObserver(() => {
      if (document.querySelector("[data-amatl]")) vu.amatl = true;
      if (document.querySelector("[data-bascule]")) vu.bascule = true;
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto("/fr");
  await expect(page.locator("[data-direction] canvas")).toBeAttached({ timeout: 60_000 });
  await page.waitForTimeout(3000);
  expect(await page.evaluate(() => (window as unknown as { __vu: unknown }).__vu)).toEqual({ amatl: false, bascule: false });
});