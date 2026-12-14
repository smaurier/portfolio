import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LE VOLUME SUIT SON BOUTON (09/12, E13, panel de visiteurs : Karim, VoiceOver).
 *
 * En bas de l'accueil, la colonne d'outils du telephone se retire, et le
 * bouton du son avec elle ; le curseur de volume, lui, restait dans l'arbre
 * d'accessibilite, seul, sans le bouton qui lui donne son sens. Et il
 * precedait le bouton dans le document alors qu'il s'affiche a sa droite :
 * au clavier, on tombait sur un curseur invisible avant le bouton.
 *
 * Oracle : en haut, le bouton puis le curseur, dans cet ordre au clavier ;
 * en bas, ni l'un ni l'autre dans l'arbre.
 *
 * Depuis le 14/12 (N2), le telephone n'a plus de curseur de volume : la
 * truelle se tient a droite du bouton son, la ou il se depliait par-dessus
 * elle, et le son s'y regle avec les boutons de l'appareil. L'ordre se
 * garde au bureau, ou le curseur reste.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;

async function arriver(page: Page) {
  await page.goto("/fr?shaders-prod");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1500);
}

test.describe("bureau", () => {
  test.use({ ...BUREAU, viewport: { width: 1280, height: 800 } });

  test("le curseur vient apres le bouton du son", async ({ page }) => {
    test.setTimeout(180_000);
    await arriver(page);
    const son = page.getByRole("region", { name: "Son" });
    await son.getByRole("button", { name: "Activer le son" }).focus();
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() => document.activeElement?.getAttribute("aria-label")),
      "au clavier, le volume suit le bouton du son",
    ).toBe("Volume");
  });
});

test.describe("telephone", () => {
  test.use({ ...PIXEL_7 });

  test("pas de curseur de volume ; le bouton du son se retire en bas de page", async ({ page }) => {
    test.setTimeout(180_000);
    await arriver(page);
    const son = page.getByRole("region", { name: "Son" });
    await expect(son.getByRole("button", { name: "Activer le son" }), "en haut, le bouton du son est la").toBeVisible();
    expect(await page.locator("body").ariaSnapshot(), "le son se regle avec les boutons du telephone").not.toContain('slider "Volume"');

    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(2500);
    expect(await page.locator("body").ariaSnapshot(), "en bas, le bouton du son s'est retire").not.toContain('button "Activer le son"');
  });
});
