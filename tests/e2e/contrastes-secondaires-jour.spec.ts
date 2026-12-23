import { test, expect, devices, type Page } from "@playwright/test";
import { composer, parseCouleurCss, ratioDeContraste, type Rgb, type Rgba } from "../../src/lib/contraste-wcag";

/**
 * LES TEXTES SECONDAIRES DE LA FACE JOUR A 4,5:1 (23/12, issue #264, A11Y-05,
 * WCAG 1.4.3). Les liens de langue (12 px, encre a 60 %) etaient a 4,07:1 et
 * les etiquettes des cartes de projet (12 px, 55 %) a 3,5:1 sur le papier.
 * L'oracle compose la couleur du texte, son opacite et celles de ses
 * ancetres, sur le fond compose derriere lui.
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 1440, height: 900 }, colorScheme: "light" });

type Lecture = { couleur: string; opacite: number; fonds: string[]; page: string; texte: string };

async function lire(page: Page, selecteur: string): Promise<Lecture[]> {
  // Mesurer une fois le texte pose, pas pendant un fondu d'arrivee.
  await page.waitForFunction((sel) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    let o = 1;
    for (let e: Element | null = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
    return o > 0.3;
  }, selecteur, { timeout: 30_000 });
  return page.evaluate((sel) => {
    return [...document.querySelectorAll<HTMLElement>(sel)].slice(0, 6).map((el) => {
      let opacite = 1;
      const fonds: string[] = [];
      for (let e: Element | null = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        opacite *= Number(cs.opacity);
        fonds.push(cs.backgroundColor);
      }
      return { couleur: getComputedStyle(el).color, opacite, fonds, page: getComputedStyle(document.body).backgroundColor, texte: el.textContent?.trim().slice(0, 20) ?? "" };
    });
  }, selecteur);
}

function ratio(l: Lecture): number {
  let fond: Rgb = composer(parseCouleurCss(l.page), [255, 255, 255]);
  for (const c of [...l.fonds].reverse()) fond = composer(parseCouleurCss(c), fond);
  const [r, g, b, a] = parseCouleurCss(l.couleur);
  const texte: Rgba = [r, g, b, a * l.opacite];
  return Math.round(ratioDeContraste(composer(texte, fond), fond) * 100) / 100;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("nahual-theme", "light");
    localStorage.setItem("nahual-couche", "parole");
    localStorage.setItem("nahual-reading-mode", "1");
  });
});

test("face jour : les liens de langue font 4,5:1", async ({ page }) => {
  await page.goto("/fr?veille=off");
  const liens = await lire(page, '.langSwitcher a:not([aria-current="true"])');
  expect(liens.length).toBeGreaterThan(0);
  for (const l of liens) expect.soft(ratio(l), `lien ${l.texte}`).toBeGreaterThanOrEqual(4.5);
});

test("face jour : les etiquettes des cartes de projet font 4,5:1", async ({ page }) => {
  await page.goto("/fr/projets?veille=off");
  const etiquettes = await lire(page, ".projectCaseDetails dt");
  expect(etiquettes.length).toBeGreaterThan(0);
  for (const l of etiquettes) expect.soft(ratio(l), `etiquette ${l.texte}`).toBeGreaterThanOrEqual(4.5);
});
