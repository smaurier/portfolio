import { devices, expect, test } from "@playwright/test";

/**
 * SUR LA PLANCHE, UNE CARTE COUVRE LE DESSIN (31/12/2026, #281). Constat
 * d'audit : au telephone, a l'Ouest, les cartes de verre laissaient voir le
 * soleil et le cerf dessines derriere le texte. La planche n'est pas une
 * scene qu'on devine sous un verre : son trait est net, il se lit a travers.
 * Le jour, chaque carte est deja une feuille (0,86) ; la nuit, sur la
 * planche, elle le devient aussi. Ne compte que ce qui porte une plaque : les
 * legendes nues (la ligne de seuil, le titre du silence) sont voulues ainsi.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;

const PAGES = { centre: "/fr", est: "/fr/services", sud: "/fr/projets", ouest: "/fr/contact", nord: "/fr/memoire" } as const;
const COUVRE = 0.8;

for (const face of ["dark", "light"] as const) {
  test.describe(`telephone, face ${face === "light" ? "jour" : "nuit"}`, () => {
    test.use({ ...PIXEL_7, colorScheme: face });

    for (const [nom, chemin] of Object.entries(PAGES)) {
      test(`${nom} : chaque plaque couvre la planche`, async ({ page }) => {
        test.setTimeout(180_000);
        await page.addInitScript(() => localStorage.setItem("nahual-couche", "amatl"));
        await page.goto(`${chemin}?veille=off`);
        await expect(page.locator("[data-amatl] svg.amatl-planche")).toBeVisible({ timeout: 90_000 });
        const minces = new Map<string, number>();
        for (let i = 0; i <= 10; i++) {
          await page.evaluate((f) => window.scrollTo(0, f * (document.documentElement.scrollHeight - innerHeight)), i / 10);
          await page.waitForTimeout(900);
          const vus = await page.evaluate(() => {
            const rgba = /rgba\([^)]*,\s*([\d.]+)\)/g;
            // La part de la planche qu'une boite cache : sa couleur, et la pierre la plus claire de son degrade.
            const cache = (s: CSSStyleDeclaration) => {
              const m = /rgba?\(([^)]+)\)/.exec(s.backgroundColor);
              const p = m ? m[1].split(",").map(Number) : [];
              const fond = p.length > 3 ? p[3] : p.length ? 1 : 0;
              const degrade = [...s.backgroundImage.matchAll(rgba)].map((g) => Number(g[1]));
              return 1 - (1 - fond) * (degrade.length ? 1 - Math.min(...degrade) : 1);
            };
            const out: [string, number][] = [];
            for (const e of document.querySelectorAll<HTMLElement>("main :is(p, h2, h3, li, blockquote, figcaption)")) {
              const r = e.getBoundingClientRect();
              if (r.width < 2 || r.bottom < 60 || r.top > innerHeight - 40 || (e.textContent ?? "").trim().length < 4) continue;
              let opacite = 1;
              let passe = 1;
              for (let n: HTMLElement | null = e; n && n.tagName !== "BODY"; n = n.parentElement) {
                const s = getComputedStyle(n);
                opacite *= Number(s.opacity);
                passe *= 1 - cache(s);
              }
              if (opacite >= 0.5 && passe < 0.99) out.push([(e.textContent ?? "").trim().slice(0, 32), 1 - passe]);
            }
            return out;
          });
          for (const [texte, part] of vus) if (part < COUVRE) minces.set(texte, Number(part.toFixed(2)));
        }
        expect([...minces], `des plaques laissent voir la planche (part cachee < ${COUVRE})`).toEqual([]);
      });
    }
  });
}
