import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LES QUATRE CHIFFRES DE L'ACCUEIL (10/12, E5, choix de Sylvain : B).
 *
 * Le panel : rien n'indiquait qu'on pouvait defiler, ni ou l'on en etait ;
 * sur telephone, pendant la descente, plus rien a toucher. I II III IV en
 * bas : le chapitre courant, et un geste pour aller a chacun.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

async function arriver(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-sound-choice", "off"));
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1500);
}

const jauge = (page: Page) => page.getByRole("navigation", { name: "Aller à un chapitre" });

for (const [nom, appareil] of [["bureau", { ...BUREAU, viewport: { width: 1280, height: 800 } }], ["telephone", PIXEL_7]] as const) {
  test.describe(nom, () => {
    test.use({ ...appareil, colorScheme: "dark" });

    test("quatre chiffres, le I d'abord, l'invitation, et rien ne se chevauche", async ({ page }) => {
      test.setTimeout(180_000);
      await arriver(page);
      const boutons = jauge(page).getByRole("button");
      await expect(boutons).toHaveCount(4);
      await expect(boutons.first()).toHaveAttribute("aria-current", "step");
      await expect(page.getByText("Descends le récit")).toBeVisible();
      for (const b of await boutons.all()) {
        const r = (await b.boundingBox())!;
        expect(r.height, "cible").toBeGreaterThanOrEqual(44);
      }
      const chevauchements = await page.evaluate(() => {
        const nav = document.querySelector("[data-jauge-recit] nav")!.getBoundingClientRect();
        return [...document.querySelectorAll("[data-scene-controls], [data-scene-controls] *")]
          .filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
          .map((e) => ({ e, r: e.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height > 0 && r.left < nav.right && r.right > nav.left && r.top < nav.bottom && r.bottom > nav.top)
          .map(({ e }) => e.getAttribute("aria-label") || e.textContent?.trim() || e.tagName);
      });
      expect(chevauchements, "la jauge ne couvre aucune commande").toEqual([]);
    });

    test("le II mene au chapitre II ; l'invitation part et ne revient pas ; la rose prend le relais", async ({ page }) => {
      test.setTimeout(180_000);
      await arriver(page);
      await jauge(page).getByRole("button", { name: "II · Le regard" }).click();
      await expect(jauge(page).getByRole("button", { name: "II · Le regard" })).toHaveAttribute("aria-current", "step", { timeout: 8000 });
      await expect(page.getByText("Descends le récit")).toHaveCount(0);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(1500);
      await expect(page.getByText("Descends le récit"), "l'invitation ne revient pas").toHaveCount(0);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect(page.locator("[data-jauge-recit]")).toHaveAttribute("data-visible", "false", { timeout: 8000 });
    });
  });
}

test("mouvement reduit : pas d'arc, pas de jauge", async ({ browser }) => {
  test.setTimeout(180_000);
  const ctx = await browser.newContext({ ...BUREAU, viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await arriver(page);
  await expect(jauge(page)).toBeHidden();
  await ctx.close();
});
