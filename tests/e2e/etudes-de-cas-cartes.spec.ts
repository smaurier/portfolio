import { test, expect, devices } from "@playwright/test";

/**
 * LES ETUDES DE CAS SUR LA CARTE DE VERRE (23/12, issue #280, DA-06). Leurs
 * paragraphes etaient poses sans carte, en gris translucide, sur le ciel
 * turquoise ou le sol clair. Chaque section repose maintenant sur la carte
 * de verre du reste du site.
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

for (const projet of ["nuada", "kleyfrance", "synapse"]) {
  test(`/fr/projets/${projet} : chaque section repose sur une carte`, async ({ page }) => {
    await page.goto(`/fr/projets/${projet}?veille=off`);
    await page.locator(".projetDetailSection").first().waitFor({ state: "attached", timeout: 30_000 });
    const sansCarte = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".projetDetailSection")]
        .filter((s) => {
          const cs = getComputedStyle(s);
          if (cs.backgroundImage !== "none") return false;
          // Une couleur de fond assez dense pour porter le texte.
          const alpha = /rgba\([^)]*,\s*([\d.]+)\)/.exec(cs.backgroundColor)?.[1];
          const opaque = /^rgb\(/.test(cs.backgroundColor);
          return !(opaque || (alpha !== undefined && Number(alpha) >= 0.3));
        })
        .map((s) => s.querySelector("h2")?.textContent ?? "?"),
    );
    expect(sansCarte).toEqual([]);
  });
}
