import { test, expect, devices, type Page } from "@playwright/test";

/**
 * ECHAP FERME LA BOITE, ET RIEN D'AUTRE (22/12, issue #251, A11Y-03).
 *
 * Le raccourci global « Echap ramene au Centre » (keyboard-nav.tsx)
 * n'epargnait que les <dialog> natifs. La boussole detaillee et le menu
 * mobile sont des role="dialog" aria-modal="true" : Echap les fermait, puis
 * le raccourci global renvoyait a l'accueil. De Services, on arrivait sur /fr.
 */

async function passerLeVoile(page: Page) {
  for (let i = 0; i < 200; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") return;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
}

test.describe("au bureau", () => {
  const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
  test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

  test("Echap dans la boussole detaillee la ferme et laisse la page", async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto("/fr/services?veille=off");
    await passerLeVoile(page);
    const ouvrir = page.getByRole("button", { name: "Explorer les 5 directions" }).first();
    await ouvrir.click();
    const boite = page.locator('[role="dialog"][aria-modal="true"]').first();
    await boite.waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await expect(boite).toBeHidden();
    await page.waitForTimeout(2500);
    expect(new URL(page.url()).pathname, "Echap ne quitte pas la page").toBe("/fr/services");
  });
});

test.describe("au telephone", () => {
  const { defaultBrowserType: _ignore, ...pixel } = devices["Pixel 7"];
  test.use(pixel);

  test("Echap dans le menu le ferme et laisse la page", async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto("/fr/contact?veille=off");
    await passerLeVoile(page);
    await page.locator(".mobileMenuButton").click();
    const menu = page.locator("#mobile-menu-panel");
    await menu.waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await page.waitForTimeout(2500);
    expect(new URL(page.url()).pathname, "Echap ne quitte pas la page").toBe("/fr/contact");
  });
});
