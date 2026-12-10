import { test, expect, devices, type Page } from "@playwright/test";

/**
 * LA PAGE INTROUVABLE (09/12, V2). Des visiteurs arrivent encore sur des
 * adresses d'avant (`/fr/no-flower-sessions`, par des liens de grrrndzero.org).
 * Ils lisaient trois pages pour une (les trois langues a la suite), avec
 * des accents manquants, et sur telephone les commandes de scene couvraient
 * le texte espagnol du bas.
 */
const { defaultBrowserType: _p, ...PIXEL_7 } = devices["Pixel 7"];
void _p;

test.use({ ...PIXEL_7 });

async function titres(page: Page, chemin: string) {
  const reponse = await page.goto(chemin);
  expect(reponse?.status(), `${chemin} : un vrai 404`).toBe(404);
  await page.waitForTimeout(2500);
  return page.locator("main[data-not-found] h1").allTextContents();
}

test("une adresse /fr/… repond en francais seul, avec ses accents", async ({ page }) => {
  test.setTimeout(120_000);
  expect(await titres(page, "/fr/no-flower-sessions")).toEqual(["Ce chemin n'existe pas"]);
  await expect(page.locator("main[data-not-found]")).toContainText("ne mène ici");
});

test("une adresse /en/… repond en anglais seul", async ({ page }) => {
  test.setTimeout(120_000);
  expect(await titres(page, "/en/old-page")).toEqual(["This path does not exist"]);
});

test("l'espagnol a son accent", async ({ page }) => {
  test.setTimeout(120_000);
  expect(await titres(page, "/es/pagina-vieja")).toEqual(["Este camino no existe"]);
  await expect(page.locator("main[data-not-found]")).toContainText("lleva aquí");
});

// Une adresse sans langue n'arrive pas telle quelle : le site la renvoie vers
// la langue du navigateur (proxy.ts). Le visiteur lit donc toujours UNE page.
test("une adresse sans langue recoit celle du navigateur, et une seule", async ({ page }) => {
  test.setTimeout(120_000);
  expect(await titres(page, "/page-oubliee")).toEqual(["This path does not exist"]);
});

test("les commandes de scene ne couvrent pas le texte de la page introuvable", async ({ page }) => {
  test.setTimeout(120_000);
  await titres(page, "/fr/no-flower-sessions");
  const recouvrements = await page.evaluate(() => {
    const textes = [...document.querySelectorAll("main[data-not-found] h1, main[data-not-found] p, main[data-not-found] a")]
      .filter((e) => (e as HTMLElement).checkVisibility())
      .map((e) => ({ r: e.getBoundingClientRect(), t: e.textContent!.trim().slice(0, 30) }));
    const commandes = [...document.querySelectorAll("[data-scene-controls] button, [data-boussole] button")]
      .filter((e) => (e as HTMLElement).checkVisibility({ visibilityProperty: true }))
      .map((e) => ({ r: e.getBoundingClientRect(), t: e.getAttribute("aria-label") || e.textContent!.trim() }));
    const out: string[] = [];
    for (const c of commandes) for (const x of textes) {
      const dx = Math.min(c.r.right, x.r.right) - Math.max(c.r.left, x.r.left);
      const dy = Math.min(c.r.bottom, x.r.bottom) - Math.max(c.r.top, x.r.top);
      if (dx > 0.5 && dy > 0.5) out.push(`« ${c.t} » sur « ${x.t} »`);
    }
    return out;
  });
  expect(recouvrements).toEqual([]);
});

// V2, la phrase choisie par Sylvain le 10/12 (B2) : ces adresses viennent
// sans doute d'un ancien site du meme nom. On le dit, sans plus.
for (const [chemin, phrase] of [
  ["/fr/no-flower-sessions", "Tu cherches peut-être l'ancien Nahual ? Ce nom de domaine est désormais celui de Sylvain Maurier."],
  ["/en/old-page", "Looking for the former Nahual? This domain name now belongs to Sylvain Maurier."],
  ["/es/pagina-vieja", "¿Buscas quizá el antiguo Nahual? Este nombre de dominio es ahora el de Sylvain Maurier."],
] as const) {
  test(`${chemin} : la page parle de l'ancien Nahual`, async ({ page }) => {
    test.setTimeout(120_000);
    await titres(page, chemin);
    await expect(page.locator("main[data-not-found]")).toContainText(phrase);
  });
}
