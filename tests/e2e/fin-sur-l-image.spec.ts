import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LA FIN SUR L'IMAGE (08/12, E2, choix de Sylvain sur planche).
 *
 * Sylvain, 08/12 : « le footer ne devrait pas venir comme ça. On devrait
 * aussi avoir une sorte de climax et pouvoir s'arreter dessus ». Mesure du
 * meme jour sur Pixel 7 : le pied de page (788 px, une colonne) entrait a
 * p = 0,855, au milieu de « IV · Les chemins », et masquait la cloture a
 * 0,98 : elle n'etait jamais vue. Sa hauteur etait comptee dans l'arc.
 *
 * Remplace `acte-de-sortie.spec.ts` et `arc-et-sortie.spec.ts` : l'acte de
 * sortie est retire, l'arc va jusqu'au bas de la page.
 *
 * Oracles :
 *  - sur les cinq pages, l'image finale (arc = 1) n'arrive qu'en bas ;
 *  - en bas, la bande couvre moins d'un cinquieme de l'ecran et garde la
 *    declaration d'accessibilite et le plan du site ;
 *  - sur telephone, en bas de l'accueil, la cloture se voit.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _d;
void _p;
const PAGES = ["fr", "fr/services", "fr/projets", "fr/contact", "fr/memoire"];

async function ouvrir(page: Page, chemin: string) {
  await page.goto("/" + chemin + "?shaders-prod");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 120_000 });
  await page.waitForTimeout(1500);
}

const arc = (page: Page) => page.evaluate(() => (window as unknown as { __nahualArc: { progress: { current: number } } }).__nahualArc.progress.current);

async function allerA(page: Page, y: "bas" | number) {
  await page.evaluate((y) => window.scrollTo({ top: y === "bas" ? document.documentElement.scrollHeight : y, behavior: "instant" }), y);
  await page.waitForTimeout(400);
}

for (const chemin of PAGES) {
  test(`/${chemin} : l'image finale n'arrive qu'en bas, et la bande ne la couvre pas`, async ({ page }) => {
    test.setTimeout(150_000);
    await ouvrir(page, chemin);
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const vh = await page.evaluate(() => innerHeight);
    await allerA(page, max - vh * 0.3);
    expect(await arc(page), "l'arc est deja fini a 0,3 fenetre du bas").toBeLessThan(1);
    await allerA(page, "bas");
    expect(await arc(page), "l'arc n'est pas fini en bas de page").toBeGreaterThan(0.999);

    const bande = await page.evaluate(() => {
      const f = document.querySelector("footer.siteFooter");
      const r = f!.getBoundingClientRect();
      const visible = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
      return { part: visible / innerHeight, texte: f!.textContent ?? "" };
    });
    expect(bande.part, "la bande est en bas").toBeGreaterThan(0);
    expect(bande.part, "la bande couvre l'image").toBeLessThan(0.2);
    expect(bande.texte).toContain("Accessibilité");
    expect(bande.texte).toContain("Plan du site");
  });
}

async function clotureEtBande(page: Page) {
  return page.evaluate(() => {
    const c = document.querySelector('[data-bloc="cloture"]');
    const f = document.querySelector("footer.siteFooter");
    if (!c || !f) return { visible: false, opacite: 0, chevauchement: -1 };
    let o = 1;
    for (let n: Element | null = c; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity || "1");
    return {
      visible: c.checkVisibility({ visibilityProperty: true }),
      opacite: o,
      // Le bas de ce qui est ECRIT (la rose est un calque plein ecran, 08/12).
      chevauchement: Math.max(0, Math.max(...[...c.querySelectorAll("a, p, h2")].map((e) => e.getBoundingClientRect().bottom)) - f.getBoundingClientRect().top),
    };
  });
}

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", { ...BUREAU, viewport: { width: 1440, height: 900 } }]] as const) {
  test.describe(nom, () => {
    test.use({ ...appareil });
    test("en bas de l'accueil, la cloture se voit, et la bande ne la recouvre pas", async ({ page }) => {
      test.setTimeout(150_000);
      await ouvrir(page, "fr");
      await allerA(page, "bas");
      await page.waitForTimeout(1200);
      const r = await clotureEtBande(page);
      expect(r.visible, "la cloture est masquee").toBe(true);
      expect(r.opacite, "la cloture est effacee").toBeGreaterThan(0.9);
      expect(r.chevauchement, "pixels de cloture sous la bande").toBe(0);
    });
  });
}
