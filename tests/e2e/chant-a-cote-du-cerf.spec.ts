import { devices, expect, test, type Page } from "@playwright/test";
import { boiteDuCerf, croise, textesDe } from "./cerf-et-texte";

/**
 * LE CHANT A COTE DU CERF, AU TELEPHONE (30/12/2026, #284 TEL-08). Constat
 * d'audit : “accueil : le poeme masque le cerf”, entre I et II. Le chant du
 * Centre (les Cantares, figure.cantar) parle de 0,32 a 0,50 de l'arc
 * (lib/partition-texte) ; au telephone, il ne doit couvrir le cerf a aucun
 * instant de sa tenue, ni par ses mots ni par sa plaque.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;

async function aLInstant(page: Page, t: number) {
  await page.addInitScript(() => localStorage.setItem("nahual-couche", "scene"));
  await page.goto(`/fr?t=${t}&v=2&shaders-prod&veille=off`);
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
  await page.waitForTimeout(2500);
}

const opacite = (page: Page) =>
  page.evaluate(() => {
    let o = 1;
    for (let n: Element | null = document.querySelector("figure.cantar"); n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity || "1");
    return o;
  });

for (const face of ["light", "dark"] as const) {
  test.describe(`telephone, face ${face === "light" ? "jour" : "nuit"}`, () => {
    test.use({ ...PIXEL_7, colorScheme: face });

    for (const t of [0.36, 0.41, 0.46]) {
      test(`a ${t} de l'arc, le chant ne couvre pas le cerf`, async ({ page }) => {
        test.setTimeout(150_000);
        await aLInstant(page, t);
        expect(await opacite(page), "le chant parle a cet instant").toBeGreaterThan(0.5);
        const cerf = await boiteDuCerf(page);
        expect(cerf, "le cerf est dans la scene").not.toBeNull();
        const plaque = await page.locator("figure.cantar").boundingBox();
        expect(plaque, "la figure a une boite").not.toBeNull();
        const mots = await textesDe(page, "figure.cantar :is(blockquote, figcaption)");
        const boites = [{ nom: "la plaque du chant", x: plaque!.x, y: plaque!.y, w: plaque!.width, h: plaque!.height }, ...mots];
        for (const m of boites) {
          const ou = { x: Math.round(m.x), y: Math.round(m.y), w: Math.round(m.w), h: Math.round(m.h) };
          expect(croise(m, cerf!), `« ${m.nom} » ${JSON.stringify(ou)} croise le cerf ${JSON.stringify(cerf)}`).toBe(false);
        }
      });
    }

    // Les deux temps : jamais deux textes lisibles l'un sur l'autre, et le
    // lecteur d'ecran garde les deux couches.
    test("le nahuatl puis sa traduction, jamais l'un sur l'autre", async ({ page }) => {
      test.setTimeout(150_000);
      for (const t of [0.36, 0.385, 0.39, 0.395, 0.44]) {
        await aLInstant(page, t);
        const [nah, trad] = await page.evaluate(() =>
          [".cantarNahuatl", ".cantar > blockquote:not(.cantarNahuatl)"].map((s) => Number(getComputedStyle(document.querySelector(s)!).opacity)),
        );
        expect(Math.min(nah, trad), `a ${t} : nahuatl ${nah}, traduction ${trad}`).toBeLessThan(0.05);
        await expect(page.locator("figure.cantar blockquote")).toHaveCount(2);
      }
    });
  });
}
