import { test, expect, devices } from "@playwright/test";

/**
 * LE NUMERAL NE COUVRE PAS LE TITRE (23/12, issue #282, DA-09 et TEL-19). Le
 * chiffre romain des cartes de Memoire est pose en haut a droite, en
 * absolu : au telephone, « VIII » ecrasait la fin de « La tempete de petales
 * 3D », « VII » touchait son titre. L'oracle mesure les lignes de texte du
 * titre (pas sa boite) contre la boite du numeral.
 */
const { defaultBrowserType: _a, ...pixel } = devices["Pixel 7"];
const { defaultBrowserType: _b, ...bureau } = devices["Desktop Chrome"];

for (const [nom, appareil] of [["telephone", pixel], ["bureau", { ...bureau, viewport: { width: 1440, height: 900 } }]] as const) {
  test.describe(nom, () => {
    test.use(appareil);
    test(`${nom} : aucun numeral ne chevauche le texte de son titre`, async ({ page }) => {
      test.setTimeout(60_000);
      await page.addInitScript(() => {
        localStorage.setItem("nahual-couche", "parole");
        localStorage.setItem("nahual-reading-mode", "1");
      });
      await page.goto("/fr/memoire?veille=off");
      await page.locator(".memoireCard .cardIndex").first().waitFor({ state: "attached", timeout: 30_000 });
      const chevauchements = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".memoireCard")].flatMap((carte) => {
          const numeral = carte.querySelector<HTMLElement>(".cardIndex");
          const titre = carte.querySelector("h2");
          if (!numeral || !titre) return [];
          const n = numeral.getBoundingClientRect();
          const plage = document.createRange();
          plage.selectNodeContents(titre);
          const touche = [...plage.getClientRects()].some((l) => l.width > 0 && l.left < n.right && l.right > n.left && l.top < n.bottom && l.bottom > n.top);
          return touche ? [`${numeral.textContent} sur « ${titre.textContent?.trim()} »`] : [];
        }),
      );
      expect(chevauchements).toEqual([]);
    });
  });
}
