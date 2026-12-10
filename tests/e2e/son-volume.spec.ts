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
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;

async function arriver(page: Page) {
  await page.goto("/fr?shaders-prod");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1500);
}

test.describe("telephone", () => {
  test.use({ ...PIXEL_7 });

  test("le curseur vient apres le bouton du son, et se retire avec lui en bas de page", async ({ page }) => {
    test.setTimeout(180_000);
    await arriver(page);
    const son = page.getByRole("region", { name: "Son" });
    await expect(son.getByRole("button", { name: "Activer le son" }), "en haut, le bouton du son est la").toBeVisible();

    await son.getByRole("button", { name: "Activer le son" }).focus();
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(() => (document.activeElement as HTMLInputElement | null)?.type),
      "au clavier, le volume suit le bouton du son",
    ).toBe("range");

    await page.locator("body").focus();
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(2500);
    const arbre = await page.locator("body").ariaSnapshot();
    expect(arbre, "en bas, le bouton du son s'est retire").not.toContain('button "Activer le son"');
    expect(arbre, "en bas, le curseur de volume se retire avec lui").not.toContain('slider "Volume"');
  });
});
