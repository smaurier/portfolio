import { expect, test, type Page } from "@playwright/test";
import { passerLeVoile } from "./voile";

/**
 * LA BASCULE ENTRE LA SCENE ET LA PLANCHE (K5, 12/12/2026). Design :
 * docs/superpowers/specs/2026-11-02-trois-couches-design.md, section 5, et
 * oracle 3 de la section 10 : la morph existe, elle se retire d'elle-meme,
 * et elle est absente sous mouvement reduit (bascule directe).
 *
 * De la scene a la planche : le trait de la 3D monte, puis l'encre le boit
 * (data-bascule="traits", 30/12 ; passage-au-trait.spec). De la planche a la scene : la
 * planche reste au-dessus jusqu'a ce que la scene ait rendu, puis se degage
 * (data-bascule="planche", 30/12).
 */

// Le cran coche de la truelle (sa forme du 28/12 : trois boutons radio).
const truelle = (page: Page) => page.getByRole("radiogroup", { name: "Couche du site" }).getByRole("radio", { checked: true });

async function ouvrirSurLaScene(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto("/fr");
  await passerLeVoile(page);
  await expect(page.locator("[data-direction] canvas")).toBeAttached({ timeout: 60_000 });
  await page.waitForTimeout(3000);
}

test("de la scene a la planche : le passage au trait se joue, puis s'en va", async ({ page }) => {
  await ouvrirSurLaScene(page);
  await truelle(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-bascule="traits"]')).toBeAttached({ timeout: 5_000 });
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("[data-bascule]")).toHaveCount(0, { timeout: 10_000 });
  // 30/12 : la scene reste montee sous la planche, cachee et en pause, le
  // temps d'un aller-retour (retour-vers-la-scene.spec).
  await expect(page.locator("[data-direction]")).toBeHidden();
});

test("de la planche a la scene : la planche reste au-dessus, puis s'en va par le trait", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
  await page.goto("/fr");
  await passerLeVoile(page);
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible({ timeout: 60_000 });
  await truelle(page).focus();
  await page.keyboard.press("ArrowLeft");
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
  await passerLeVoile(page);
  await expect(page.locator("[data-direction] canvas")).toBeAttached({ timeout: 60_000 });
  await page.waitForTimeout(3000);
  expect(await page.evaluate(() => (window as unknown as { __vu: unknown }).__vu)).toEqual({ amatl: false, bascule: false });
});