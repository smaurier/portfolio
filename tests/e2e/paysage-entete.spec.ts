import { test, expect, devices, type Page } from "@playwright/test";

/**
 * EN PAYSAGE, L'EN-TETE LAISSE LA CARTE (23/12, issue #259, TEL-02). La
 * bascule vers le menu se faisait sur la largeur seule : un telephone en
 * paysage (915 x 412) recevait l'en-tete de bureau sur deux rangees, 98 px
 * (24 % de l'ecran), et la carte d'accueil passait dessous.
 */
const { defaultBrowserType: _ignore, ...paysage } = devices["Pixel 7 landscape"];
test.use(paysage);

async function passerLeVoile(page: Page) {
  for (let i = 0; i < 120; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") return;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
}

test("en paysage, l'en-tete est compact et ne couvre pas le titre de l'accueil", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?veille=off");
  await passerLeVoile(page);
  await page.waitForTimeout(1500);
  const mesure = await page.evaluate(() => {
    const entete = document.querySelector("header.header")!.getBoundingClientRect();
    const titre = document.querySelector("main h1")?.getBoundingClientRect();
    return { entete: Math.round(entete.bottom), fenetre: innerHeight, titreHaut: titre ? Math.round(titre.top) : null };
  });
  expect.soft(mesure.entete / mesure.fenetre, `en-tete de ${mesure.entete} px sur ${mesure.fenetre}`).toBeLessThanOrEqual(0.15);
  expect(mesure.titreHaut, "le titre de l'accueil est dans la page").not.toBeNull();
  expect.soft(mesure.titreHaut!, "le titre commence sous l'en-tete").toBeGreaterThanOrEqual(mesure.entete);
});

test("en paysage, le menu s'ouvre et tous ses liens s'atteignent", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?veille=off");
  await passerLeVoile(page);
  await page.locator(".mobileMenuButton").click();
  const menu = page.locator("#mobile-menu-panel");
  await menu.waitFor({ state: "visible" });
  for (const lien of await menu.getByRole("link").all()) {
    await lien.scrollIntoViewIfNeeded();
    await expect.soft(lien).toBeInViewport();
  }
});
