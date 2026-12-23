import { test, expect, devices, type Page } from "@playwright/test";

/**
 * UN CLIC PENDANT UN VOYAGE N'EST JAMAIS PERDU (23/12, issue #253, ROB-02).
 *
 * Tant qu'un voyage cardinal etait en cours (jusqu'a la fin de l'arrivee,
 * qui attend la chauffe des shaders, 4 s au plus), `startTransition`
 * ignorait tout nouveau clic, sans un mot. Les liens de l'en-tete restent
 * cliquables pendant le voyage : le clic partait dans le vide, et l'on
 * restait sur la page d'avant. L'oracle clique Projets depuis Services, puis
 * Contact pendant le voyage : on doit finir sur Contact.
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

async function passerLeVoile(page: Page) {
  for (let i = 0; i < 200; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") return;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
}

test("un second lien clique pendant le voyage mene a sa page", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr/services?veille=off");
  await passerLeVoile(page);
  await page.waitForTimeout(1500);
  const nav = page.locator("header nav").first();
  await nav.getByRole("link", { name: "Projets", exact: true }).click();
  await page.waitForFunction(() => document.body.classList.contains("nahual-transitioning"), null, { timeout: 5_000 });
  await nav.getByRole("link", { name: "Contact", exact: true }).click();
  await expect.poll(() => new URL(page.url()).pathname, { message: "le dernier clic l'emporte", timeout: 20_000 }).toBe("/fr/contact");
});
