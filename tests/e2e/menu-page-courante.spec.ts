import { test, expect, devices } from "@playwright/test";

/**
 * LE MENU DIT OU L'ON EST, LE MIROIR NE SE CONTREDIT PAS (23/12, issue #268,
 * TEL-13 et A11Y-09). Aucune entree du menu ne portait aria-current ; et le
 * miroir changeait de nom a chaque bascule en portant aussi aria-pressed :
 * un lecteur d'ecran entendait « Retourner le miroir : la nuit, enfonce ».
 * Le libelle dit le geste a venir ; l'etat enfonce n'a plus lieu d'etre.
 */
test.describe("au bureau", () => {
  const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
  test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

  test("l'entree de la page courante porte aria-current, et elle seule", async ({ page }) => {
    await page.goto("/fr/services?veille=off");
    const nav = page.locator("header nav").first();
    await expect(nav.getByRole("link", { name: "Services", exact: true })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "Projets", exact: true })).not.toHaveAttribute("aria-current", "page");
  });

  test("le miroir dit son geste sans etat enfonce contradictoire", async ({ page }) => {
    await page.goto("/fr?veille=off");
    const miroir = page.locator(".header_right button[aria-label]").first();
    await expect(miroir).toBeAttached();
    expect(await miroir.getAttribute("aria-pressed")).toBeNull();
  });
});

test.describe("au telephone", () => {
  const { defaultBrowserType: _ignore, ...pixel } = devices["Pixel 7"];
  test.use(pixel);

  test("dans le menu ouvert, la page courante porte aria-current", async ({ page }) => {
    await page.goto("/fr/contact?veille=off");
    for (let i = 0; i < 120; i++) {
      if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") break;
      const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
      if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
      await page.waitForTimeout(500);
    }
    await page.locator(".mobileMenuButton").click();
    const menu = page.locator("#mobile-menu-panel");
    await menu.waitFor({ state: "visible" });
    await expect(menu.getByRole("link", { name: "Contact", exact: true })).toHaveAttribute("aria-current", "page");
  });
});
