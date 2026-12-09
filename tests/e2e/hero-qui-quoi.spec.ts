import { test, expect, devices, type Page } from "@playwright/test";

/**
 * QUI, ET QUOI, DES L'ACCUEIL (08/12, E8).
 *
 * Panel de visiteurs du 08/12 : quatre sur cinq n'apprenaient jamais le
 * metier de Sylvain ; « Nahual · studio de creation » ne dit ni qui ni
 * quoi. Choix de Sylvain : une ligne sous le titre, qui prend sur
 * l'accueil la place de la ligne de seuil.
 *
 * Oracles, en haut de l'accueil, sur telephone ET sur bureau : la carte du
 * hero montre le nom de Sylvain et son metier, et le lecteur d'ecran les
 * entend juste apres le titre.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

async function accueil(page: Page) {
  await page.goto("/fr?shaders-prod");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(2500);
}

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", { ...BUREAU, viewport: { width: 1440, height: 900 } }]] as const) {
  test.describe(nom, () => {
    test.use({ ...appareil });

    test("la carte du hero dit qui et quoi, a l'oeil et a l'oreille", async ({ page }) => {
      test.setTimeout(150_000);
      await accueil(page);
      const vue = await page.evaluate(() => {
        const bloc = document.querySelector('[data-bloc="hero"]');
        return [...(bloc?.querySelectorAll("p") ?? [])]
          .filter((p) => p.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
          .map((p) => p.textContent ?? "")
          .join(" ");
      });
      expect(vue, "visible dans la carte du hero").toMatch(/Sylvain Maurier/);
      expect(vue).toMatch(/sites web/);

      const entendu = await page.evaluate(() => {
        const h1 = document.querySelector("main .sr-only h1");
        return h1?.nextElementSibling?.textContent ?? "";
      });
      expect(entendu, "lu juste apres le titre").toMatch(/Sylvain Maurier/);
    });
  });
}
