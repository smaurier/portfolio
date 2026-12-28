import { test, expect, devices } from "@playwright/test";

/**
 * LA LIGNE DE VOYAGE S'ENTEND, ELLE NE SE POSE PLUS SUR L'ECRAN (28/12, N14
 * et issue #266). Sylvain, 21/12 : « ces phrases qui s'integrent tres mal
 * [...] ca se met a plusieurs endroits ». Pendant un voyage, la meme phrase
 * s'affichait au centre du cadre et en tete de la page d'arrivee ; a 320 x 256,
 * les commandes recouvraient celle du centre. Elle reste un message de statut
 * (RGAA 7.5), lu sans deplacer le focus ; la ligne de tete, seule, se voit.
 * Vu rouge sur la prod le 28/12.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } });

test("pendant un voyage, la ligne de seuil est annoncee sans etre affichee", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?shaders-prod&veille=off");
  for (let i = 0; i < 200; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") break;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
  await page.getByRole("navigation", { name: /principale|Navigation/i }).first().getByRole("link", { name: "Services" }).click();
  const ligne = page.locator("p.seuilVoyage[role=status]");
  await expect(ligne).not.toHaveText("", { timeout: 10_000 });
  const boite = await ligne.boundingBox();
  expect(boite, "la ligne existe").not.toBeNull();
  expect(boite!.width * boite!.height, "la ligne n'occupe plus l'ecran").toBeLessThanOrEqual(1);
});

/**
 * A 320 x 256 (un agrandissement a 400 %), les commandes recouvraient la ligne
 * de tete (28/12, issue #266, RGAA 10.11). Elle repete le statut deja annonce
 * et ses mots sont une narration : sous 320 px de haut, elle ne s'affiche
 * pas. Vu rouge sur la prod le 28/12 (Commandes de la scene et Boussole).
 */
test("a 320 x 256, aucune commande ne recouvre la ligne de tete", async ({ browser }) => {
  test.setTimeout(150_000);
  const ctx = await browser.newContext({ ...devices["Desktop Chrome"], viewport: { width: 320, height: 256 } });
  const page = await ctx.newPage();
  await page.goto("/fr/services?shaders-prod&veille=off");
  for (let i = 0; i < 200; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") break;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(1500);
  const recouvrent = await page.evaluate(() => {
    const tete = document.querySelector("[data-seuil-tete]");
    if (!tete || !tete.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return [];
    const r = tete.getBoundingClientRect();
    return [...document.querySelectorAll("[data-scene-controls]")]
      .filter((c) => {
        const b = c.getBoundingClientRect();
        return b.width > 0 && c.checkVisibility({ opacityProperty: true }) && !(b.right <= r.left || b.left >= r.right || b.bottom <= r.top || b.top >= r.bottom);
      })
      .map((c) => c.getAttribute("aria-label") || c.className);
  });
  expect(recouvrent).toEqual([]);
  await ctx.close();
});
