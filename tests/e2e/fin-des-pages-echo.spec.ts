import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LA SUITE A NU (09/12, E3, choix de Sylvain sur planche : B).
 *
 * Les quatre pages echo finissent sur leur image (E2) et proposent la suite
 * dans la course du soleil. La carte qui portait le nom de la direction et le
 * lien cachait le bas de l'image (les jambes du cerf a l'Est, la Piedra au
 * Sud, les Cihuateteo a l'Ouest) : le nom et le lien se posent desormais a
 * nu sur l'image, avec le halo des noms de la rose, le lien souligne comme
 * eux. La grammaire de la fin de l'accueil.
 *
 * ET LE LIEN SE VOIT AUSSI AU CLAVIER ET AU LECTEUR D'ECRAN. La cloture etait
 * `aria-hidden`, son lien hors de l'ordre de tabulation (29/08) : elle se
 * placait alors AVANT le <main> et brouillait la hierarchie. Depuis le 13/09
 * elle vient apres : le masquage ne protegeait plus rien et cachait un lien
 * visible. Elle devient une navigation nommee par sa direction.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;
const BUREAU_1440 = { ...BUREAU, viewport: { width: 1440, height: 900 } };

const PAGES = [
  { chemin: "fr/services", direction: "Est · Tlahuizcalpan", suite: /^Sud · Turquoise/ },
  { chemin: "fr/projets", direction: "Sud · Huitztlampa", suite: /^Ouest · Cendre/ },
  { chemin: "fr/contact", direction: "Ouest · Cihuatlampa", suite: /^Nord · Obsidienne/ },
  { chemin: "fr/memoire", direction: "Nord · Mictlampa", suite: /^Retour au Centre/ },
];

async function enBas(page: Page, chemin: string) {
  await page.goto(`/${chemin}?shaders-prod&veille=off`);
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(2500);
}

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", BUREAU_1440]] as const) {
  test.describe(nom, () => {
    test.use({ ...appareil });

    test("chaque page echo finit sur son image, le nom et la suite a nu, et la suite s'atteint au clavier", async ({ page }) => {
      test.setTimeout(240_000);
      for (const { chemin, direction, suite } of PAGES) {
        await enBas(page, chemin);
        const cloture = page.getByRole("navigation", { name: direction });
        await expect(cloture, `${chemin} : la cloture est une navigation nommee`).toBeVisible();

        const carte = await cloture.evaluate((c) => {
          const cs = getComputedStyle(c);
          const avant = getComputedStyle(c, "::before");
          return {
            fond: cs.backgroundImage !== "none" || cs.backgroundColor !== "rgba(0, 0, 0, 0)",
            flou: cs.backdropFilter !== "none",
            // Le style calcule d'un pseudo-element garde son contenu et son
            // degrade meme cache : c'est son `display` qui dit s'il se dessine.
            cadre: avant.display !== "none" && avant.content !== "none" && avant.backgroundImage !== "none",
          };
        });
        expect(carte, `${chemin} : plus de carte sur l'image`).toEqual({ fond: false, flou: false, cadre: false });

        // S10 (RGAA 8.7) : le nom nahuatl de la direction est balise comme tel,
        // depuis que la cloture est lue (09/12).
        await expect(cloture.locator('h2 [lang="nah"]'), `${chemin} : le nom nahuatl porte sa langue`).toHaveCount(1);

        const lien = cloture.getByRole("link", { name: suite });
        await expect(lien, `${chemin} : la suite est visible`).toBeVisible();
        const style = await lien.evaluate((a) => ({ souligne: getComputedStyle(a).textDecorationLine.includes("underline"), tab: a.tabIndex }));
        expect(style.souligne, `${chemin} : le lien se lit comme un lien`).toBe(true);
        expect(style.tab, `${chemin} : le lien est dans l'ordre de tabulation`).toBeGreaterThanOrEqual(0);
        expect((await lien.boundingBox())!.height, `${chemin} : cible`).toBeGreaterThanOrEqual(44);
      }
    });
  });
}
