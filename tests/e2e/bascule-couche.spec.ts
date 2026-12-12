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
