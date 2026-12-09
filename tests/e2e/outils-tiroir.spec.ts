import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LES OUTILS DANS UN TIROIR (09/12, E4, choix de Sylvain sur planche : A, le
 * tiroir qui monte, partout ; « Figer » dehors).
 *
 * Panel de visiteurs : huit ronds sans nom que personne ne savait lire, et
 * sur telephone une colonne qui prenait la moitie de la hauteur. Un seul
 * bouton « Outils » ; dans le tiroir, chaque outil porte son nom, ecrit.
 * « Figer la scene » reste dehors : le moyen d'arreter le mouvement (WCAG
 * 2.2.2) doit se voir sans chercher.
 *
 * Motif « disclosure » : le bouton dit s'il est ouvert, le tiroir est une
 * liste de boutons ; une bascule le laisse ouvert (on voit son effet) ;
 * Echap le referme et rend le focus au bouton, SANS ramener a l'accueil
 * (Echap y est un raccourci de navigation) ; un geste dehors le referme.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
const { defaultBrowserType: _d, ...BUREAU } = devices["Desktop Chrome"];
void _p;
void _d;
const BUREAU_1440 = { ...BUREAU, viewport: { width: 1440, height: 900 } };
const PIXEL_7_PAYSAGE = { ...PIXEL_7, viewport: { width: 839, height: 412 } };

const DANS_LE_TIROIR = [
  "Masquer le texte",
  "Plein écran",
  "Contemplation : la scène déroule seule",
  "Photo de la scène",
  "Copier le lien de cet instant",
  "Ce que la scène t'a montré",
  "Mode éco : rendu allégé",
];

async function arriver(page: Page, chemin = "/fr") {
  await page.goto(`${chemin}?shaders-prod&veille=off`);
  await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
  await page.waitForTimeout(1500);
}

const region = (page: Page) => page.getByRole("region", { name: "Commandes de la scène" });
const boutonOutils = (page: Page) => region(page).getByRole("button", { name: "Outils" });

for (const [nom, appareil] of [["telephone", PIXEL_7], ["bureau", BUREAU_1440]] as const) {
  test.describe(nom, () => {
    test.use({ ...appareil });

    test("ferme : « Outils » et « Figer » seuls ; ouvert : sept outils, chacun son nom ecrit", async ({ page }) => {
      test.setTimeout(180_000);
      await arriver(page);
      await expect(region(page).getByRole("button"), "fermé : deux boutons").toHaveCount(2);
      await expect(boutonOutils(page)).toHaveAttribute("aria-expanded", "false");
      await expect(region(page).getByRole("button", { name: "Figer la scène" })).toBeVisible();

      // La hauteur rendue : plus de colonne, les commandes tiennent en bas de l'ecran.
      const hauts = await region(page).evaluate((r) => [...r.querySelectorAll("button")].filter((b) => b.checkVisibility()).map((b) => b.getBoundingClientRect().top / innerHeight));
      expect(Math.min(...hauts), "les commandes ne montent plus le long du bord").toBeGreaterThan(0.75);

      await boutonOutils(page).click();
      await expect(boutonOutils(page)).toHaveAttribute("aria-expanded", "true");
      for (const outil of DANS_LE_TIROIR) {
        const b = region(page).getByRole("button", { name: outil, exact: true });
        await expect(b, outil).toBeVisible();
        await expect(b, `${outil} : son nom est ecrit, pas seulement annonce`).toHaveText(outil);
        expect((await b.boundingBox())!.height, `${outil} : cible`).toBeGreaterThanOrEqual(44);
      }
    });

    test("une bascule laisse le tiroir ouvert ; un geste dehors le referme", async ({ page }) => {
      test.setTimeout(180_000);
      await arriver(page);
      await boutonOutils(page).click();
      await region(page).getByRole("button", { name: "Mode éco : rendu allégé" }).click();
      const quitter = region(page).getByRole("button", { name: "Quitter le mode éco" });
      await expect(quitter).toHaveAttribute("aria-pressed", "true");
      await expect(boutonOutils(page), "toujours ouvert : on voit l'effet").toHaveAttribute("aria-expanded", "true");
      await quitter.click();

      const vp = page.viewportSize()!;
      await page.mouse.click(vp.width - 40, Math.round(vp.height * 0.3));
      await expect(boutonOutils(page)).toHaveAttribute("aria-expanded", "false");
      await expect(region(page).getByRole("button", { name: "Photo de la scène" }), "fermé, les outils ne sont plus exposés").toHaveCount(0);
    });
  });
}

test.describe("clavier", () => {
  test.use({ ...BUREAU_1440 });

  test("Echap referme le tiroir et rend le focus a « Outils », sans quitter la page", async ({ page }) => {
    test.setTimeout(180_000);
    await arriver(page, "/fr/services");
    await boutonOutils(page).focus();
    await page.keyboard.press("Enter");
    await expect(boutonOutils(page)).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus"), "le Tab entre dans le tiroir").toHaveText(DANS_LE_TIROIR[0]);
    await page.keyboard.press("Escape");
    await expect(boutonOutils(page)).toHaveAttribute("aria-expanded", "false");
    await expect(boutonOutils(page)).toBeFocused();
    await page.waitForTimeout(800);
    expect(new URL(page.url()).pathname, "Echap n'a pas ramene a l'accueil").toBe("/fr/services");
  });
});

test.describe("telephone couche", () => {
  test.use({ ...PIXEL_7_PAYSAGE });

  test("en paysage, le tiroir tient dans l'ecran et chaque outil s'atteint", async ({ page }) => {
    test.setTimeout(180_000);
    await arriver(page);
    await boutonOutils(page).click();
    const tiroir = page.locator(`#${await boutonOutils(page).getAttribute("aria-controls")}`);
    const r = (await tiroir.boundingBox())!;
    expect(r.y, "le haut du tiroir est dans l'ecran").toBeGreaterThanOrEqual(0);
    expect(r.y + r.height, "le bas aussi").toBeLessThanOrEqual(412);
    const dernier = region(page).getByRole("button", { name: DANS_LE_TIROIR[DANS_LE_TIROIR.length - 1], exact: true });
    await dernier.scrollIntoViewIfNeeded();
    await expect(dernier).toBeInViewport();
  });
});
