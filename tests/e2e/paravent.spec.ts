import { expect, test, type Page } from "@playwright/test";
import { passerLeVoile } from "./voile";

/**
 * LE PARAVENT (30/12/2026). Sylvain, devant la planche d'intention : “ok pour
 * le paravent”. De la planche au texte, la planche se fige en quatre
 * panneaux qui se replient en accordeon vers la gauche et decouvrent le
 * texte ; du texte a la planche, ils se deplient, puis la vraie planche
 * prend la place. Sous mouvement reduit, la bascule reste directe. Les deux
 * faces, claire et obscure (Sylvain : “il faut bien prendre en compte les
 * versions claires et obscures”).
 * docs/da/transitions-couches-etat-de-l-art.md, section 6.
 */

const crans = (page: Page) => page.getByRole("radiogroup", { name: "Couche du site" }).getByRole("radio");

async function ouvrirSurLaPlanche(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
  await page.goto("/fr");
  await passerLeVoile(page);
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(1500);
}

/** La plus grande rotation lue sur les panneaux pendant le passage, en degres. */
async function suivreLePli(page: Page, sens: "replie" | "deplie") {
  return page.evaluate(async (s) => {
    let max = 0;
    let vu = false;
    const debut = performance.now();
    while (performance.now() - debut < 4000) {
      const p = document.querySelector(`[data-paravent="${s}"]`);
      if (p) {
        vu = true;
        for (const el of p.querySelectorAll<HTMLElement>("[data-panneau]")) {
          const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
          const angle = Math.abs((Math.atan2(-m.m13, m.m11) * 180) / Math.PI);
          max = Math.max(max, angle);
        }
      } else if (vu) break;
      await new Promise((r) => requestAnimationFrame(r));
    }
    return { vu, max };
  }, sens);
}

for (const face of ["light", "dark"] as const) {
  test.describe(`face ${face === "light" ? "claire" : "obscure"}`, () => {
    test.use({ colorScheme: face });

    test("de la planche au texte, le paravent se replie et decouvre le texte", async ({ page }) => {
      test.setTimeout(120_000);
      await ouvrirSurLaPlanche(page);
      const suivi = suivreLePli(page, "replie");
      await crans(page).nth(2).click();
      const { vu, max } = await suivi;
      expect(vu, "le paravent est la").toBe(true);
      expect(max, "ses panneaux se sont plies").toBeGreaterThan(45);
      await expect(page.locator("[data-paravent]")).toHaveCount(0, { timeout: 5_000 });
      await expect(page.locator("body")).toHaveClass(/reading-mode/);
      await expect(page.locator("[data-amatl]")).toHaveCount(0);
    });

    test("du texte a la planche, le paravent se deplie, puis la planche prend la place", async ({ page }) => {
      test.setTimeout(120_000);
      await ouvrirSurLaPlanche(page);
      await crans(page).nth(2).click();
      await expect(page.locator("[data-paravent]")).toHaveCount(0, { timeout: 5_000 });
      await page.waitForTimeout(800);
      const suivi = suivreLePli(page, "deplie");
      await crans(page).nth(1).click();
      const { vu, max } = await suivi;
      expect(vu, "le paravent est la").toBe(true);
      expect(max, "ses panneaux etaient plies").toBeGreaterThan(45);
      await expect(page.locator("[data-paravent]")).toHaveCount(0, { timeout: 5_000 });
      const planche = page.locator('[data-amatl="jade"]');
      await expect(planche.locator("svg.amatl-planche")).toBeVisible();
      await expect(planche).toHaveCSS("opacity", "1");
    });
  });
}

test("sous mouvement reduit, pas de paravent : la bascule est directe", async ({ browser }) => {
  test.setTimeout(120_000);
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await ouvrirSurLaPlanche(page);
  const suivi = suivreLePli(page, "replie");
  await crans(page).nth(2).click();
  expect((await suivi).vu).toBe(false);
  await expect(page.locator("body")).toHaveClass(/reading-mode/);
  await ctx.close();
});
