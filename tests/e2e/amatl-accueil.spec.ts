import { expect, test, type Browser } from "@playwright/test";

/**
 * L'AMATL SUR L'ACCUEIL (12/12/2026, K4) : quand le site s'ouvre sur la
 * couche amatl (mouvement reduit, pas de WebGL, connexion degradee, ou choix
 * memorise), l'accueil monte la planche du Centre a la place de la scene 3D,
 * dans le meme calque. Design : docs/superpowers/specs/2026-11-02-trois-couches-design.md ;
 * la planche : docs/da/amatl-cahier-dessin.md, sections 6 et 7.
 *
 * Ce que ce test garde : une couche a la fois (jamais la planche ET le
 * canvas WebGL), la planche peinte en deux temps (son premier dessin dans la
 * page, le reste charge ensuite), et la face de nuit du site qui devient
 * celle de la planche.
 */

async function ouvrir(browser: Browser, options: { reduitLeMouvement?: boolean; nuit?: boolean } = {}) {
  const ctx = await browser.newContext({
    reducedMotion: options.reduitLeMouvement ? "reduce" : "no-preference",
    colorScheme: options.nuit ? "dark" : "light",
  });
  const page = await ctx.newPage();
  await page.goto("/fr");
  return { ctx, page };
}

test("la couche amatl : la planche du Centre a la place de la scene 3D", async ({ browser }) => {
  const { ctx, page } = await ouvrir(browser, { reduitLeMouvement: true });
  const planche = page.locator('[data-amatl="jade"] svg.amatl-planche');
  await expect(planche).toBeVisible({ timeout: 30_000 });
  // Une couche a la fois : le calque de la scene WebGL (data-direction) n'est
  // pas monte. Les autres canvas de la page (le miroir du theme) sont en 2D.
  await expect(page.locator("[data-direction] canvas")).toHaveCount(0);
  // Le calque reste cache aux lecteurs d'ecran, comme la scene : son
  // equivalent textuel vit dans la page.
  await expect(page.locator('[data-amatl="jade"]')).toHaveAttribute("aria-hidden", "true");
  // Aucun lien dans le calque cache (axe : aria-hidden-focus).
  await expect(page.locator('[data-amatl="jade"] a')).toHaveCount(0);
  await ctx.close();
});

test("la planche en deux temps : le cerf dans le premier fichier, le reste charge ensuite", async ({ browser }) => {
  const { ctx, page } = await ouvrir(browser, { reduitLeMouvement: true });
  const reste = page.waitForResponse((r) => r.url().includes("/amatl/centre-reste.svg") && r.ok(), { timeout: 30_000 });
  await expect(page.locator('[data-amatl="jade"] symbol#am-s-cerf-debout-e')).toHaveCount(1, { timeout: 30_000 });
  await reste;
  await ctx.close();
});

test("la face de nuit du site est celle de la planche", async ({ browser }) => {
  const { ctx, page } = await ouvrir(browser, { reduitLeMouvement: true, nuit: true });
  await expect(page.locator('[data-amatl="jade"] [data-face]')).toHaveAttribute("data-face", "nuit", { timeout: 30_000 });
  await ctx.close();
});

test("la machine suit : la scene 3D, pas la planche", async ({ browser }) => {
  const { ctx, page } = await ouvrir(browser);
  await expect(page.locator("[data-direction] canvas")).toBeAttached({ timeout: 30_000 });
  await expect(page.locator("[data-amatl]")).toHaveCount(0);
  await ctx.close();
});
