import { test, expect, devices } from "@playwright/test";
import { passerLeVoile } from "./voile";

/**
 * DEUX DETAILS D'ACCESSIBILITE (23/12, issue #269, A11Y-19 et A11Y-21). Le
 * lien d'evitement apparaissait par-dessus le logo, en haut a gauche ; et le
 * champ Volume gardait l'anneau natif de 1 px, pas celui du site.
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

test("le lien d'evitement ne couvre pas le logo", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?veille=off");
  await passerLeVoile(page);
  await page.keyboard.press("Tab");
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const lien = document.activeElement as HTMLElement;
    const logo = document.querySelector(".logoLink") as HTMLElement | null;
    const a = lien.getBoundingClientRect();
    const b = logo?.getBoundingClientRect();
    const chevauche = !!b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    return { focalise: lien.className, chevauche };
  });
  expect(r.focalise, "le premier Tab va au lien d'evitement").toMatch(/skipNav/);
  expect(r.chevauche, "le lien d'evitement couvre le logo").toBe(false);
});

test("le champ Volume porte l'anneau de focus du site", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?veille=off");
  await passerLeVoile(page);
  await page.keyboard.press("Tab");
  const anneau = await page.evaluate(() => {
    const v = document.querySelector<HTMLInputElement>('input[type="range"][aria-label*="olume"]');
    if (!v) return null;
    v.focus();
    const cs = getComputedStyle(v);
    return { style: cs.outlineStyle, largeur: cs.outlineWidth };
  });
  expect(anneau).not.toBeNull();
  expect(anneau).toEqual({ style: "solid", largeur: "2px" });
});
