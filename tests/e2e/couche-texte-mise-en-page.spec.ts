import { test, expect, devices } from "@playwright/test";

/**
 * LA COUCHE TEXTE, UNE VRAIE PAGE DE LECTURE (28/12, issue #258). Elle
 * ressemblait a un etat d'erreur : une colonne etroite decalee a gauche (au
 * telephone, le couloir de 72 px des commandes de scene restait, sans les
 * commandes), un fond uni sans rien de la direction. Desormais : la colonne
 * centree, mesuree pour la lecture, et un filet a la couleur de la
 * direction. Vu rouge sur la prod le 28/12.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;
const PAGES = ["/fr/services", "/fr/projets", "/fr/contact", "/fr/memoire"];

for (const [appareil, opts] of [["telephone", PIXEL_7], ["bureau", { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } }]] as const) {
  for (const chemin of PAGES) {
    test(`couche Texte, ${appareil}, ${chemin} : colonne centree et filet de la direction`, async ({ browser }) => {
      test.setTimeout(120_000);
      const ctx = await browser.newContext({ ...opts });
      await ctx.addInitScript(() => localStorage.setItem("nahual-couche", "parole"));
      const page = await ctx.newPage();
      await page.goto(`${chemin}?veille=off`);
      await expect(page.locator("body")).toHaveClass(/reading-mode/, { timeout: 60_000 });
      const mesure = await page.evaluate(() => {
        const colonne = document.querySelector("main[data-direction] .contentPage") as HTMLElement | null;
        const main = document.querySelector("main[data-direction]") as HTMLElement | null;
        if (!colonne || !main) return null;
        const r = colonne.getBoundingClientRect();
        const largeur = document.documentElement.clientWidth;
        const style = getComputedStyle(main);
        return { gauche: r.left, droite: largeur - r.right, largeur, filet: parseFloat(style.borderTopWidth) };
      });
      expect(mesure, "la colonne existe").not.toBeNull();
      expect(Math.abs(mesure!.gauche - mesure!.droite), `marges ${mesure!.gauche.toFixed(0)} / ${mesure!.droite.toFixed(0)}`).toBeLessThanOrEqual(mesure!.largeur * 0.1);
      expect(mesure!.filet, "un filet a la couleur de la direction").toBeGreaterThan(0);
      await ctx.close();
    });
  }
}
