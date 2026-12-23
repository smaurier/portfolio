import { test, expect, devices } from "@playwright/test";
import { passerLeVoile } from "./voile";

/**
 * LE CHANT DE LA DIRECTION (11/09, M4 du backlog).
 *
 * La regle de Sylvain : l'accessibilite est un enrichissement pour tout le
 * monde. Le chant des Cantares n'est donc jamais en `sr-only` : il est dans
 * le flux de chaque page, sous la scene, et il reste la en mode recit
 * accessible (la scene coupee). DEUX couches depuis le 13/09, chacune dans
 * sa langue (RGAA 8.7) : le nahuatl, puis la traduction dans la langue du
 * visiteur. L'espagnol de l'edition n'apparait que pour un visiteur
 * hispanophone, pour qui il EST cette langue (retour Sylvain).
 *
 * Oracles : sur les cinq pages, la figure existe, porte le nahuatl et la
 * traduction du visiteur, JAMAIS l'espagnol en francais, et une fois la
 * page defilee jusqu'en bas
 * elle est dans la fenetre (pas seulement dans le DOM) ; puis, le mode
 * recit active, elle y est toujours. Sur le Centre, la figure a aussi une
 * fenetre dans l'arc (11/10) : l'oracle dedie est en bas de ce fichier.
 */
test.use({ ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } });

const PAGES = ["fr", "fr/services", "fr/projets", "fr/contact", "fr/memoire"];

for (const chemin of PAGES) {
  test(`/${chemin} : le chant est visible sous la scene et en mode recit`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.goto("/" + chemin + "?shaders-prod");
    await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
    await passerLeVoile(page);

    const figure = page.locator("figure.cantar");
    await expect(figure).toHaveCount(1);
    await expect(figure.locator("blockquote[lang='nah']")).toHaveCount(1);
    // En francais, la seconde couche est notre traduction, et l'espagnol de
    // l'edition n'est plus affiche (il reste cite dans la source).
    await expect(figure.locator("blockquote[lang='es']")).toHaveCount(0);
    await expect(figure.locator("blockquote.cantarOurs")).toHaveCount(1);
    await expect(figure.locator("figcaption cite")).toContainText("Cantares mexicanos");

    // Jamais cache : ni sr-only, ni display none.
    const clip = await figure.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { clip: cs.clip, position: cs.position, width: el.getBoundingClientRect().width, display: cs.display };
    });
    expect(clip.display).not.toBe("none");
    expect(clip.width).toBeGreaterThan(200);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(1500);
    await figure.scrollIntoViewIfNeeded();
    const box = await figure.boundingBox();
    expect(box, "la figure a une boite").not.toBeNull();
    expect(box!.y + box!.height, "dans la fenetre une fois en bas").toBeGreaterThan(0);
    expect(box!.y, "dans la fenetre une fois en bas").toBeLessThan(800);

    // Mode recit accessible (le cran du texte de la truelle, K2) : la scene est coupee, le chant reste.
    await page.getByRole("slider", { name: "Couche du site" }).focus();
    await page.keyboard.press("End");
    await expect(page.locator("body")).toHaveClass(/reading-mode/);
    await figure.scrollIntoViewIfNeeded();
    await expect(figure).toBeVisible();
    const boxRecit = await figure.boundingBox();
    expect(boxRecit!.width).toBeGreaterThan(200);
  });
}

test("/es : l'espagnol de l'edition EST la langue du visiteur, il s'affiche", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/es?shaders-prod");
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
  const figure = page.locator("figure.cantar");
  await expect(figure.locator("blockquote[lang='nah']")).toHaveCount(1);
  await expect(figure.locator("blockquote[lang='es']")).toHaveCount(1);
  // Et pas de troisieme couche : l'espagnol ne se traduit pas en espagnol.
  await expect(figure.locator("blockquote.cantarOurs")).toHaveCount(0);
});

/**
 * LE CHANT DU CENTRE TIENT SA FENETRE (11/10, partition du texte) : visible
 * au milieu de sa fenetre (0,41), efface dans le silence du climax (0,72),
 * et toujours dans le flux, lisible, en mode recit.
 */
async function opaciteEffective(page: import("@playwright/test").Page, selecteur: string): Promise<number> {
  return page.evaluate((sel) => {
    let n: Element | null = document.querySelector(sel);
    let o = 1;
    for (; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity || "1");
    return o;
  }, selecteur);
}

test("/fr : le chant parle a 0,41, se tait a 0,72, se lit en mode recit", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?t=0.41&v=2&shaders-prod");
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
  await page.waitForTimeout(2500);
  const figure = page.locator("figure.cantar");
  expect(await opaciteEffective(page, "figure.cantar"), "visible au milieu de sa fenetre").toBeGreaterThan(0.9);
  const box = await figure.boundingBox();
  expect(box, "la figure a une boite").not.toBeNull();
  expect(box!.y, "dans la fenetre, sous le bandeau").toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height, "entiere dans la fenetre").toBeLessThanOrEqual(800);

  await page.goto("/fr?t=0.72&v=2&shaders-prod");
  await page.waitForFunction(() => document.documentElement.dataset.loaded === "true", null, { timeout: 90_000 });
  await page.waitForTimeout(2500);
  expect(await opaciteEffective(page, "figure.cantar"), "efface dans le silence du climax").toBeLessThan(0.05);

  await page.getByRole("slider", { name: "Couche du site" }).focus();
  await page.keyboard.press("End");
  await expect(page.locator("body")).toHaveClass(/reading-mode/);
  await figure.scrollIntoViewIfNeeded();
  await expect(figure).toBeVisible();
  expect(await opaciteEffective(page, "figure.cantar"), "lisible en mode recit").toBeGreaterThan(0.9);
});
