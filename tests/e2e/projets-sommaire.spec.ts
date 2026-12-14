import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LE SOMMAIRE DE PROJETS (14/12, N3). Au telephone, Projets fait 11 ecrans ;
 * le titre arrive au deuxieme et les quatre etudes s'etalent sur six. Qui
 * cherche la quatrieme defilait six ecrans sans savoir qu'elle existait.
 *
 * Le sommaire tient sous l'introduction : le premier ecran reste a la scene
 * et a la ligne de seuil (la partition des pages echo), et la liste est a
 * un geste de l'arrivee. Chaque lien mene a sa carte, sous le bandeau ; et
 * le clavier continue DANS l'etude choisie, que la page glisse (le moteur
 * lisse, comme la jauge de l'accueil) ou saute (mouvement reduit).
 */
const { defaultBrowserType: _browser, ...PIXEL_7 } = devices["Pixel 7"];

async function openProjects(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem("nahual-sound-choice", "off"));
  await page.goto("/fr/projets?veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1500);
}

const tableOfContents = (page: Page) => page.getByRole("navigation", { name: "Les quatre projets" });

/** Le titre de la carte est dans le cadre, sous le bandeau, dans la moitie haute. */
async function headingSettledUnderBanner(page: Page, index: number): Promise<boolean> {
  return page.evaluate((i) => {
    const h2 = document.querySelectorAll("article.projectCase h2")[i];
    const banner = document.querySelector("header");
    if (!h2 || !banner) return false;
    const r = h2.getBoundingClientRect();
    return r.top >= banner.getBoundingClientRect().bottom && r.bottom <= innerHeight * 0.5;
  }, index);
}

async function focusIsInStudy(page: Page, index: number): Promise<boolean> {
  return page.evaluate((i) => {
    const study = document.querySelectorAll("article.projectCase")[i];
    return !!study && study.contains(document.activeElement);
  }, index);
}

for (const motion of ["no-preference", "reduce"] as const) {
  test.describe(`telephone, mouvement ${motion === "reduce" ? "reduit" : "libre"}`, () => {
    test.use({ ...PIXEL_7, reducedMotion: motion });

    test("un lien par etude, dans l'ordre, sous l'introduction et apres le premier ecran", async ({ page }) => {
      test.setTimeout(180_000);
      await openProjects(page);
      const links = tableOfContents(page).getByRole("link");
      await expect(links).toHaveCount(4);
      const headings = (await page.locator("article.projectCase h2").allTextContents()).map((t) => t.trim());
      const names = (await links.allTextContents()).map((t) => t.trim());
      expect(names).toEqual(headings);

      const place = await page.evaluate(() => {
        const nav = document.querySelector('nav[aria-label="Les quatre projets"]');
        const first = document.querySelector("article.projectCase");
        if (!nav || !first) return null;
        return {
          top: (nav.getBoundingClientRect().top + scrollY) / innerHeight,
          beforeFirstStudy: Boolean(nav.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING),
        };
      });
      expect(place, "le sommaire existe").not.toBeNull();
      expect(place!.beforeFirstStudy, "le sommaire precede la premiere etude").toBe(true);
      expect(place!.top, "le premier ecran reste a la scene et au seuil").toBeGreaterThanOrEqual(0.9);
      expect(place!.top, "a un geste de l'arrivee").toBeLessThanOrEqual(1.5);
    });

    test("au doigt, le dernier lien mene a sa carte, sous le bandeau", async ({ page }) => {
      test.setTimeout(180_000);
      await openProjects(page);
      const last = tableOfContents(page).getByRole("link").last();
      await last.scrollIntoViewIfNeeded();
      await page.waitForTimeout(800);
      await last.tap();
      await expect.poll(() => headingSettledUnderBanner(page, 3), { timeout: 6000 }).toBe(true);
      await expect(page.locator("article.projectCase").last()).toHaveCSS("opacity", "1", { timeout: 3000 });
    });

    test("au clavier, Entree sur un lien puis Tab continue dans l'etude choisie", async ({ page }) => {
      test.setTimeout(180_000);
      await openProjects(page);
      const third = tableOfContents(page).getByRole("link").nth(2);
      await third.focus();
      await page.keyboard.press("Enter");
      await expect.poll(() => headingSettledUnderBanner(page, 2), { timeout: 6000 }).toBe(true);
      await page.keyboard.press("Tab");
      expect(await focusIsInStudy(page, 2), "la tabulation suivante tombe dans la troisieme etude").toBe(true);
    });
  });
}

test.describe("bureau", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("le lien mene a sa carte, sous le bandeau", async ({ page }) => {
    test.setTimeout(180_000);
    await openProjects(page);
    const second = tableOfContents(page).getByRole("link").nth(1);
    await second.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await second.click();
    await expect.poll(() => headingSettledUnderBanner(page, 1), { timeout: 6000 }).toBe(true);
  });
});
