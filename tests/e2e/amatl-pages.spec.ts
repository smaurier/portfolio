import { expect, test } from "@playwright/test";

/**
 * LES PLANCHES DES DIRECTIONS SUR LEURS PAGES (12/12/2026, K4). Comme
 * l'accueil (amatl-accueil.spec) : sur la couche amatl, la page monte sa
 * planche a la place de la scene 3D, une couche a la fois. Le dessin :
 * docs/da/amatl-cahier-dessin.md, section 8 pour l'Est.
 *
 * Deux regimes. En mouvement reduit, l'arc du site ne progresse pas
 * (scene-refs-context) : la planche est posee a sa fin, une image complete.
 * Sinon (ici, l'amatl choisi et memorise), elle raconte au defilement : le
 * gel de l'Est tient en haut de page et eclate en bas.
 */

test("Services, mouvement reduit : la planche de l'Est a la place de la scene 3D, posee a sa fin", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/fr/services");
  const calque = page.locator('[data-amatl="dore"]');
  await expect(calque.locator("svg.amatl-planche")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("[data-direction] canvas")).toHaveCount(0);
  await expect(calque).toHaveAttribute("aria-hidden", "true");
  await expect(calque.locator("a")).toHaveCount(0);
  await expect(calque.locator("[data-gel]")).toHaveAttribute("data-gel", "eclate", { timeout: 15_000 });
  await ctx.close();
});

test("Services, l'amatl choisi : le gel tient en haut de page et eclate en bas", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "no-preference" });
  await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
  const page = await ctx.newPage();
  await page.goto("/fr/services");
  const cadre = page.locator('[data-amatl="dore"] [data-gel]');
  await expect(cadre).toHaveAttribute("data-gel", "pris", { timeout: 30_000 });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  // La volee des dards prend un peu plus d'une seconde, puis la glace eclate.
  await expect(cadre).toHaveAttribute("data-gel", "eclate", { timeout: 15_000 });
  await ctx.close();
});

test("Projets, mouvement reduit : la planche du Sud, posee a sa fin (la trace du feu, les colibris aux fleurs)", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/fr/projets");
  const calque = page.locator('[data-amatl="turquoise"]');
  await expect(calque.locator("svg.amatl-planche")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("[data-direction] canvas")).toHaveCount(0);
  await expect(calque.locator("a")).toHaveCount(0);
  await expect(calque.locator("[data-feu]")).toHaveAttribute("data-feu", "trace", { timeout: 15_000 });
  await expect(calque.locator("#am-colibri1")).toBeVisible();
  await ctx.close();
});

test("Projets, l'amatl choisi : le feu attend en haut de page, sa trace est la en bas", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "no-preference" });
  await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
  const page = await ctx.newPage();
  await page.goto("/fr/projets");
  const cadre = page.locator('[data-amatl="turquoise"] [data-feu]');
  await expect(cadre).toHaveAttribute("data-feu", "attend", { timeout: 30_000 });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  // Le trait tombe en 0,7 s, puis la trace se pose.
  await expect(cadre).toHaveAttribute("data-feu", "trace", { timeout: 15_000 });
  await ctx.close();
});
test("Contact, mouvement reduit : la planche de l'Ouest, posee a sa fin (le soir tombe)", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/fr/contact");
  const calque = page.locator('[data-amatl="cendre"]');
  await expect(calque.locator("svg.amatl-planche")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("[data-direction] canvas")).toHaveCount(0);
  await expect(calque.locator("a")).toHaveCount(0);
  await expect(calque.locator("[data-planche]")).toHaveAttribute("data-soir", "", { timeout: 15_000 });
  await ctx.close();
});

test("Contact, l'amatl choisi : le jour tient en haut de page, le soir est tombe en bas", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "no-preference" });
  await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
  const page = await ctx.newPage();
  await page.goto("/fr/contact");
  const cadre = page.locator('[data-amatl="cendre"] [data-planche]');
  await expect(cadre).toHaveAttribute("data-forme", /large|haute/, { timeout: 30_000 });
  await expect(cadre).not.toHaveAttribute("data-soir", "");
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(cadre).toHaveAttribute("data-soir", "", { timeout: 15_000 });
  await ctx.close();
});
test("Memoire, mouvement reduit : la planche du Nord, posee a sa fin (le chien jaune pres du cerf)", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/fr/memoire");
  const calque = page.locator('[data-amatl="obsidienne"]');
  await expect(calque.locator("svg.amatl-planche")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("[data-direction] canvas")).toHaveCount(0);
  await expect(calque.locator("a")).toHaveCount(0);
  await expect(calque.locator("[data-planche]")).toHaveAttribute("data-chiens", "reste", { timeout: 15_000 });
  await ctx.close();
});

test("Memoire, l'amatl choisi : pas de chiens en haut de page, le jaune reste pres du cerf en bas", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "no-preference" });
  await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
  const page = await ctx.newPage();
  await page.goto("/fr/memoire");
  const cadre = page.locator('[data-amatl="obsidienne"] [data-planche]');
  await expect(cadre).toHaveAttribute("data-face", /jour|nuit/, { timeout: 30_000 });
  await expect(cadre).not.toHaveAttribute("data-chiens", /./);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(cadre).toHaveAttribute("data-chiens", "reste", { timeout: 15_000 });
  await ctx.close();
});