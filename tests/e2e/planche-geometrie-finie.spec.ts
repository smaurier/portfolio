import { test, expect, devices } from "@playwright/test";

/**
 * LA PLANCHE SANS NaN NI INFINI (23/12, issue #254, ROB-12). La geometrie
 * pure est gardee par lib/amatl/geometrie-finie.test ; ici, la planche
 * montee en cours de visite, la ou les erreurs naissaient : depuis la scene
 * par la truelle, puis en naviguant de page en page sur la planche. Une
 * planche chargee directement, elle, ne fautait pas.
 */
const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
test.use({ ...bureau, viewport: { width: 1440, height: 900 } });

test("la planche montee en cours de visite garde une geometrie finie", async ({ page }) => {
  test.setTimeout(180_000);
  const fautes: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" && /NaN|Infinity/.test(m.text())) fautes.push(m.text().slice(0, 160));
  });
  await page.goto("/fr?veille=off");
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 90_000 });
  const truelle = page.getByRole("radiogroup", { name: "Couche du site" }).getByRole("radio", { checked: true });
  await truelle.focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector("[data-amatl] svg", { timeout: 20_000 });
  await page.waitForTimeout(1500);
  const nav = page.locator("header nav").first();
  for (const lien of ["Services", "Projets", "Contact", "Mémoire", "Accueil"]) {
    await nav.getByRole("link", { name: lien, exact: true }).click();
    await page.waitForTimeout(2500);
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(800);
  }
  const attributs = await page.evaluate(() =>
    [...document.querySelectorAll("[data-amatl] svg, [data-amatl] svg *")]
      .flatMap((el) => [...el.attributes].filter((a) => /NaN|Infinity/.test(a.value)).map((a) => `${el.tagName} ${a.name}="${a.value.slice(0, 60)}"`))
      .slice(0, 5),
  );
  expect.soft(attributs, "attributs SVG non finis").toEqual([]);
  expect.soft(fautes.slice(0, 5), "erreurs console NaN/Infinity").toEqual([]);
});
