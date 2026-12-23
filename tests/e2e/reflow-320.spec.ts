import { test, expect, devices } from "@playwright/test";

/**
 * AUCUN DEFILEMENT HORIZONTAL A 320 PX (23/12, issue #266, A11Y-07, WCAG
 * 1.4.10). La cloture de page imposait 280 px de largeur minimale plus 56 px
 * de marges interieures : les pages de direction defilaient de cote
 * (scrollWidth 352 pour 320).
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 320, height: 640 } });

for (const route of ["/fr/services", "/fr/projets", "/fr/contact", "/fr/memoire", "/fr/accessibilite"]) {
  test(`${route} a 320 px : pas de defilement horizontal`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto(`${route}?veille=off`);
    await page.waitForTimeout(3000);
    const largeurs = await page.evaluate(() => {
      const trop = [...document.querySelectorAll("body *")]
        .filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest("[data-veil], [style*=fixed]") && getComputedStyle(e).position !== "fixed")
        .slice(0, 3)
        .map((e) => `${e.tagName}.${String(e.className).slice(0, 30)} ${Math.round(e.getBoundingClientRect().right)}`);
      return { defilement: document.documentElement.scrollWidth, fenetre: innerWidth, trop };
    });
    expect(largeurs.defilement, `largeur du document (debordent : ${largeurs.trop.join(" ; ")})`).toBeLessThanOrEqual(largeurs.fenetre);
  });
}
