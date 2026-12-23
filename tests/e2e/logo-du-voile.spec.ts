import { test, expect, devices } from "@playwright/test";

/**
 * LE LOGO DU VOILE EST CELUI DU BANDEAU (21/12, lib/foyer recalageSignature).
 *
 * La signature « Nahual » du voile etait posee en dur le 31/08 sur le logo
 * du bandeau, pour que le vrai prenne exactement sa place a la levee du
 * voile. Le bandeau a change depuis : en prod le 21/12, elle etait 18 px
 * trop haut au bureau, decalee au telephone, et la planche du temps 2
 * (`Downloads/nahual-temps2-2112`, bandes C et D) montrait deux « Nahual »
 * l'un sous l'autre a la sortie du voile.
 *
 * L'oracle : une fois l'icone du voile posee, son centre est celui de
 * l'icone du bandeau (a un pixel pres), et les deux mots ont la meme taille.
 */
// Sans `defaultBrowserType` : un appareil qui le porte ne se pose pas dans un groupe.
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _b, ...BUREAU } = devices["Desktop Chrome"];
const APPAREILS = {
  bureau: { ...BUREAU, viewport: { width: 1440, height: 900 } },
  telephone: PIXEL_7,
};

for (const [nom, appareil] of Object.entries(APPAREILS)) {
  test.describe(nom, () => {
    test.use({ ...appareil, colorScheme: "dark" });
    test(`${nom} : le logo du voile se pose sur celui du bandeau`, async ({ page }) => {
      test.setTimeout(120_000);
      await page.goto("/fr?veille=off");
      await page.waitForSelector('[data-testid="piedra-skeleton"][data-reveal-done="true"]', { timeout: 90_000 });
      // L'icone du voile apparait 760 ms apres, en 600 ms (piedra-skeleton.module.css).
      await page.waitForTimeout(1600);
      const m = await page.evaluate(() => {
        const centre = (el: Element | null) => {
          const b = el!.getBoundingClientRect();
          return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
        };
        const signature = document.querySelector('[data-testid="piedra-skeleton"] p[class*="logoSignature"]');
        const lien = document.querySelector(".logoLink");
        return {
          voile: centre(signature!.querySelector("img")),
          bandeau: centre(lien!.querySelector("img")),
          policeVoile: getComputedStyle(signature!).fontSize,
          policeBandeau: getComputedStyle(lien!.querySelector(".logoText")!).fontSize,
        };
      });
      expect.soft(Math.abs(m.voile.x - m.bandeau.x), "ecart horizontal des icones, en px").toBeLessThanOrEqual(1);
      expect.soft(Math.abs(m.voile.y - m.bandeau.y), "ecart vertical des icones, en px").toBeLessThanOrEqual(1);
      expect.soft(m.policeVoile, "taille du mot").toBe(m.policeBandeau);
    });
  });
}
