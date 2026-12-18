import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LA PAROLE QU'ON APPELLE (17/12, apres N11). Sylvain : « que l'on ait
 * presque les textes a la demande », puis « prioriser, ne montrer que
 * quelques textes directement ». La reco appliquee, au telephone, en scene
 * et en planche : sur Projets, chaque etude garde visibles son titre, sa
 * phrase d'accroche et ses deux liens ; le detail (contexte, role, stack,
 * choix, resultat) attend qu'on touche sa volute de parole.
 *
 * Le detail appele monte dans une FEUILLE par-dessus le bas de l'ecran, et
 * ne se deplie pas dans la page : la course de la scene est la longueur de
 * la page (`arcProgress`, scrollY / maxScroll). Une etude depliee en place
 * allongerait Projets d'un ecran et demi, et la scene reculerait d'un coup.
 *
 * Ne se replie jamais : Services et Contact (tout y est prioritaire), le
 * mode texte (la parole se lit d'un trait), le bureau, la page sans
 * JavaScript.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;

async function arriver(page: Page, chemin: string, face: "light" | "dark", couche?: "parole") {
  await page.addInitScript(
    ({ f, c }) => {
      localStorage.setItem("nahual-sound-choice", "off");
      localStorage.setItem("nahual-theme", f);
      if (c) localStorage.setItem("nahual-couche", c);
    },
    { f: face, c: couche ?? null },
  );
  await page.goto(`${chemin}?shaders-prod&veille=off`);
  if (couche) {
    await page.waitForFunction((c) => document.documentElement.getAttribute("data-couche") === c, couche);
    await page.waitForTimeout(800);
  } else {
    await page.waitForFunction(() => document.documentElement.getAttribute("data-foyer") === "done", null, { timeout: 150_000 });
    await page.waitForTimeout(1000);
  }
}

const ETUDES = ".contentPage > .projectCase";
const FEUILLE = "dialog.paroleFeuille[open]";

/** L'etude au milieu de l'ecran, puis deux images pour que tout soit pose. */
async function amener(page: Page, index: number) {
  await page.evaluate(
    ({ sel, i }) => {
      const e = document.querySelectorAll(sel)[i];
      const r = e.getBoundingClientRect();
      window.scrollTo(0, r.top + scrollY - innerHeight * 0.3);
      return new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    },
    { sel: ETUDES, i: index },
  );
  await page.waitForTimeout(400);
}

const mesurePage = (page: Page) =>
  page.evaluate(() => ({ hauteur: document.documentElement.scrollHeight, y: Math.round(scrollY), vh: innerHeight }));

test.describe("au telephone, en scene", () => {
  test.use({ ...PIXEL_7 });

  for (const face of ["light", "dark"] as const) {
    test(`Projets, face ${face === "light" ? "claire" : "nuit"} : titre, accroche et liens visibles, le detail attend qu'on l'appelle`, async ({ page }) => {
      test.setTimeout(200_000);
      await arriver(page, "/fr/projets", face);
      const etudes = page.locator(ETUDES);
      await expect(etudes).toHaveCount(4);
      for (const etude of await etudes.all()) {
        const titre = ((await etude.locator("h2").textContent()) ?? "").trim();
        await expect(etude.locator(".projectCaseText"), `${titre} : l'accroche`).toBeVisible();
        await expect(etude.locator(".projectCaseCtas a").first(), `${titre} : le lien vers l'etude`).toBeVisible();
        await expect(etude.locator(".projectCaseDetails"), `${titre} : le detail replie`).toBeHidden();
        const appel = etude.locator("button.paroleAppel");
        await expect(appel, `${titre} : la volute`).toBeVisible();
        await expect(appel).toHaveAttribute("aria-expanded", "false");
        await expect(appel, `${titre} : le nom dit quelle etude`).toHaveAccessibleName(new RegExp(titre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
        const box = await appel.boundingBox();
        expect(box?.height ?? 0, `${titre} : 44 px au doigt`).toBeGreaterThanOrEqual(44);
      }
    });
  }

  test("appele, le detail monte dans une feuille au bas de l'ecran ; la page ne s'allonge pas", async ({ page }) => {
    test.setTimeout(200_000);
    await arriver(page, "/fr/projets", "light");
    await amener(page, 0);
    const etude = page.locator(ETUDES).first();
    const appel = etude.locator("button.paroleAppel");
    // Le doigt touche la volute la ou elle est : appel.tap() recentrerait
    // d'abord le bouton (scrollIntoViewIfNeeded), et le test mesurerait ce
    // defilement-la au lieu de la feuille.
    const cible = (await appel.boundingBox())!;
    const avant = await mesurePage(page);
    await page.touchscreen.tap(Math.round(cible.x + cible.width / 2), Math.round(cible.y + cible.height / 2));
    const feuille = page.locator(FEUILLE);
    await expect(feuille).toHaveCount(1);
    await expect(feuille.locator(".projectCaseDetails")).toBeVisible();
    await expect(appel).toHaveAttribute("aria-expanded", "true");
    const box = (await feuille.boundingBox())!;
    expect(Math.abs(box.y + box.height - avant.vh), "la feuille tient le bas de l'ecran").toBeLessThanOrEqual(2);
    expect(box.y, "le haut de l'ecran reste a la scene").toBeGreaterThanOrEqual(avant.vh * 0.35);
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest("dialog.paroleFeuille")), { message: "le focus entre dans la feuille" }).toBe(true);

    // La feuille redit le titre : la carte qui l'a appelee s'efface, et la
    // scene retrouve le haut de l'ecran (sinon la carte reste sur le cerf).
    await expect(etude.locator("h2"), "la carte s'efface pendant la feuille").toBeHidden();
    await expect(feuille.getByText(((await etude.locator("h2").textContent()) ?? "").trim())).toBeVisible();

    const pendant = await mesurePage(page);
    expect(pendant.hauteur, "la page ne s'allonge pas : la scene ne recule pas").toBe(avant.hauteur);
    expect(pendant.y, "la lecture ne saute pas").toBe(avant.y);

    await page.keyboard.press("Escape");
    await expect(feuille).toHaveCount(0);
    await expect(appel).toHaveAttribute("aria-expanded", "false");
    await expect(appel, "Echap rend le focus a la volute").toBeFocused();

    await appel.tap();
    await expect(feuille).toHaveCount(1);
    await page.touchscreen.tap(Math.round(PIXEL_7.viewport.width / 2), Math.round(avant.vh * 0.3));
    await expect(feuille, "toucher la scene au-dessus referme").toHaveCount(0);

    await appel.tap();
    await expect(feuille).toHaveCount(1);
    await feuille.getByRole("button", { name: "Fermer" }).tap();
    await expect(feuille, "le bouton Fermer referme").toHaveCount(0);
    expect((await mesurePage(page)).hauteur).toBe(avant.hauteur);
  });

  test("la volute bat quelques fois, puis se tait", async ({ page }) => {
    test.setTimeout(200_000);
    await arriver(page, "/fr/projets", "light");
    await amener(page, 1);
    const battements = await page.locator(ETUDES).nth(1).locator("button.paroleAppel svg").evaluate((v) => {
      const s = getComputedStyle(v);
      return { nom: s.animationName, fois: s.animationIterationCount };
    });
    expect(battements.nom, "elle bat").not.toBe("none");
    expect(Number(battements.fois), "pas plus de trois fois (jamais infinite)").toBeLessThanOrEqual(3);
  });

  test.describe("en mouvement reduit", () => {
    test.use({ reducedMotion: "reduce" });
    test("la volute est immobile", async ({ page }) => {
      test.setTimeout(200_000);
      await arriver(page, "/fr/projets", "light");
      await amener(page, 1);
      const nom = await page.locator(ETUDES).nth(1).locator("button.paroleAppel svg").evaluate((v) => getComputedStyle(v).animationName);
      expect(nom).toBe("none");
    });
  });
});

test.describe("la ou rien ne se replie", () => {
  test.describe("au telephone", () => {
    test.use({ ...PIXEL_7 });

    test("Services : tout est prioritaire, rien ne se replie", async ({ page }) => {
      test.setTimeout(200_000);
      await arriver(page, "/fr/services", "light");
      for (const p of await page.locator(".contentPage .serviceCard p").all()) await expect(p).toBeVisible();
      await expect(page.locator("button.paroleAppel")).toHaveCount(0);
    });

    test("en mode texte, Projets se lit d'un trait", async ({ page }) => {
      test.setTimeout(120_000);
      await arriver(page, "/fr/projets", "light", "parole");
      for (const d of await page.locator(`${ETUDES} .projectCaseDetails`).all()) await expect(d).toBeVisible();
      for (const b of await page.locator("button.paroleAppel").all()) await expect(b).toBeHidden();
    });
  });

  test.describe("au telephone, sans JavaScript", () => {
    test.use({ ...PIXEL_7, javaScriptEnabled: false });
    test("Projets montre tout", async ({ page }) => {
      await page.goto("/fr/projets");
      const details = page.locator(`${ETUDES} .projectCaseDetails`);
      await expect(details).toHaveCount(4);
      for (const d of await details.all()) await expect(d).toBeVisible();
      for (const b of await page.locator("button.paroleAppel").all()) await expect(b).toBeHidden();
    });
  });

  test.describe("au bureau", () => {
    test.use({ viewport: { width: 1280, height: 800 } });
    test("Projets montre tout", async ({ page }) => {
      test.setTimeout(200_000);
      await arriver(page, "/fr/projets", "light");
      for (const d of await page.locator(`${ETUDES} .projectCaseDetails`).all()) await expect(d).toBeVisible();
      for (const b of await page.locator("button.paroleAppel").all()) await expect(b).toBeHidden();
    });
  });
});
