import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LA COUCHE TEXTE SE LIT EN ENTIER (23/12, issue #257, DA-01 et TEL-01, le
 * seul bloquant de l'audit). En couche Texte, les chapitres de l'accueil
 * etaient des cartes vides : leurs mots restaient a opacite 0. La regle qui
 * les forcait visibles en mode recit visait `[class*="reveal-text-module"]`,
 * un nom que la construction de production hache (`WZu2fG_inner`) : elle ne
 * visait plus rien. Et le recit lisait sa propre memoire au chargement,
 * sans regarder la couche : les deux pouvaient diverger.
 */
async function motsInvisibles(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll("main span, [data-scene-overlay] span")]
      .filter((s) => {
        const r = s.getBoundingClientRect();
        return s.textContent?.trim() && r.width > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(s).opacity === "0";
      })
      .map((s) => s.textContent!.trim())
      .slice(0, 8),
  );
}

async function passerLeVoile(page: Page) {
  for (let i = 0; i < 60; i++) {
    if ((await page.evaluate(() => document.documentElement.getAttribute("data-foyer"))) === "done") return;
    const porte = page.getByRole("button", { name: /^Entrer en silence|^Entrer$/ }).first();
    if (await porte.isVisible().catch(() => false)) await porte.click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
}

async function verifier(page: Page) {
  // Les deux memoires telles que la truelle les laisse.
  await page.addInitScript(() => {
    localStorage.setItem("nahual-couche", "parole");
    localStorage.setItem("nahual-reading-mode", "1");
  });
  await page.goto("/fr?veille=off");
  await page.waitForFunction(() => document.body.classList.contains("reading-mode"), null, { timeout: 30_000 });
  await passerLeVoile(page);
  await page.waitForTimeout(2000);
  const hauteur = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (const part of [0, 0.15, 0.3, 0.45, 0.6]) {
    await page.evaluate((y) => scrollTo(0, y), Math.round(hauteur * part));
    await page.waitForTimeout(900);
    expect.soft(await motsInvisibles(page), `mots invisibles a ${Math.round(part * 100)} %`).toEqual([]);
  }
  // Aucun ecran sans texte, du haut jusqu'au pied de page : le chant gardait
  // deux ecrans de noir avant lui.
  const pied = await page.evaluate(() => (document.querySelector("footer")?.getBoundingClientRect().top ?? 0) + scrollY);
  for (let y = 0; y + 200 < pied - (await page.evaluate(() => innerHeight)); y += 400) {
    await page.evaluate((v) => scrollTo(0, v), y);
    await page.waitForTimeout(250);
    const lus = await page.evaluate(() =>
      [...document.querySelectorAll("main p, main h1, main h2, main h3, main li, [data-scene-overlay] p, .cantarFlow p, .cantarFlow span")].filter((e) => {
        const r = e.getBoundingClientRect();
        return e.textContent?.trim() && r.bottom > 80 && r.top < innerHeight && getComputedStyle(e).opacity !== "0";
      }).length,
    );
    expect.soft(lus, `texte lisible a ${y} px`).toBeGreaterThan(0);
  }
}

test.describe("au bureau", () => {
  const { defaultBrowserType: _ignore, ...bureau } = devices["Desktop Chrome"];
  test.use({ ...bureau, viewport: { width: 1440, height: 900 } });
  test("la couche Texte de l'accueil montre tous ses mots", async ({ page }) => {
    test.setTimeout(120_000);
    await verifier(page);
  });
  test("la couche Texte seule allume le recit, meme si sa memoire dit non", async ({ page }) => {
    test.setTimeout(60_000);
    await page.addInitScript(() => {
      localStorage.setItem("nahual-couche", "parole");
      localStorage.setItem("nahual-reading-mode", "0");
    });
    await page.goto("/fr?veille=off");
    await expect.poll(() => page.evaluate(() => document.body.classList.contains("reading-mode")), { timeout: 15_000 }).toBe(true);
  });
});

test.describe("au telephone", () => {
  const { defaultBrowserType: _ignore, ...pixel } = devices["Pixel 7"];
  test.use(pixel);
  test("la couche Texte de l'accueil montre tous ses mots", async ({ page }) => {
    test.setTimeout(120_000);
    await verifier(page);
  });
});
