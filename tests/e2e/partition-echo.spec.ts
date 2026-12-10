import { test, expect, type Page } from "@playwright/test";

/**
 * LA PARTITION DES PAGES ECHO (10/12, DA-5, spec du 10/10).
 *
 * Mesure du 10/12 : sur Projets, les cartes montaient sous la ligne de seuil
 * encore pleine (contact vers 0,1 de l'arc, effacement a 0,3) ; sur Services,
 * le chant tombait 96 px sous le contenu, collé au bouton d'appel. La spec :
 * la ligne est partie quand le contenu arrive a elle ; une hauteur d'ecran
 * vide avant le chant ; le chant prend la grammaire de la partition.
 */
test.use({ viewport: { width: 1280, height: 800 } });

async function arriver(page: Page, chemin: string) {
  await page.addInitScript(() => localStorage.setItem("nahual-sound-choice", "off"));
  await page.goto(`${chemin}?shaders-prod&veille=off`);
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1000);
}

test("Projets : la ligne de seuil est partie quand les cartes montent jusqu'a elle", async ({ page }) => {
  test.setTimeout(180_000);
  await arriver(page, "/fr/projets");
  const contact = await page.evaluate(() => {
    const ligne = document.querySelector("[data-seuil-tete]")!.getBoundingClientRect();
    const contenu = document.querySelector("main .contentPage")!.getBoundingClientRect().top + scrollY;
    return contenu - ligne.bottom;
  });
  await page.evaluate((y) => window.scrollTo(0, y), contact);
  await page.waitForTimeout(1200);
  const opacite = await page.evaluate(() => Number(getComputedStyle(document.querySelector("[data-seuil-tete]")!).opacity));
  expect(opacite, `au contact (${Math.round(contact)} px de defilement), la ligne doit etre partie`).toBeLessThan(0.05);
});

test("Services : une hauteur d'ecran vide avant le chant, et le chant prend la grammaire", async ({ page }) => {
  test.setTimeout(180_000);
  await arriver(page, "/fr/services");
  const m = await page.evaluate(() => {
    const contenu = document.querySelector("main .contentPage")!.getBoundingClientRect();
    const chant = document.querySelector("figure.cantar")!.getBoundingClientRect();
    return { ecart: chant.top - contenu.bottom, vh: innerHeight, pilote: !!document.querySelector("[data-bloc] figure.cantar") };
  });
  expect(m.ecart, "le chant ne tombe plus sous le bouton d'appel").toBeGreaterThanOrEqual(m.vh * 0.95);
  expect(m.pilote, "le chant est un bloc de la partition").toBe(true);
});
