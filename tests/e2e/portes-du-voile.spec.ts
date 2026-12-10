import { test, expect } from "@playwright/test";

/**
 * LES DEUX PORTES DU VOILE (10/12, E10, choix de Sylvain : A).
 *
 * Il y avait trois boutons : « Entrer avec le son », « Entrer sans le son »
 * et « ENTRER », et les deux derniers faisaient presque la meme chose : les
 * quatre visiteurs voyants du panel ont hesite. A la premiere visite, le
 * choix du son EST la porte : deux boutons, « avec le son » et « en
 * silence », et chacun fait entrer. Au retour, le choix est deja fait : une
 * seule porte, « Entrer ».
 */
test.use({ viewport: { width: 1280, height: 800 } });

test("premiere visite : deux portes, et la porte en silence fait entrer sans le son", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/fr?shaders-prod&veille=off");
  const avec = page.getByRole("button", { name: "Entrer avec le son", exact: true });
  const silence = page.getByRole("button", { name: "Entrer en silence", exact: true });
  await expect(avec).toBeVisible({ timeout: 60_000 });
  await expect(silence).toBeVisible();
  // La porte seule apparait 1,1 s apres le voile : on lui laisse le temps de se montrer si elle devait.
  await page.waitForTimeout(2500);
  await expect(page.getByRole("button", { name: "Entrer", exact: true }), "plus de troisieme porte en doublon").toBeHidden();

  await silence.click();
  await page.waitForFunction(() => document.documentElement.getAttribute("data-loaded") === "true", null, { timeout: 90_000 });
  expect(await page.evaluate(() => [localStorage.getItem("nahual-sound-choice"), localStorage.getItem("nahual-sound-muted")])).toEqual(["off", "1"]);
});

test("retour : le choix du son est fait, une seule porte, « Entrer »", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => {
    localStorage.setItem("nahual-sound-choice", "off");
    localStorage.setItem("nahual-sound-muted", "1");
  });
  await page.goto("/fr?shaders-prod&veille=off");
  await expect(page.getByRole("button", { name: "Entrer", exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole("button", { name: /^Entrer (avec le son|en silence|sans le son)$/ })).toHaveCount(0);
});
