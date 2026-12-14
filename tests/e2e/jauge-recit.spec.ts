import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LES QUATRE CHIFFRES DE L'ACCUEIL (10/12, E5, choix de Sylvain : B).
 *
 * Le panel : rien n'indiquait qu'on pouvait defiler, ni ou l'on en etait ;
 * sur telephone, pendant la descente, plus rien a toucher. I II III IV en
 * bas : le chapitre courant, et un geste pour aller a chacun.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _e, ...ETROIT } = devices["Galaxy S9+"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _e;
void _d;

async function arriver(page: Page) {
  await page.addInitScript(() => localStorage.setItem("nahual-sound-choice", "off"));
  await page.goto("/fr?shaders-prod&veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1500);
}

const jauge = (page: Page) => page.getByRole("navigation", { name: "Aller à un chapitre" });

// Le telephone etroit (14/12, N2) : 320 px, ou la truelle, la jauge et la
// boussole ne tiennent plus sur une rangee.
for (const [nom, appareil] of [["bureau", { ...BUREAU, viewport: { width: 1280, height: 800 } }], ["telephone", PIXEL_7], ["telephone etroit", ETROIT]] as const) {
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
      // La jauge ET l'invitation : l'une comme l'autre se posait sur la
      // truelle au telephone (14/12, N2).
      const chevauchements = await page.evaluate(() => {
        const zones = [...document.querySelectorAll("[data-jauge-recit] nav, [data-jauge-recit] p")].map((e) => e.getBoundingClientRect());
        return [...document.querySelectorAll("[data-scene-controls], [data-scene-controls] *")]
          .filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
          .map((e) => ({ e, r: e.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height > 0 && zones.some((z) => r.left < z.right && r.right > z.left && r.top < z.bottom && r.bottom > z.top))
          .map(({ e }) => e.getAttribute("aria-label") || e.textContent?.trim() || e.tagName);
      });
      expect(chevauchements, "la jauge ne couvre aucune commande").toEqual([]);
      // Ni le bandeau, ni un texte qu'on lit (la carte du hero au premier ecran).
      const couverts = await page.evaluate(() => {
        const racine = document.querySelector("[data-jauge-recit]")!;
        const zones = [...racine.querySelectorAll("nav, p")].map((e) => e.getBoundingClientRect());
        const opacite = (el: Element) => {
          let o = 1;
          for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity || "1");
          return o;
        };
        return [...document.querySelectorAll("header a, header button, h1, h2, p, a[href]")]
          .filter((e) => !racine.contains(e) && e.checkVisibility({ visibilityProperty: true }) && opacite(e) > 0.4)
          .filter((e) => {
            const r = e.getBoundingClientRect();
            return r.width >= 2 && r.height >= 2 && zones.some((z) => r.left < z.right && r.right > z.left && r.top < z.bottom && r.bottom > z.top);
          })
          .map((e) => e.getAttribute("aria-label") || e.textContent?.trim().slice(0, 30) || e.tagName);
      });
      expect(couverts, "la jauge ne couvre ni le bandeau ni un texte").toEqual([]);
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
