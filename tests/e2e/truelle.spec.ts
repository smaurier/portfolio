import { expect, test, type Page } from "@playwright/test";
import { passerLeVoile } from "./voile";

/**
 * LA TRUELLE (K2 et K3, 12/12/2026). Design :
 * docs/superpowers/specs/2026-11-02-trois-couches-design.md, oracles 1 et 2
 * de la section 10 : le clic et le clavier font la meme chose (WCAG 2.5.1,
 * 2.5.7), le focus suit le changement de couche et ne part jamais sur
 * <body>. Decide le 07/12 : un curseur natif a trois crans (la scene,
 * l'amatl, la parole), applique au relachement.
 */

const truelle = (page: Page) => page.getByRole("slider", { name: "Couche du site" });

async function ouvrir(page: Page) {
  await page.goto("/fr");
  await passerLeVoile(page);
  await expect(truelle(page)).toBeVisible({ timeout: 30_000 });
}

test("au clavier : la fleche va au cran suivant, la couche change, le focus reste sur la truelle", async ({ page }) => {
  await ouvrir(page);
  const t = truelle(page);
  await expect(t).toHaveAttribute("aria-valuetext", "La scène en trois dimensions");
  await t.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("html")).toHaveAttribute("data-couche", "amatl");
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible({ timeout: 30_000 });
  await expect(t).toBeFocused();
  await expect(t).toHaveAttribute("aria-valuetext", "La planche dessinée");
  // Le canvas demonte rend son contexte WebGL : ce n'est pas une panne, le mode
  // recit ne doit pas prendre le relais (defaut trouve le 12/12 par cet oracle).
  await page.waitForTimeout(2000);
  await expect(page.locator("body")).not.toHaveClass(/reading-mode/);
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("body")).toHaveClass(/reading-mode/);
  await expect(t).toBeFocused();
  await page.keyboard.press("Home");
  await expect(page.locator("body")).not.toHaveClass(/reading-mode/);
  await expect(page.locator("html")).toHaveAttribute("data-couche", "scene");
  await page.keyboard.press("End");
  await expect(page.locator("body")).toHaveClass(/reading-mode/);
  await expect(t).toBeFocused();
});

test("a la souris : un clic sur la piste va au cran, comme le clavier", async ({ page }) => {
  await ouvrir(page);
  const t = truelle(page);
  const boite = (await t.boundingBox())!;
  await t.click({ position: { x: boite.width / 2, y: boite.height / 2 } });
  await expect(page.locator("html")).toHaveAttribute("data-couche", "amatl");
  await expect(t).toHaveAttribute("aria-valuetext", "La planche dessinée");
  await t.click({ position: { x: boite.width - 4, y: boite.height / 2 } });
  await expect(page.locator("body")).toHaveClass(/reading-mode/);
});

test("le choix persiste : rechargee, la page rouvre sur la couche choisie", async ({ page }) => {
  await ouvrir(page);
  await truelle(page).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("html")).toHaveAttribute("data-couche", "amatl");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-couche", "amatl");
  await expect(truelle(page)).toHaveAttribute("aria-valuetext", "La planche dessinée", { timeout: 30_000 });
});

test("la poignee fait au moins 24 px (WCAG 2.5.8)", async ({ page }) => {
  await ouvrir(page);
  const boite = (await truelle(page).boundingBox())!;
  expect(boite.height).toBeGreaterThanOrEqual(24);
});
