import { devices, expect, test, type Page } from "@playwright/test";
import { passerLeVoile } from "./voile";

/**
 * LA TRUELLE (K2 et K3, 12/12/2026 ; sa forme du 28/12). Design :
 * docs/superpowers/specs/2026-11-02-trois-couches-design.md, oracles 1 et 2
 * de la section 10 : le clic et le clavier font la meme chose (WCAG 2.5.1,
 * 2.5.7), le focus suit le changement de couche et ne part jamais sur
 * <body>.
 *
 * Le 28/12 au soir, Sylvain sur la prod : « Je prefere horizontal mais la
 * presentation ne me plait pas du tout. Tout est colle [...] plus graphique
 * [...] de petites icones peut etre ? Mais en meme temps quelque chose de
 * facile a manipuler (zone de clic de 24 si possible) ». Trois maquettes ; il
 * a pris la 2 : trois glyphes ronds (la scene, la planche, la parole), le nom
 * du cran choisi ecrit a cote, sur la ligne des commandes du bas. Le curseur natif
 * du 07/12 devient trois boutons radio natifs : les fleches passent d'un cran
 * a l'autre, le lecteur d'ecran dit « 1 sur 3 ».
 */

const truelle = (page: Page) => page.getByRole("radiogroup", { name: "Couche du site" });
const cran = (page: Page, nom: string) => truelle(page).getByRole("radio", { name: nom });
const SCENE = "La scène en trois dimensions";
const PLANCHE = "La planche dessinée";
const TEXTE = "Le texte seul";

async function ouvrir(page: Page) {
  await page.goto("/fr");
  await passerLeVoile(page);
  await expect(truelle(page)).toBeVisible({ timeout: 30_000 });
}

test("au clavier : la fleche va au cran suivant, la couche change, le focus reste sur la truelle", async ({ page }) => {
  await ouvrir(page);
  await expect(cran(page, SCENE)).toBeChecked();
  await cran(page, SCENE).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("html")).toHaveAttribute("data-couche", "amatl");
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible({ timeout: 30_000 });
  await expect(cran(page, PLANCHE)).toBeFocused();
  await expect(cran(page, PLANCHE)).toBeChecked();
  // Le canvas demonte rend son contexte WebGL : ce n'est pas une panne, le mode
  // recit ne doit pas prendre le relais (defaut trouve le 12/12 par cet oracle).
  await page.waitForTimeout(2000);
  await expect(page.locator("body")).not.toHaveClass(/reading-mode/);
  await expect(page.locator('[data-amatl="jade"] svg.amatl-planche')).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("body")).toHaveClass(/reading-mode/);
  await expect(cran(page, TEXTE)).toBeFocused();
  // Apres le dernier cran, la fleche revient au premier (le groupe radio boucle).
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("body")).not.toHaveClass(/reading-mode/);
  await expect(page.locator("html")).toHaveAttribute("data-couche", "scene");
  await expect(cran(page, SCENE)).toBeFocused();
});

test("a la souris : un clic sur un glyphe va au cran, comme le clavier", async ({ page }) => {
  await ouvrir(page);
  await cran(page, PLANCHE).click();
  await expect(page.locator("html")).toHaveAttribute("data-couche", "amatl");
  await expect(cran(page, PLANCHE)).toBeChecked();
  await cran(page, TEXTE).click();
  await expect(page.locator("body")).toHaveClass(/reading-mode/);
});

test("le choix persiste : rechargee, la page rouvre sur la couche choisie", async ({ page }) => {
  await ouvrir(page);
  await cran(page, PLANCHE).click();
  await expect(page.locator("html")).toHaveAttribute("data-couche", "amatl");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-couche", "amatl");
  await expect(cran(page, PLANCHE)).toBeChecked({ timeout: 30_000 });
});

const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;
for (const [nom, appareil] of [["bureau", { viewport: { width: 1440, height: 900 } }], ["telephone", PIXEL_7]] as const) {
  test.describe(nom, () => {
    test.use(appareil);
    test("la forme du 28/12 : trois glyphes de 24 px au moins, le nom du cran ecrit, sur la ligne des commandes du bas", async ({ page }) => {
      await ouvrir(page);
      const radios = truelle(page).getByRole("radio");
      await expect(radios).toHaveCount(3);
      // La cible est le rond entier : le radio natif le couvre, le glyphe est dedans.
      for (const r of await radios.all()) {
        const b = (await r.boundingBox())!;
        expect(b.width, "largeur de la cible").toBeGreaterThanOrEqual(24);
        expect(b.height, "hauteur de la cible").toBeGreaterThanOrEqual(24);
        await expect(r.locator("xpath=..").locator("svg"), "un glyphe dans chaque cran").toHaveCount(1);
      }
      const ecrit = page.locator("[data-truelle-nom]");
      await expect(ecrit, "le nom du cran choisi se lit").toHaveText("Scène");
      await cran(page, PLANCHE).click();
      await expect(ecrit).toHaveText("Planche");
      // Horizontale. Au bureau, a gauche de la boussole et sur sa ligne (la
      // moitie gauche est au texte) ; au telephone, a droite du bouton son.
      const t = (await truelle(page).boundingBox())!;
      expect(t.width, "horizontale").toBeGreaterThan(t.height * 2);
      if (nom === "bureau") {
        const boussole = (await page.locator("[data-boussole]").first().boundingBox())!;
        expect(t.x + t.width, "a gauche de la boussole").toBeLessThanOrEqual(boussole.x);
        expect(Math.abs(t.y + t.height / 2 - (boussole.y + boussole.height / 2)), "sur la ligne de la boussole").toBeLessThanOrEqual(4);
      } else {
        const son = (await page.getByRole("button", { name: /^(Activer|Couper) le son$/ }).boundingBox())!;
        expect(t.x, "a droite du bouton son").toBeGreaterThanOrEqual(son.x + son.width);
        expect(Math.abs(t.y + t.height / 2 - (son.y + son.height / 2)), "sur la ligne du bouton son").toBeLessThanOrEqual(4);
      }
    });
  });
}

/**
 * LA TRUELLE NE CHANGE PAS DE LARGEUR (29/12). Sylvain, sur la version de
 * dev : « le composant truelle devrait avoir une largeur fixe definie [...]
 * c'est genant de le voir changer de grandeur en fonction de l'item
 * selectionne ». Pire au survol : le nom du glyphe survole remplacait celui
 * du cran, la pilule s'elargissait ou se resserrait sous la souris, et les
 * glyphes se deplacaient pendant qu'on visait. Sa largeur est celle du nom
 * le plus long des trois, dans la langue de la page.
 */
for (const [nom, appareil] of [["bureau", { viewport: { width: 1440, height: 900 } }], ["telephone", PIXEL_7]] as const) {
  test.describe(nom, () => {
    test.use(appareil);
    test("ni le survol ni le choix d'un cran ne changent la largeur de la truelle, ni la place de ses glyphes", async ({ page }) => {
      await ouvrir(page);
      const pilule = page.getByRole("region", { name: "Couche du site" });
      const mesure = async () => {
        const b = (await pilule.boundingBox())!;
        const g = (await cran(page, SCENE).boundingBox())!;
        return { largeur: Math.round(b.width * 2) / 2, gauche: Math.round(b.x * 2) / 2, glyphe: Math.round(g.x * 2) / 2 };
      };
      const depart = await mesure();
      const vus: string[] = [];
      for (const c of [PLANCHE, TEXTE, SCENE]) {
        await cran(page, c).hover();
        await page.waitForTimeout(150);
        const m = await mesure();
        if (JSON.stringify(m) !== JSON.stringify(depart)) vus.push(`survol de « ${c} » : ${JSON.stringify(m)}`);
      }
      for (const c of [PLANCHE, TEXTE, SCENE]) {
        await cran(page, c).click();
        await page.mouse.move(5, 5);
        await page.waitForTimeout(400);
        const m = await mesure();
        if (JSON.stringify(m) !== JSON.stringify(depart)) vus.push(`choix de « ${c} » : ${JSON.stringify(m)}`);
      }
      expect(vus, `au depart ${JSON.stringify(depart)}`).toEqual([]);
    });
  });
}
