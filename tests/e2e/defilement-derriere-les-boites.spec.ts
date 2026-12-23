import { test, expect, devices, type Page, type Locator } from "@playwright/test";

/**
 * LA PAGE NE BOUGE PAS DERRIERE UNE BOITE (22/12, issue #252, TEL-06).
 *
 * Ouvrir le menu ou la boussole posait `overflow: hidden` sur <body> ; mais
 * la racine du defilement est <html> (il porte `overflow-x: hidden`), et le
 * moteur lisse defile par programme : un glisse dans le menu ou dans les
 * Outils faisait avancer la page derriere, la molette aussi dans la
 * boussole. L'oracle fait un vrai geste (tactile au telephone, molette au
 * bureau) et lit `scrollY`.
 */

async function passerLeVoile(page: Page) {
  for (let i = 0; i < 200; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") return;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
}

/** Un glisse vers le haut qui commence au centre de `cible` (ou a ce point). */
async function glisser(page: Page, cible: Locator | { x: number; y: number }) {
  const boite = "x" in cible ? { ...cible, width: 0, height: 0 } : await cible.boundingBox();
  if (!boite) throw new Error("cible invisible");
  // Des evenements tactiles un par un : `synthesizeScrollGesture` ne fait
  // defiler aucune page dans ce navigateur, menu ferme compris (22/12).
  const cdp = await page.context().newCDPSession(page);
  const x = Math.round(boite.x + boite.width / 2);
  const y = Math.round(boite.y + boite.height / 2);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let k = 1; k <= 12; k++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - k * 30 }] });
    await page.waitForTimeout(16);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(1500);
}

const defilement = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

test.describe("au telephone", () => {
  const { defaultBrowserType: _ignore, ...pixel } = devices["Pixel 7"];
  test.use(pixel);

  test("menu ouvert : un glisse ne fait pas defiler la page", async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto("/fr?veille=off");
    await passerLeVoile(page);
    await page.locator(".mobileMenuButton").click();
    const menu = page.locator("#mobile-menu-panel");
    await menu.waitFor({ state: "visible" });
    const avant = await defilement(page);
    await glisser(page, { x: 206, y: 700 });
    expect(await defilement(page), "la page derriere le menu").toBe(avant);
    // Le meme geste, menu ferme, fait bien defiler : l'oracle peut rougir.
    await page.keyboard.press("Escape");
    await menu.waitFor({ state: "hidden" });
    await glisser(page, { x: 206, y: 700 });
    expect(await defilement(page), "sans menu, le geste fait defiler").toBeGreaterThan(avant);
  });

  test("Outils ouverts : un glisse sur le tiroir ne fait pas defiler la page", async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto("/fr?veille=off");
    await passerLeVoile(page);
    const bouton = page.locator("button[aria-controls]", { hasText: "Outils" }).first();
    await bouton.click();
    const tiroir = page.locator(`[id="${await bouton.getAttribute("aria-controls")}"]`);
    await tiroir.waitFor({ state: "visible" });
    const avant = await defilement(page);
    await glisser(page, tiroir);
    expect(await defilement(page), "la page derriere le tiroir").toBe(avant);
  });
});

test.describe("au bureau", () => {
  const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
  test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

  test("boussole ouverte : la molette ne fait pas defiler la page", async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto("/fr?veille=off");
    await passerLeVoile(page);
    await page.getByRole("button", { name: "Explorer les 5 directions" }).first().click();
    const boite = page.locator('[role="dialog"][aria-modal="true"]').first();
    await boite.waitFor({ state: "visible" });
    const avant = await defilement(page);
    await page.mouse.move(200, 450);
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(1500);
    expect(await defilement(page), "la page derriere la boussole").toBe(avant);
  });
});
